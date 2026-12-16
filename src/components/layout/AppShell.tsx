import { AnimatePresence, motion } from 'framer-motion';
import clsx from 'clsx';
import {
  Bell, Bot, Brain, CalendarDays, ClipboardList, Flame, Layers, Pause, Play, Sparkles, Timer,
} from 'lucide-react';
import { NavLink, useLocation, useOutlet } from 'react-router-dom';
import { useStudy } from '../../contexts/StudyContext';
import { useAnnouncements } from '../../hooks/useSchool';
import { EASE_STANDARD } from '../../lib/motion';
import { MOCK_MODE } from '../../lib/env';
import { resetMockData } from '../../lib/mockSupabase';
import { Badge, Button, ProgressBar } from '../ui';

const NAV = [
  { to: '/', label: '時間割', icon: CalendarDays },
  { to: '/timer', label: 'タイマー', icon: Timer },
  { to: '/tutor', label: 'AI先生', icon: Bot },
  { to: '/quiz', label: 'クイズ', icon: Brain },
  { to: '/flashcards', label: '暗記カード', icon: Layers },
  { to: '/assignments', label: '課題提出', icon: ClipboardList },
  { to: '/announcements', label: 'お知らせ', icon: Bell },
] as const;

/** サイドバー常駐のミニタイマー */
function MiniTimer() {
  const { pomo, label, stats } = useStudy();
  const mm = String(Math.floor(pomo.remaining / 60)).padStart(2, '0');
  const ss = String(pomo.remaining % 60).padStart(2, '0');
  return (
    <div className="space-y-3 rounded-3xl bg-slate-50 p-4">
      <div className="flex items-center justify-between text-xs text-slate-500">
        <span className="truncate">{label}</span>
        <span className="flex shrink-0 items-center gap-1 font-medium text-blue-700">
          <Flame size={14} /> {stats.streak}日
        </span>
      </div>
      <p className="text-2xl font-semibold tabular-nums">{mm}:{ss}</p>
      <ProgressBar value={pomo.progress * 100} />
      <Button className="w-full" variant="tonal" onClick={pomo.running ? pomo.pause : pomo.start}>
        {pomo.running ? <Pause size={16} /> : <Play size={16} />}
        {pomo.running ? '一時停止' : '開始'}
      </Button>
    </div>
  );
}

export function AppShell() {
  const location = useLocation();
  const outlet = useOutlet();
  const { unreadCount } = useAnnouncements();
  const current = NAV.find((n) => n.to === location.pathname) ?? NAV[0];

  return (
    <div className="min-h-screen md:flex">
      {/* デスクトップ：サイドバー */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col gap-6 border-r border-slate-200 bg-white p-5 md:flex">
        <div className="flex items-center gap-2 px-2">
          <motion.div
            whileHover={{ rotate: 12 }}
            className="grid h-9 w-9 place-items-center rounded-2xl bg-blue-600 text-white shadow-elev2"
          >
            <Sparkles size={18} />
          </motion.div>
          <span className="font-semibold text-slate-900">StudyMate AI</span>
        </div>

        <nav className="flex flex-col gap-1">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className="relative flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm text-slate-700 transition-colors hover:bg-slate-50"
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-2xl bg-blue-50"
                      transition={{ type: 'spring', stiffness: 400, damping: 34 }}
                    />
                  )}
                  <item.icon size={18} className={clsx('relative', isActive ? 'text-blue-600' : 'text-slate-500')} />
                  <span className={clsx('relative', isActive && 'font-medium text-blue-700')}>{item.label}</span>
                  {item.to === '/announcements' && unreadCount > 0 && (
                    <motion.span
                      key={unreadCount}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 18 }}
                      className="relative ml-auto grid h-5 min-w-5 place-items-center rounded-full bg-blue-600 px-1.5 text-[10px] text-white"
                    >
                      {unreadCount}
                    </motion.span>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto">
          <MiniTimer />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-5 backdrop-blur md:px-8">
          <div className="flex items-center gap-2 md:hidden">
            <Sparkles size={18} className="text-blue-600" />
            <span className="font-semibold">StudyMate AI</span>
          </div>
          <div className="flex items-center gap-3">
            <AnimatePresence mode="wait">
              <motion.span
                key={current.to}
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.2 }}
                className="text-sm text-slate-500"
              >
                {current.label}
              </motion.span>
            </AnimatePresence>
            {MOCK_MODE && (
              <>
                <Badge>モックモード</Badge>
                <button
                  type="button"
                  onClick={() => {
                    resetMockData();
                    window.location.reload();
                  }}
                  className="text-xs text-slate-500 underline-offset-2 hover:text-blue-700 hover:underline"
                >
                  データを初期化
                </button>
              </>
            )}
          </div>
        </header>

        <main className="flex-1 px-5 pb-28 pt-6 md:px-8 md:pb-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: EASE_STANDARD }}
              className="mx-auto max-w-5xl"
            >
              {outlet}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* モバイル：下部ナビ（Material の Navigation Bar 風） */}
      <nav className="fixed inset-x-0 bottom-0 z-20 flex justify-around border-t border-slate-200 bg-white/95 px-1 py-2 backdrop-blur md:hidden">
        {NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className="relative flex flex-col items-center gap-0.5 px-1 text-[10px] text-slate-500"
          >
            {({ isActive }) => (
              <>
                <motion.span
                  animate={{ y: isActive ? -2 : 0, scale: isActive ? 1.1 : 1 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                  className="relative grid h-8 w-12 place-items-center rounded-full"
                >
                  {isActive && (
                    <motion.span
                      layoutId="mobile-pill"
                      className="absolute inset-0 rounded-full bg-blue-50"
                      transition={{ type: 'spring', stiffness: 400, damping: 34 }}
                    />
                  )}
                  <item.icon size={20} className={clsx('relative', isActive ? 'text-blue-600' : '')} />
                </motion.span>
                <span className={isActive ? 'font-medium text-blue-700' : ''}>{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
