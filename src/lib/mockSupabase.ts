/**
 * モックモード用の Supabase 互換クライアント。
 * - テーブルは localStorage に保存（リロードしても内容が残る）
 * - select / insert / upsert / update / delete と eq / gte / lte / order / limit / maybeSingle に対応
 * - auth / storage / functions.invoke（Groq の代役）も最低限を実装
 * 実際のSupabaseとは別物です。画面動作の確認・デモ用に使ってください。
 */

type Row = Record<string, any>;
type Result = { data: any; error: null | { message: string } };
type Msg = { role: 'system' | 'user' | 'assistant'; content: string };

const MOCK_USER_ID = 'mock-user';
const PREFIX = 'studymate:mock:db:';

const uid = () =>
  globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

const SEED: Record<string, Row[]> = {
  assignments: [
    { id: 'a1', title: '数学ドリル p.20〜25', subject: 'math', description: '二次関数の基本問題を解いて提出してください。', due_date: '2027-01-07', created_at: '2026-12-10T00:00:00Z' },
    { id: 'a2', title: '英語 単語テスト対策', subject: 'english', description: 'Unit 3 の単語を覚え、例文を3つ書いてください。', due_date: '2027-01-10', created_at: '2026-12-10T00:00:00Z' },
  ],
  announcements: [
    { id: 'n1', title: '12月定期テストの範囲発表', body: '数学は二次関数まで、英語はUnit 1〜5です。詳細はプリントを確認してください。', category: 'test', created_at: '2026-12-12T09:00:00Z' },
    { id: 'n2', title: '冬休みの課題について', body: '数学ドリルは1月7日までに提出してください。', category: 'assignment', created_at: '2026-12-13T09:00:00Z' },
    { id: 'n3', title: '3学期の始業式', body: '1月8日（木）8:40より体育館で行います。', category: 'event', created_at: '2026-12-14T09:00:00Z' },
  ],
};

// 利用者データのテーブル（user_id を持つ）
const USER_TABLES = new Set(['timetable_blocks', 'study_logs', 'flashcards', 'quiz_results', 'assignment_submissions', 'announcement_reads']);
const DEFAULTS: Record<string, Row> = {
  timetable_blocks: { done: false, is_break: false, unit: null, title: '' },
  flashcards: { status: 'new' },
  study_logs: { minutes: 0, problems_solved: 0 },
};

function load(table: string): Row[] {
  try {
    const raw = localStorage.getItem(PREFIX + table);
    if (raw) return JSON.parse(raw) as Row[];
  } catch {
    /* 壊れていたら初期データに戻す */
  }
  return structuredClone(SEED[table] ?? []);
}

function save(table: string, rows: Row[]) {
  try {
    localStorage.setItem(PREFIX + table, JSON.stringify(rows));
  } catch {
    /* 容量超過は無視 */
  }
}

/** モックデータを初期化する（設定画面やヘッダーのボタンから呼ぶ） */
export function resetMockData() {
  Object.keys(localStorage)
    .filter((k) => k.startsWith(PREFIX))
    .forEach((k) => localStorage.removeItem(k));
}

class MockQuery implements PromiseLike<Result> {
  private kind: 'select' | 'insert' | 'upsert' | 'update' | 'delete' = 'select';
  private payload: any = null;
  private conflict: string[] = [];
  private filters: Array<(r: Row) => boolean> = [];
  private sorts: Array<{ col: string; asc: boolean }> = [];
  private max = Infinity;
  private single = false;

  constructor(private table: string) {}

  select(_cols?: string) { return this; }
  eq(col: string, v: unknown) { this.filters.push((r) => r[col] === v); return this; }
  gte(col: string, v: string) { this.filters.push((r) => r[col] >= v); return this; }
  lte(col: string, v: string) { this.filters.push((r) => r[col] <= v); return this; }
  order(col: string, opts?: { ascending?: boolean }) {
    this.sorts.push({ col, asc: opts?.ascending !== false });
    return this;
  }
  limit(n: number) { this.max = n; return this; }
  maybeSingle() { this.single = true; return this; }
  insert(p: any) { this.kind = 'insert'; this.payload = p; return this; }
  upsert(p: any, opts?: { onConflict?: string }) {
    this.kind = 'upsert';
    this.payload = p;
    this.conflict = opts?.onConflict?.split(',') ?? [];
    return this;
  }
  update(p: any) { this.kind = 'update'; this.payload = p; return this; }
  delete() { this.kind = 'delete'; return this; }

  private matched(rows: Row[]) {
    return rows.filter((r) => this.filters.every((f) => f(r)));
  }

  private withDefaults(p: Row): Row {
    const base: Row = { ...(DEFAULTS[this.table] ?? {}) };
    if (USER_TABLES.has(this.table)) base.user_id = MOCK_USER_ID;
    if (this.table === 'announcement_reads') base.read_at = new Date().toISOString();
    else {
      base.id = uid();
      base.created_at = new Date().toISOString();
    }
    return { ...base, ...p };
  }

  private exec(): Result {
    const rows = load(this.table);

    switch (this.kind) {
      case 'select': {
        let out = this.matched(rows);
        if (this.sorts.length) {
          out = [...out].sort((a, b) => {
            for (const s of this.sorts) {
              const av = a[s.col];
              const bv = b[s.col];
              if (av < bv) return s.asc ? -1 : 1;
              if (av > bv) return s.asc ? 1 : -1;
            }
            return 0;
          });
        }
        out = out.slice(0, this.max);
        return { data: this.single ? (out[0] ?? null) : out, error: null };
      }

      case 'insert':
      case 'upsert': {
        const items = (Array.isArray(this.payload) ? this.payload : [this.payload]).map((p) => this.withDefaults(p));
        const inserted: Row[] = [];
        for (const item of items) {
          const idx =
            this.kind === 'upsert' && this.conflict.length
              ? rows.findIndex((r) => this.conflict.every((k) => r[k] === item[k]))
              : -1;
          if (idx >= 0) {
            rows[idx] = { ...rows[idx], ...item };
            inserted.push(rows[idx]);
          } else {
            rows.push(item);
            inserted.push(item);
          }
        }
        save(this.table, rows);
        return { data: inserted, error: null };
      }

      case 'update': {
        const targets = new Set(this.matched(rows));
        const out: Row[] = [];
        const next = rows.map((r) => {
          if (!targets.has(r)) return r;
          const u = { ...r, ...this.payload };
          out.push(u);
          return u;
        });
        save(this.table, next);
        return { data: out, error: null };
      }

      case 'delete': {
        const targets = new Set(this.matched(rows));
        save(this.table, rows.filter((r) => !targets.has(r)));
        return { data: null, error: null };
      }
    }
  }

  then<A = Result, B = never>(
    onFulfilled?: ((value: Result) => A | PromiseLike<A>) | null,
    onRejected?: ((reason: unknown) => B | PromiseLike<B>) | null,
  ): Promise<A | B> {
    return Promise.resolve().then(() => this.exec()).then(onFulfilled, onRejected);
  }
}

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

/* ---------- 模擬AI（Groq の代役） ---------- */

const WEEKDAY = [
  ['16:30', '17:15', 'math', '二次関数の基本演習', '二次関数'],
  ['17:15', '17:25', 'break', '休憩', ''],
  ['17:25', '18:05', 'english', '単語・例文の復習', 'Unit 3'],
  ['20:00', '20:40', 'social', '年表の暗記', '近現代史'],
  ['20:40', '20:50', 'break', '休憩', ''],
] as const;

const WEEKEND = [
  ['09:00', '10:00', 'math', '数学 演習', '二次関数'],
  ['10:00', '10:10', 'break', '休憩', ''],
  ['10:10', '11:00', 'japanese', '漢字・文章読解', '現代文'],
  ['11:00', '11:10', 'break', '休憩', ''],
  ['13:30', '14:20', 'science', '化学基礎の計算', '物質量'],
  ['14:20', '14:30', 'break', '休憩', ''],
  ['15:00', '15:45', 'english', '長文読解', 'Unit 4'],
] as const;

const LIGHT = [
  ['17:00', '17:25', 'english', '単語を5個だけ', 'Unit 3'],
  ['17:25', '17:45', 'break', '休憩', ''],
] as const;

const EXAM = [
  ['16:30', '17:15', 'math', '間違えた問題の見直し', '二次関数'],
  ['17:20', '18:00', 'social', '年表・用語の暗記', '近現代史'],
  ['18:00', '18:10', 'break', '休憩', ''],
  ['20:00', '20:40', 'science', '公式カードの暗記', '物質量'],
] as const;

function mockBlocks(system: string, user: string) {
  const toBlock = (date: string, t: readonly string[]) => ({
    plan_date: date,
    start_time: t[0],
    end_time: t[1],
    subject: t[2],
    title: t[3],
    unit: t[4] || null,
    is_break: t[2] === 'break',
  });

  // 今日の微調整
  if (user.startsWith('指示:')) {
    const date = system.match(/plan_date は (\d{4}-\d{2}-\d{2})/)?.[1] ?? '';
    const template = user.includes('軽め') ? LIGHT : user.includes('テスト直前') ? EXAM : WEEKDAY;
    return template.map((t) => toBlock(date, t));
  }

  // 2週間分の生成
  const range = system.match(/対象期間: (\d{4}-\d{2}-\d{2}) から/)?.[1] ?? new Date().toLocaleDateString('sv-SE');
  const blocks = [];
  for (let i = 0; i < 14; i++) {
    const d = new Date(`${range}T00:00:00`);
    d.setDate(d.getDate() + i);
    const date = d.toLocaleDateString('sv-SE');
    const isWeekend = d.getDay() === 0 || d.getDay() === 6;
    for (const t of isWeekend ? WEEKEND : WEEKDAY) blocks.push(toBlock(date, t));
  }
  return blocks;
}

function mockQuiz(unit: string) {
  return Array.from({ length: 5 }, (_, i) => {
    const choices = [`${unit}の基本に合う説明`, '誤答：関係のない内容', '誤答：逆の内容', '誤答：別の単元の内容'];
    // 正解の位置を毎問ずらす
    const answer = i % 4;
    const ordered = [...choices];
    [ordered[0], ordered[answer]] = [ordered[answer], ordered[0]];
    return {
      question: `【モック】「${unit}」について、第${i + 1}問。最も適切なものはどれ？`,
      choices: ordered,
      answer_index: answer,
      explanation: `「${unit}」の基本を押さえると、正解の選択肢が理由になります。（モックモードのサンプル解説です）`,
    };
  });
}

function mockCards(theme: string) {
  return Array.from({ length: 8 }, (_, i) => ({
    front: `【モック】${theme} のポイント ${i + 1}`,
    back: `サンプルの答え ${i + 1}`,
  }));
}

function mockTutor(system: string, user: string) {
  const subject = system.match(/教科: (\S+)/)?.[1] ?? '';
  const short = user.length > 30 ? `${user.slice(0, 30)}…` : user;
  return [
    `（モックモード）${subject ? subject + 'の' : ''}質問ですね。「${short}」を一緒に分けて考えてみましょう。`,
    '',
    'ステップ1：わかっている条件や言葉を、ノートに書き出してみてください。',
    'ステップ2：そこから「求めたいもの」に近づくヒントを一つ考えてみてください。',
    '',
    '書けたところまで教えてくれますか？',
  ].join('\n');
}

function mockAi(messages: Msg[], json: boolean): string {
  const system = messages.find((m) => m.role === 'system')?.content ?? '';
  const user = [...messages].reverse().find((m) => m.role === 'user')?.content ?? '';

  if (system.includes('"blocks"')) return JSON.stringify({ blocks: mockBlocks(system, user) });
  if (system.includes('"questions"')) return JSON.stringify({ questions: mockQuiz(user.replace('単元: ', '')) });
  if (system.includes('"cards"')) return JSON.stringify({ cards: mockCards(user.replace('テーマ: ', '')) });
  void json;
  return mockTutor(system, user);
}

/* ---------- クライアント本体 ---------- */

export function createMockSupabase() {
  return {
    from(table: string) {
      return new MockQuery(table);
    },
    auth: {
      getSession: async () => ({ data: { session: { user: { id: MOCK_USER_ID } } }, error: null }),
      signInAnonymously: async () => ({ data: { session: { user: { id: MOCK_USER_ID } } }, error: null }),
      getUser: async () => ({ data: { user: { id: MOCK_USER_ID } }, error: null }),
    },
    storage: {
      from(_bucket: string) {
        return {
          upload: async (path: string, _file: File) => ({ data: { path }, error: null }),
        };
      },
    },
    functions: {
      invoke: async (_name: string, opts: { body: { messages: Msg[]; json?: boolean } }) => {
        await delay(700); // AI応答らしい待ち時間
        return { data: { content: mockAi(opts.body.messages, !!opts.body.json) }, error: null };
      },
    },
  };
}
