import { supabase } from '../lib/supabase';
import { LEVELS, PRESETS, SUBJECTS } from '../constants';
import { addDays, todayStr } from '../lib/utils';
import type {
  ChatMessage, DraftBlock, PlanInput, QuizQuestion, StudyLevel, SubjectKey, TimetableBlock,
} from '../types';

type Msg = { role: 'system' | 'user' | 'assistant'; content: string };

/** Groq は Edge Function 経由で呼び出す（APIキーはサーバー側のみ） */
async function callGroq(messages: Msg[], json = false): Promise<string> {
  const { data, error } = await supabase.functions.invoke<{ content: string }>('groq', {
    body: { messages, json },
  });
  if (error) throw new Error(`AIとの通信に失敗しました（${error.message}）`);
  return data?.content ?? '';
}

function parseJson<T>(text: string): T {
  try {
    return JSON.parse(text.replace(/```json|```/g, '').trim()) as T;
  } catch {
    throw new Error('AIの応答を読み取れませんでした。もう一度お試しください。');
  }
}

const BLOCK_FORMAT =
  '{"blocks":[{"plan_date":"YYYY-MM-DD","start_time":"HH:MM","end_time":"HH:MM","subject":"math|english|japanese|science|social|break","title":"短い説明","unit":"単元名 または null","is_break":true または false}]}';

const VALID_SUBJECTS = Object.keys(SUBJECTS);

/** AI出力を検証・正規化（壊れたコマを弾く） */
function sanitize(blocks: DraftBlock[] | undefined, from: string, to: string): DraftBlock[] {
  return (blocks ?? [])
    .filter(
      (b) =>
        VALID_SUBJECTS.includes(b.subject) &&
        /^\d{2}:\d{2}$/.test(b.start_time) &&
        /^\d{2}:\d{2}$/.test(b.end_time) &&
        b.plan_date >= from &&
        b.plan_date <= to,
    )
    .map((b) => ({ ...b, is_break: b.subject === 'break', unit: b.unit ?? null }));
}

/** 時間割の自動生成（プリセット or 入力条件から） */
export async function generateTimetable(input: PlanInput): Promise<DraftBlock[]> {
  const today = todayStr();
  const last = addDays(today, input.days - 1);
  const preset = PRESETS.find((p) => p.id === input.presetId);

  const system = [
    'あなたは中高生向けの学習計画の専門家です。必ず有効なJSONのみを出力してください。',
    `出力形式: ${BLOCK_FORMAT}`,
    `- 対象期間: ${today} から ${last} までの毎日`,
    '- 1コマ25〜50分の学習コマと、間に休憩コマ（subject:"break"）を入れる',
    '- 部活の日は帰宅時間以降に学習を置き、就寝は22:30まで',
    '- 苦手科目には多めに時間を割く',
    '- 無理なく続けられる現実的な量にする',
  ].join('\n');

  const user = [
    `目標: ${input.goal || '特になし'}`,
    `テスト日: ${input.examDate || '未定'}`,
    `部活の帰宅時間: ${input.clubReturnTime || 'なし'}`,
    `苦手科目: ${input.weakSubjects.map((s) => SUBJECTS[s].label).join('、') || '特になし'}`,
    preset ? `プリセット: ${preset.label}（${preset.hint}）` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const text = await callGroq(
    [
      { role: 'system', content: system },
      { role: 'user', content: user },
    ],
    true,
  );

  return sanitize(parseJson<{ blocks: DraftBlock[] }>(text).blocks, today, last);
}

/** 今日の時間割をAIで微調整（「軽めに」「テスト直前」など） */
export async function adjustTimetable(
  current: TimetableBlock[],
  instruction: string,
  date: string,
): Promise<DraftBlock[]> {
  const system = [
    'あなたは中高生の学習計画を微調整する専門家です。必ず有効なJSONのみを出力してください。',
    `出力形式: ${BLOCK_FORMAT}`,
    `- すべてのコマの plan_date は ${date} にしてください`,
    '- 「軽め」なら分量を減らし休憩を増やす。「テスト直前」なら暗記と演習中心にする',
  ].join('\n');

  const compact = current.map(({ start_time, end_time, subject, title, unit, is_break }) => ({
    start_time, end_time, subject, title, unit, is_break,
  }));
  const user = `指示: ${instruction}\n現在の時間割(JSON): ${JSON.stringify(compact)}`;

  const text = await callGroq(
    [
      { role: 'system', content: system },
      { role: 'user', content: user },
    ],
    true,
  );

  return sanitize(parseJson<{ blocks: DraftBlock[] }>(text).blocks, date, date);
}

/** AI先生チャット */
export async function askTutor(
  history: ChatMessage[],
  subject: SubjectKey,
  level: StudyLevel,
  message: string,
): Promise<string> {
  const system = [
    'あなたは中高生に寄り添う、やさしい家庭教師です。',
    '答えをすぐに教えず、ステップバイステップのヒントで考えさせてください。',
    '口調は丁寧でやさしく、難しい言葉は身近な例えで説明してください。',
    `教科: ${SUBJECTS[subject].label} / 解説レベル: ${LEVELS[level]}`,
  ].join('\n');

  return callGroq([
    { role: 'system', content: system },
    ...history.slice(-10),
    { role: 'user', content: message },
  ]);
}

/** 4択クイズ生成 */
export async function generateQuiz(unit: string): Promise<QuizQuestion[]> {
  const system = [
    '日本の中学・高校生向けの4択クイズを作成してください。必ず有効なJSONのみを出力してください。',
    '出力形式: {"questions":[{"question":"問題文","choices":["選択肢1","選択肢2","選択肢3","選択肢4"],"answer_index":0から3の整数,"explanation":"解説"}]}',
    '- 5問作成し、選択肢の順番は正解がばらつくようにする',
  ].join('\n');

  const text = await callGroq(
    [
      { role: 'system', content: system },
      { role: 'user', content: `単元: ${unit}` },
    ],
    true,
  );

  const parsed = parseJson<{ questions: QuizQuestion[] }>(text);
  return (parsed.questions ?? []).filter(
    (q) => q.choices?.length === 4 && q.answer_index >= 0 && q.answer_index <= 3,
  );
}

/** 暗記カード生成 */
export async function generateFlashcards(theme: string): Promise<{ front: string; back: string }[]> {
  const system = [
    '中高生向けの暗記カードを作成してください。必ず有効なJSONのみを出力してください。',
    '出力形式: {"cards":[{"front":"問い","back":"答え（短く）"}]}',
    '- 8枚作成する',
  ].join('\n');

  const text = await callGroq(
    [
      { role: 'system', content: system },
      { role: 'user', content: `テーマ: ${theme}` },
    ],
    true,
  );

  return (parseJson<{ cards: { front: string; back: string }[] }>(text).cards ?? []).slice(0, 8);
}
