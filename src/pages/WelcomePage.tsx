import { motion } from 'framer-motion';
import { Bot, CalendarDays, Layers, Sparkles } from 'lucide-react';
import { AuthForm } from '../components/auth/AuthForm';
import { Card } from '../components/ui';
import { EASE_STANDARD } from '../lib/motion';

const POINTS = [
  { icon: Bot, text: 'AIが目標や部活に合わせて時間割を作成' },
  { icon: CalendarDays, text: 'クラスの課題とお知らせを一か所で確認' },
  { icon: Layers, text: 'メモやスライドをワークスペースで作成' },
];

/** ようこそ画面：紹介と新規登録・ログイン */
export default function WelcomePage() {
  return (
    <div className="grid min-h-screen place-items-center bg-slate-50 p-5 md:p-10">
      <div className="grid w-full max-w-5xl gap-10 md:grid-cols-2 md:items-center">
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE_STANDARD }}
          className="space-y-6"
        >
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-blue-100 text-blue-900">
            <Sparkles size={26} />
          </div>
          <h1 className="text-4xl font-normal leading-tight text-slate-900 md:text-5xl">
            学習も課題も、
            <br />
            ひとつの画面で。
          </h1>
          <p className="text-base leading-relaxed text-slate-700">
            StudyMate AI は、学習計画からクラスの課題提出、ワークスペースでの資料作りまでを一つにまとめたアプリです。
          </p>
          <ul className="space-y-3">
            {POINTS.map((p) => (
              <li key={p.text} className="flex items-center gap-3 text-sm text-slate-800">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-blue-100 text-blue-900">
                  <p.icon size={18} />
                </span>
                {p.text}
              </li>
            ))}
          </ul>
        </motion.section>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, ease: EASE_STANDARD }}
        >
          <Card className="p-6 md:p-8">
            <AuthForm />
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
