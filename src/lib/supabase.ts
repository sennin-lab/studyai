import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { MOCK_MODE } from './env';
import { createMockSupabase } from './mockSupabase';

/**
 * MOCK_MODE が true のときはモッククライアントを返す。
 * 呼び出し側（hooks / services）は同じAPIで使えるので変更不要。
 */
export const supabase: SupabaseClient = MOCK_MODE
  ? (createMockSupabase() as unknown as SupabaseClient)
  : createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY);

/** ログイン画面なしで、利用者ごとにデータを分けるための匿名セッション */
export async function ensureSession() {
  const { data } = await supabase.auth.getSession();
  if (!data.session) {
    const { error } = await supabase.auth.signInAnonymously();
    if (error) throw error;
  }
}
