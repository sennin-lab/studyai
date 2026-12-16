export const todayStr = () => new Date().toLocaleDateString('sv-SE'); // YYYY-MM-DD

export function addDays(date: string, n: number): string {
  const d = new Date(`${date}T00:00:00`);
  d.setDate(d.getDate() + n);
  return d.toLocaleDateString('sv-SE');
}

const toMinutes = (t: string) => {
  const [h, m] = t.slice(0, 5).split(':').map(Number);
  return h * 60 + m;
};

export const minutesBetween = (start: string, end: string) => Math.max(0, toMinutes(end) - toMinutes(start));
export const fmtTime = (t: string) => t.slice(0, 5);

export function daysUntil(date: string): number {
  const diff = new Date(`${date}T00:00:00`).getTime() - new Date(`${todayStr()}T00:00:00`).getTime();
  return Math.ceil(diff / 86_400_000);
}

export const fmtDate = (date: string) =>
  new Date(`${date}T00:00:00`).toLocaleDateString('ja-JP', { month: 'numeric', day: 'numeric', weekday: 'short' });

export const errMsg = (e: unknown) => (e instanceof Error ? e.message : '予期しないエラーが発生しました');

export const newId = (): string =>
  globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
