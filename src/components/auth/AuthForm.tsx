import { AnimatePresence, motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { errMsg } from '../../lib/utils';
import { Button, TextField } from '../ui';

type Mode = 'signup' | 'login';

/** 新規登録 / ログインのフォーム（セグメントボタンで切り替え） */
export function AuthForm() {
  const { signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>('signup');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      if (mode === 'signup') {
        const { needsConfirm } = await signUp(name.trim(), email.trim(), password);
        if (needsConfirm) {
          setNotice('確認メールを送りました。メール内のリンクを開いてから、ログインしてください。');
          setMode('login');
          return;
        }
      } else {
        await signIn(email.trim(), password);
      }
      navigate('/', { replace: true });
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 rounded-full border border-slate-300 p-1">
        {(['signup', 'login'] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => {
              setMode(m);
              setError(null);
            }}
            className="relative h-10 rounded-full text-sm font-medium"
          >
            {mode === m && (
              <motion.span
                layoutId="auth-seg"
                className="absolute inset-0 rounded-full bg-blue-100"
                transition={{ type: 'spring', stiffness: 500, damping: 40 }}
              />
            )}
            <span className={`relative ${mode === m ? 'text-blue-900' : 'text-slate-600'}`}>
              {m === 'signup' ? '新規登録' : 'ログイン'}
            </span>
          </button>
        ))}
      </div>

      <form className="space-y-4" onSubmit={(e) => void submit(e)}>
        <AnimatePresence initial={false}>
          {mode === 'signup' && (
            <motion.div
              key="name"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <TextField label="表示名" value={name} onChange={setName} required />
            </motion.div>
          )}
        </AnimatePresence>

        <TextField label="メールアドレス" type="email" value={email} onChange={setEmail} required />
        <TextField
          label="パスワード"
          type="password"
          value={password}
          onChange={setPassword}
          required
          hint={mode === 'signup' ? '6文字以上で設定してください' : undefined}
        />

        {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        {notice && <p className="rounded-lg bg-blue-50 p-3 text-sm text-blue-900">{notice}</p>}

        <Button type="submit" disabled={busy} className="h-12 w-full">
          {busy && <Loader2 size={16} className="animate-spin" />}
          {mode === 'signup' ? '登録してはじめる' : 'ログイン'}
        </Button>
      </form>
    </div>
  );
}
