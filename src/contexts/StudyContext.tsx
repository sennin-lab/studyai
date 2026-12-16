import { createContext, useContext, useState, type ReactNode } from 'react';
import { usePomodoro } from '../hooks/usePomodoro';
import { useStudyStats } from '../hooks/useStudyStats';

type StudyCtx = {
  pomo: ReturnType<typeof usePomodoro>;
  stats: ReturnType<typeof useStudyStats>;
  label: string;
  startFor: (minutes: number, label: string) => void;
};

const Ctx = createContext<StudyCtx | null>(null);

/** サイドバー常駐タイマーと学習記録を、全ページで共有する */
export function StudyProvider({ children }: { children: ReactNode }) {
  const stats = useStudyStats();
  const [label, setLabel] = useState('自由学習');

  const pomo = usePomodoro(25, 5, (minutes) => {
    void stats.addStudy(minutes);
  });

  const startFor = (minutes: number, newLabel: string) => {
    setLabel(newLabel);
    pomo.configure(minutes);
    pomo.start();
  };

  return <Ctx.Provider value={{ pomo, stats, label, startFor }}>{children}</Ctx.Provider>;
}

export function useStudy() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('StudyProvider の内側で使用してください');
  return ctx;
}
