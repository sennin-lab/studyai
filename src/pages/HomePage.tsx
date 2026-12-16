import { motion } from 'framer-motion';
import { Bell, Bot, CalendarDays, LifeBuoy, Plus, type LucideIcon } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { ClassroomDialog } from '../components/home/ClassroomDialog';
import { ClassroomList } from '../components/home/ClassroomList';
import { FAB } from '../components/ui';
import { useAuth } from '../contexts/AuthContext';
import { useMyClassrooms } from '../hooks/useClassrooms';
import { useState } from 'react';

const MENU: { to: string; label: string; desc: string; icon: LucideIcon }[] = [
  { to: '/timetable', label: '時間割', desc: '今日のコマと2週間の計画', icon: CalendarDays },
  { to: '/announcements', label: 'お知らせ', desc: '先生からの連絡を確認', icon: Bell },
  { to: '/inquiry', label: 'お問い合わせ', desc: '不具合や質問を送る', icon: LifeBuoy },
  { to: '/ai', label: 'AI', desc: '先生に質問・クイズ・暗記', icon: Bot },
];

/** ホーム：所属クラス一覧、その下に各機能への入口 */
export default function HomePage() {
  const { user } = useAuth();
  const { classrooms, loading, create, join } = useMyClassrooms();
  const navigate = useNavigate();
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <div className="space-y-10">
      <motion.section initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}>
        <p className="text-sm text-slate-600">こんにちは</p>
        <h2 className="text-3xl font-normal text-slate-900">{user?.displayName}さん</h2>
      </motion.section>

      <section className="space-y-4">
        <h3 className="text-sm font-medium text-slate-700">所属しているクラス</h3>
        <ClassroomList classrooms={classrooms} loading={loading} userId={user?.id} />
      </section>

      <section className="space-y-4">
        <h3 className="text-sm font-medium text-slate-700">マイメニュー</h3>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {MENU.map((m) => (
            <motion.div key={m.to} whileHover={{ y: -3 }} transition={{ type: 'spring', stiffness: 400, damping: 25 }}>
              <Link
                to={m.to}
                className="flex h-full flex-col gap-3 rounded-2xl bg-white p-5 shadow-elev1 transition-shadow hover:shadow-elev2"
              >
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-100 text-blue-900">
                  <m.icon size={20} />
                </span>
                <span>
                  <span className="block font-medium text-slate-900">{m.label}</span>
                  <span className="block text-xs leading-relaxed text-slate-600">{m.desc}</span>
                </span>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      <FAB
        label="クラスに参加・作成"
        icon={<Plus size={20} />}
        extended
        onClick={() => setDialogOpen(true)}
      />

      <ClassroomDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onJoin={join}
        onCreate={create}
        onDone={(id) => navigate(`/classrooms/${id}`)}
      />
    </div>
  );
}
