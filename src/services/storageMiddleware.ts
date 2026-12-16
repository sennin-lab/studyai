/**
 * localStorage のミドルウェア層。
 * - キーにアプリ名とバージョンを付与し、他アプリや旧データとの衝突を防ぐ
 * - JSON の破損や容量超過で画面が止まらないよう、例外は握りつぶして fallback を返す
 * 時間割・学習記録などの永続データは Supabase が正。ここは UI 設定の保存用。
 */
const PREFIX = 'studymate:v1:';

export const storage = {
  get<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
      return fallback;
    }
  },
  set<T>(key: string, value: T): void {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch {
      /* 容量超過などは無視（UI設定が消えるだけで動作は継続） */
    }
  },
};
