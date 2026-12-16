-- ============================================================
-- StudyMate AI: schema
-- Supabase の SQL Editor で一度だけ実行してください。
-- ============================================================

-- ===== 先生が発行する共有データ（全員が閲覧可）=====
create table if not exists assignments (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subject text not null check (subject in ('math','english','japanese','science','social')),
  description text not null default '',
  due_date date not null,
  created_at timestamptz not null default now()
);

create table if not exists announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null default '',
  category text not null check (category in ('important','test','assignment','event')),
  created_at timestamptz not null default now()
);

-- ===== 利用者ごとのデータ =====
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

-- ===== RLS =====
alter table assignments enable row level security;
alter table announcements enable row level security;
alter table timetable_blocks enable row level security;
alter table study_logs enable row level security;
alter table flashcards enable row level security;
alter table quiz_results enable row level security;
alter table assignment_submissions enable row level security;
alter table announcement_reads enable row level security;

create policy "read assignments" on assignments for select to authenticated using (true);
create policy "read announcements" on announcements for select to authenticated using (true);

create policy "own timetable" on timetable_blocks for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own study_logs" on study_logs for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own flashcards" on flashcards for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own quiz_results" on quiz_results for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own submissions" on assignment_submissions for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own reads" on announcement_reads for all to authenticated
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

-- ===== サンプルデータ =====
insert into announcements (title, body, category) values
  ('12月定期テストの範囲発表', '数学は二次関数まで、英語はUnit 1〜5です。詳細はプリントを確認してください。', 'test'),
  ('冬休みの課題について', '数学ドリルは1月7日までに提出してください。', 'assignment'),
  ('3学期の始業式', '1月8日（木）8:40より体育館で行います。', 'event');

insert into assignments (title, subject, description, due_date) values
  ('数学ドリル p.20〜25', 'math', '二次関数の基本問題を解いて提出してください。', '2027-01-07'),
  ('英語 単語テスト対策', 'english', 'Unit 3 の単語を覚え、例文を3つ書いてください。', '2027-01-10');
