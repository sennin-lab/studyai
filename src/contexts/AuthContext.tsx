import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import type { AppUser } from '../types';

type AuthCtx = {
  user: AppUser | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<{ needsConfirm: boolean }>;
  signOut: () => Promise<void>;
};

type RawUser = { id: string; email?: string | null; user_metadata?: Record<string, unknown> };

const Ctx = createContext<AuthCtx | null>(null);

const toAppUser = (u: RawUser): AppUser => ({
  id: u.id,
  email: u.email ?? '',
  displayName: String(u.user_metadata?.display_name ?? u.email ?? 'ゲスト'),
});

/** メール・パスワードによる新規登録 / ログインの状態 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      const u = data.session?.user as unknown as RawUser | undefined;
      setUser(u ? toAppUser(u) : null);
      setLoading(false);
    });
  }, []);

  const signIn = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      throw new Error(
        error.message === 'Invalid login credentials' ? 'メールアドレスまたはパスワードが違います' : error.message,
      );
    }
    setUser(toAppUser(data.user as unknown as RawUser));
  };

  const signUp = async (name: string, email: string, password: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { display_name: name } },
    });
    if (error) throw new Error(error.message);
    if (!data.session) return { needsConfirm: true };
    setUser(toAppUser(data.user as unknown as RawUser));
    return { needsConfirm: false };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  return (
    <Ctx.Provider value={{ user, loading, signIn, signUp, signOut }}>{children}</Ctx.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('AuthProvider の内側で使用してください');
  return ctx;
}
