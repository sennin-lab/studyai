import { motion } from 'framer-motion';
import { CalendarDays, Rows3, Timer } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AiPlannerPanel } from '../components/timetable/AiPlannerPanel';
import { ProgressSummary, TodayTimeline, WeekTable } from '../components/timetable/TimetableViews';
import { Button, Chip, PageHeader } from '../components/ui';
import { SUBJECTS } from '../constants';
import { useStudy } from '../contexts/StudyContext';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { useTimetable } from '../hooks/useTimetable';
import { addDays, minutesBetween, todayStr } from '../lib/utils';
import type { TimetableBlock } from '../types';

/** 時間割：AI作成・今日のコマ・2週間の表 */
export default function TimetablePage() {
  const today = todayStr();
  const dates = Array.from({ length: 14 }, (_, i) => addDays(today, i));
  const { blocks, addBlock, deleteBlock, toggleDone, replaceRange, replaceDay } = useTimetable(today, dates[13]);
  const { startFor } = useStudy();
  const navigate = useNavigate();
  const [view, setView] = useLocalStorage<'today' | 'week'>('timetable.view', 'today');

  const todayBlocks = blocks.filter((b) => b.plan_date === today);

  const startTimer = (b: TimetableBlock) => {
    startFor(minutesBetween(b.start_time, b.end_time), `${SUBJECTS[b.subject].label} ${b.title}`);
    navigate('/timer');
  };

  const askTutor = (b: TimetableBlock) =>
    navigate('/ai', { state: { subject: b.subject, unit: b.unit ?? b.title } });

  return (
    <div className="space-y-6">
      <PageHeader
        title="時間割"
        description="AIが作った時間割を、ここで実行・調整します"
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Chip selected={view === 'today'} onClick={() => setView('today')}>
              <Rows3 size={12} />タイムライン
            </Chip>
            <Chip selected={view === 'week'} onClick={() => setView('week')}>
              <CalendarDays size={12} />2週間表
            </Chip>
            <Button variant="outlined" className="h-8 px-3 text-xs" onClick={() => navigate('/timer')}>
              <Timer size={14} /> 集中タイマー
            </Button>
          </div>
        }
      />

      <ProgressSummary blocks={todayBlocks} />

      <AiPlannerPanel
        todayBlocks={todayBlocks}
        onGenerated={replaceRange}
        onAdjust={(drafts) => replaceDay(today, drafts)}
      />

      <motion.div key={view} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
        {view === 'today' ? (
          <TodayTimeline
            blocks={todayBlocks}
            onToggle={toggleDone}
            onDelete={deleteBlock}
            onStartTimer={startTimer}
            onAskTutor={askTutor}
            onAdd={(d) => addBlock({ ...d, plan_date: today })}
          />
        ) : (
          <WeekTable blocks={blocks} dates={dates} today={today} />
        )}
      </motion.div>
    </div>
  );
}
