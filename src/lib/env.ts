/**
 * モックモードの切り替え。
 * .env に VITE_MOCK_MODE=true を設定すると、Supabase / Groq を使わずに
 * ブラウザ内のモックデータと模擬AI応答で動作します（ログイン・APIキー不要）。
 */
export const MOCK_MODE = import.meta.env.VITE_MOCK_MODE === 'true';
