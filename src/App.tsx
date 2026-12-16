import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { AppShell } from './components/layout/AppShell';
import { StudyProvider } from './contexts/StudyContext';
import { ensureSession } from './lib/supabase';
import { errMsg } from './lib/utils';
import AnnouncementsPage from './pages/AnnouncementsPage';
import AssignmentsPage from './pages/AssignmentsPage';
import DashboardPage from './pages/DashboardPage';
import FlashcardPage from './pages/FlashcardPage';
import QuizPage from './pages/QuizPage';
import TimerPage from './pages/TimerPage';
import TutorPage from './pages/TutorPage';

function Splash({ message }: { message?: string }) {
  return (
    <div className="grid min-h-screen place-items-center bg-slate-50 p-8 text-center">
      <div className="space-y-4">
        <motion.div
          animate={{ scale: [1, 1.08, 1] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
          className="mx-auto grid h-14 w-14 place-items-center rounded-3xl bg-blue-600 text-white shadow-elev3"
        >
          <Sparkles size={26} />
        </motion.div>
        <p className="font-semibold text-slate-900">StudyMate AI</p>
        <p className="text-sm text-slate-500">{message ?? '準備しています…'}</p>
      </div>
    </div>
  );
}

export default function App() {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    ensureSession()
      .then(() => setReady(true))
      .catch((e) => setError(errMsg(e)));
  }, []);

  if (error) return <Splash message={`接続に失敗しました：${error}`} />;
  if (!ready) return <Splash />;

  return (
    <BrowserRouter>
      <StudyProvider>
        <Routes>
          <Route element={<AppShell />}>
            <Route index element={<DashboardPage />} />
            <Route path="timer" element={<TimerPage />} />
            <Route path="tutor" element={<TutorPage />} />
            <Route path="quiz" element={<QuizPage />} />
            <Route path="flashcards" element={<FlashcardPage />} />
            <Route path="assignments" element={<AssignmentsPage />} />
            <Route path="announcements" element={<AnnouncementsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </StudyProvider>
    </BrowserRouter>
  );
}
