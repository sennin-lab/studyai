import { AnimatePresence, motion } from 'framer-motion';
import clsx from 'clsx';
import {
  ArrowLeft, Bell, Bot, CalendarDays, ChevronsLeft, ChevronsRight, Flame, Home, LifeBuoy, LogOut, Pause, Play,
  type LucideIcon,
} from 'lucide-react';
import { useLocation, useNavigate, useOutlet } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useStudy } from '../../contexts/StudyContext';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { MOCK_MODE } from '../../lib/env';
import { resetMockData } from '../../lib/mockSupabase';
import { EASE_STANDARD } from '../../lib/motion';
import { Badge, Button, IconButton, ProgressBar } from '../ui';

type NavItem = { to: string; label: string; icon: LucideIcon; match: (p: string) => boolean };

const NAV: NavItem[] = [
  { to: '/', label: 'ホーム', icon: Home, match: (p) => p === '/' || p.startsWith('/classrooms') },
  { to: '/timetable', label: '時間割', icon: CalendarDays, match: (p) => p.startsWith('/timetable') || p.startsWith('/timer') },
  { to: '/ai', label: 'AI', icon: Bot, match: (p) => p.startsWith('/ai') },
  { to: '/announcements', label: 'お知らせ', icon: Bell, match: (p) => p.startsWith('/announcements') },
  { to: '/inquiry', label: 'お問い合わせ', icon: LifeBuoy, match: (p) => p.startsWith('/inquiry') },
];

const TOP_LEVEL = NAV.map((n) => n.to);
const SIDEBAR_OPEN = 288;
const SIDEBAR_CLOSED = 84;

function titleFor(p: string) {
  if (p.startsWith('/classrooms/') && p.includes('/docs/')) return 'シート';
  if (p.startsWith('/classrooms/')) return 'クラス';
  if (p.startsWith('/timer')) return '集中タイマー';
  return NAV.find((n) => n.match(p))?.label ?? 'StudyMate AI';
}

/** サイドバー下部のミニタイマー（開いているときだけ表示） */
function MiniTimer() {
  const { pomo, label, stats } = useStudy();
  const mm = String(Math.floor(pomo.remaining / 60)).padStart(2, '0');
  const ss = String(pomo.remaining % 60).padStart(2, '0');
  return (
    <div className="space-y-3 rounded-2xl bg-white p-4 shadow-elev1">
      <div className="flex items-center justify-between text-xs text-slate-500">
        <span className="truncate">{label}</span>
        <span className="flex shrink-0 items-center gap-1 font-medium text-blue-900">
          <Flame size={14} /> {stats.streak}日
        </span>
      </div>
      <p className="text-2xl font-normal tabular-nums">{mm}:{ss}</p>
      <ProgressBar value={pomo.progress * 100} />
      <Button className="w-full" variant="tonal" onClick={pomo.running ? pomo.pause : pomo.start}>
        {pomo.running ? <Pause size={16} /> : <Play size={16} />}
        {pomo.running ? '一時停止' : '開始'}
      </Button>
    </div>
  );
}

/** アプリの枠：開閉できるサイドバー（PC）・ナビゲーションバー（スマホ）・上部アプリバー */
export function AppShell() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const outlet = useOutlet();
  const { user, signOut } = useAuth();
  const [collapsed, setCollapsed] = useLocalStorage('ui.sidebarCollapsed', false);
  const isTop = TOP_LEVEL.includes(pathname);

  const onLogout = async () => {
    await signOut();
    navigate('/welcome', { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-50 md:flex">
      {/* PC：サイドバー（開閉できる） */}
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? SIDEBAR_CLOSED : SIDEBAR_OPEN }}
        transition={{ duration: 0.3, ease: EASE_STANDARD }}
        className="sticky top-0 hidden h-screen shrink-0 flex-col overflow-hidden p-3 md:flex"
      >
        <div className={clsx('flex h-12 items-center', collapsed ? 'justify-center' : 'justify-between px-2')}>
          {!collapsed && <span className="truncate font-medium text-slate-900">StudyMate AI</span>}
          <IconButton
            label={collapsed ? 'サイドバーを開く' : 'サイドバーを閉じる'}
            onClick={() => setCollapsed(!collapsed)}
          >
            {collapsed ? <ChevronsRight size={20} /> : <ChevronsLeft size={20} />}
          </IconButton>
        </div>

        <nav className="mt-4 flex flex-col gap-1">
          {NAV.map((item) => {
            const active = item.match(pathname);
            return (
              <button
                key={item.to}
                type="button"
                title={item.label}
                aria-label={item.label}
                onClick={() => navigate(item.to)}
                className={clsx(
                  'relative flex h-12 items-center rounded-full text-sm text-slate-700 transition-colors hover:bg-slate-200/60',
                  collapsed ? 'justify-center' : 'gap-3 px-4',
                )}
              >
                {active && (
                  <motion.span
                    layoutId="nav-ind-d"
                    className="absolute inset-0 rounded-full bg-blue-100"
                    transition={{ type: 'spring', stiffness: 400, damping: 34 }}
                  />
                )}
                <item.icon size={20} className={clsx('relative shrink-0', active && 'text-blue-900')} />
                {!collapsed && (
                  <span className={clsx('relative truncate', active && 'font-medium text-blue-900')}>{item.label}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto space-y-3">
          <div className={clsx('flex items-center gap-3 px-2', collapsed && 'justify-center')} title={user?.displayName}>
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-blue-100 text-sm font-medium text-blue-900">
              {(user?.displayName ?? '?').slice(0, 1)}
            </span>
            {!collapsed && <span className="min-w-0 truncate text-sm text-slate-700">{user?.displayName}</span>}
          </div>
          {!collapsed && <MiniTimer />}
        </div>
      </motion.aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* 上部アプリバー */}
        <header className="sticky top-0 z-20 flex h-16 items-center gap-2 bg-white px-3 shadow-elev1 md:px-6">
          {!isTop && (
            <IconButton label="戻る" onClick={() => navigate(-1)}>
              <ArrowLeft size={20} />
            </IconButton>
          )}
          <h1 className="min-w-0 flex-1 truncate text-lg font-medium text-slate-900">{titleFor(pathname)}</h1>
          {MOCK_MODE && (
            <>
              <Badge>モック</Badge>
              <Button
                variant="text"
                className="h-9 px-2 text-xs"
                onClick={() => {
                  resetMockData();
                  window.location.reload();
                }}
              >
                データ初期化
              </Button>
            </>
          )}
          <IconButton label="ログアウト" onClick={() => void onLogout()}>
            <LogOut size={20} />
          </IconButton>
        </header>

        <main className="flex-1 px-4 pb-28 pt-6 md:px-8 md:pb-12">
          <AnimatePresence mode="wait">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3, ease: EASE_STANDARD }}
              className="mx-auto max-w-6xl"
            >
              {outlet}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* スマホ：ナビゲーションバー（項目は5つまで） */}
      <nav className="fixed inset-x-0 bottom-0 z-20 flex h-20 items-center justify-around border-t border-slate-200 bg-white md:hidden">
        {NAV.map((item) => {
          const active = item.match(pathname);
          return (
            <button
              key={item.to}
              type="button"
              onClick={() => navigate(item.to)}
              className="flex flex-1 flex-col items-center gap-1 py-2 text-[11px]"
            >
              <span className="relative grid h-8 w-16 place-items-center rounded-full">
                {active && (
                  <motion.span
                    layoutId="nav-ind-m"
                    className="absolute inset-0 rounded-full bg-blue-100"
                    transition={{ type: 'spring', stiffness: 400, damping: 34 }}
                  />
                )}
                <item.icon size={22} className={clsx('relative', active ? 'text-blue-900' : 'text-slate-600')} />
              </span>
              <span className={active ? 'font-medium text-slate-900' : 'text-slate-600'}>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
