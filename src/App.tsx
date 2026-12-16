import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { type ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { StudyProvider } from './contexts/StudyContext';
import AiPage from './pages/AiPage';
import AnnouncementsPage from './pages/AnnouncementsPage';
import ClassroomPage from './pages/ClassroomPage';
import DocEditorPage from './pages/DocEditorPage';
import HomePage from './pages/HomePage';
import InquiryPage from './pages/InquiryPage';
import TimerPage from './pages/TimerPage';
import TimetablePage from './pages/TimetablePage';
import WelcomePage from './pages/WelcomePage';

function Splash() {
  return (
    <div className="grid min-h-screen place-items-center bg-slate-50 p-8 text-center">
      <div className="space-y-4">
        <motion.div
          animate={{ scale: [1, 1.08, 1] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
          className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-blue-100 text-blue-900 shadow-elev2"
        >
          <Sparkles size={26} />
        </motion.div>
        <p className="text-sm text-slate-600">読み込んでいます…</p>
      </div>
    </div>
  );
}

/** ログイン済みのみ閲覧可（未ログインは /welcome へ） */
function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <Splash />;
  if (!user) return <Navigate to="/welcome" replace state={{ from: location.pathname }} />;
  return <>{children}</>;
}

/** 未ログインのみ閲覧可（ログイン済みはホームへ） */
function GuestOnly({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <Splash />;
  if (user) return <Navigate to="/" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/welcome" element={<GuestOnly><WelcomePage /></GuestOnly>} />
          <Route
            element={
              <RequireAuth>
                <StudyProvider>
                  <AppShell />
                </StudyProvider>
              </RequireAuth>
            }
          >
            <Route index element={<HomePage />} />
            <Route path="classrooms/:id" element={<ClassroomPage />} />
            <Route path="classrooms/:id/docs/:docId" element={<DocEditorPage />} />
            <Route path="timetable" element={<TimetablePage />} />
            <Route path="timer" element={<TimerPage />} />
            <Route path="ai" element={<AiPage />} />
            <Route path="announcements" element={<AnnouncementsPage />} />
            <Route path="inquiry" element={<InquiryPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
