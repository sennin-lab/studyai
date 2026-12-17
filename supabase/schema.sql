-- ============================================================
-- StudyMate AI: schema（新規プロジェクトで一度だけ実行）
-- 以前の版のテーブルがある場合は、新しいプロジェクトを作るのがおすすめです。
-- ============================================================

-- ===== クラス =====
create table if not exists classrooms (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  invite_code text not null unique
    default upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6)),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists classroom_members (
  classroom_id uuid not null references classrooms(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'member')),
  joined_at timestamptz not null default now(),
  primary key (classroom_id, user_id)
);

-- ===== クラス内の課題・お知らせ =====
create table if not exists assignments (
  id uuid primary key default gen_random_uuid(),
  classroom_id uuid not null references classrooms(id) on delete cascade,
  title text not null,
  subject text not null check (subject in ('math','english','japanese','science','social')),
  description text not null default '',
  due_date date not null,
  created_at timestamptz not null default now()
);

create table if not exists announcements (
  id uuid primary key default gen_random_uuid(),
  classroom_id uuid not null references classrooms(id) on delete cascade,
  title text not null,
  body text not null default '',
  category text not null check (category in ('important','test','assignment','event')),
  created_at timestamptz not null default now()
);

create table if not exists assignment_submissions (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references assignments(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  answer_text text not null default '',
  file_path text,
  submitted_at timestamptz not null default now(),
  unique (assignment_id, user_id)
);

create table if not exists announcement_reads (
  announcement_id uuid not null references announcements(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  read_at timestamptz not null default now(),
  primary key (announcement_id, user_id)
);

-- ===== ワークスペース（メモ・スライド）=====
create table if not exists documents (
  id uuid primary key default gen_random_uuid(),
  classroom_id uuid not null references classrooms(id) on delete cascade,
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kind text not null check (kind in ('sheet','memo','slide')),
  title text not null default '無題',
  content jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ===== お問い合わせ =====
create table if not exists inquiries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  category text not null check (category in ('bug','usage','account','other')),
  body text not null,
  status text not null default 'open' check (status in ('open','in_progress','answered')),
  reply text,
  created_at timestamptz not null default now()
);

-- ===== 利用者ごとの学習データ =====
create table if not exists timetable_blocks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  plan_date date not null,
  start_time time not null,
  end_time time not null,
  subject text not null check (subject in ('math','english','japanese','science','social','break')),
  title text not null default '',
  unit text,
  is_break boolean not null default false,
  done boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists study_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  log_date date not null,
  minutes int not null default 0,
  problems_solved int not null default 0,
  unique (user_id, log_date)
);

create table if not exists flashcards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  front text not null,
  back text not null,
  status text not null default 'new' check (status in ('new','learned','review')),
  created_at timestamptz not null default now()
);

create table if not exists quiz_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  unit text not null,
  score int not null,
  total int not null,
  created_at timestamptz not null default now()
);

-- ===== 判定用の関数（RLSの再帰を避けるため security definer）=====
create or replace function is_member(cid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from classroom_members where classroom_id = cid and user_id = auth.uid());
$$;

create or replace function is_owner(cid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from classrooms where id = cid and owner_id = auth.uid());
$$;

-- クラス作成（作成者を owner として登録）
create or replace function create_classroom(p_name text, p_description text default '')
returns uuid language plpgsql security definer set search_path = public as $$
declare new_id uuid;
begin
  insert into classrooms (name, description, owner_id)
    values (p_name, coalesce(p_description, ''), auth.uid())
    returning id into new_id;
  insert into classroom_members (classroom_id, user_id, role)
    values (new_id, auth.uid(), 'owner');
  return new_id;
end $$;

-- 招待コードで参加
create or replace function join_classroom(p_code text)
returns uuid language plpgsql security definer set search_path = public as $$
declare cid uuid;
begin
  select id into cid from classrooms where invite_code = upper(trim(p_code));
  if cid is null then
    raise exception '招待コードが見つかりません';
  end if;
  insert into classroom_members (classroom_id, user_id, role)
    values (cid, auth.uid(), 'member')
    on conflict do nothing;
  return cid;
end $$;

-- ===== RLS =====
alter table classrooms enable row level security;
alter table classroom_members enable row level security;
alter table assignments enable row level security;
alter table announcements enable row level security;
alter table assignment_submissions enable row level security;
alter table announcement_reads enable row level security;
alter table documents enable row level security;
alter table inquiries enable row level security;
alter table timetable_blocks enable row level security;
alter table study_logs enable row level security;
alter table flashcards enable row level security;
alter table quiz_results enable row level security;

-- クラス：メンバーは閲覧、作成者のみ更新（作成・参加は RPC 経由）
create policy "classrooms select" on classrooms for select to authenticated
  using (owner_id = auth.uid() or is_member(id));
create policy "classrooms update" on classrooms for update to authenticated
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create policy "members select" on classroom_members for select to authenticated
  using (user_id = auth.uid() or is_member(classroom_id));
create policy "members leave" on classroom_members for delete to authenticated
  using (user_id = auth.uid());

-- 課題・お知らせ：メンバーは閲覧、作成者のみ投稿・編集・削除
create policy "assignments select" on assignments for select to authenticated
  using (is_member(classroom_id));
create policy "assignments write" on assignments for all to authenticated
  using (is_owner(classroom_id)) with check (is_owner(classroom_id));

create policy "announcements select" on announcements for select to authenticated
  using (is_member(classroom_id));
create policy "announcements write" on announcements for all to authenticated
  using (is_owner(classroom_id)) with check (is_owner(classroom_id));

-- 提出：本人は全操作、作成者は自クラスの提出を閲覧可
create policy "own submissions" on assignment_submissions for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "owner reads submissions" on assignment_submissions for select to authenticated
  using (exists (select 1 from assignments a where a.id = assignment_id and is_owner(a.classroom_id)));

create policy "own reads" on announcement_reads for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ワークスペース：本人かつメンバーのクラスのみ
create policy "own documents" on documents for all to authenticated
  using (owner_id = auth.uid() and is_member(classroom_id))
  with check (owner_id = auth.uid() and is_member(classroom_id));

create policy "own inquiries" on inquiries for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "own timetable" on timetable_blocks for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own study_logs" on study_logs for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own flashcards" on flashcards for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own quiz_results" on quiz_results for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ===== 提出ファイル用 Storage（本人フォルダのみ）=====
insert into storage.buckets (id, name, public) values ('submissions', 'submissions', false)
  on conflict do nothing;

create policy "own files insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'submissions' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "own files select" on storage.objects for select to authenticated
  using (bucket_id = 'submissions' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "own files update" on storage.objects for update to authenticated
  using (bucket_id = 'submissions' and (storage.foldername(name))[1] = auth.uid()::text);
