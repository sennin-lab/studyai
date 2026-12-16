import { AnimatePresence, motion } from 'framer-motion';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { FOCUS_PRESETS } from '../../constants';
import { useStudy } from '../../contexts/StudyContext';
import { Button, Card, Chip, Stat } from '../ui';

const R = 110;
const C = 2 * Math.PI * R;

/** ポモドーロ（円形プログレス付き）。時間割のコマからも起動できる */
export function PomodoroPanel() {
  const { pomo, label, stats } = useStudy();
  const mm = String(Math.floor(pomo.remaining / 60)).padStart(2, '0');
  const ss = String(pomo.remaining % 60).padStart(2, '0');

  return (
    <div className="grid gap-6 md:grid-cols-[1fr_280px]">
      <Card className="flex flex-col items-center gap-6 py-10">
        <AnimatePresence mode="wait">
          <motion.p
            key={pomo.mode}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            className="text-sm font-medium text-blue-700"
          >
            {pomo.mode === 'focus' ? '集中タイム' : '休憩タイム'}
          </motion.p>
        </AnimatePresence>

        <div className="relative grid place-items-center">
          <svg width="260" height="260" viewBox="0 0 260 260" className="-rotate-90">
            <circle cx="130" cy="130" r={R} stroke="#F1F5F9" strokeWidth="12" fill="none" />
            <motion.circle
              cx="130"
              cy="130"
              r={R}
              stroke="#2563EB"
              strokeWidth="12"
              fill="none"
              strokeLinecap="round"
              strokeDasharray={C}
              animate={{ strokeDashoffset: C * (1 - pomo.progress) }}
              transition={{ duration: 0.8, ease: 'linear' }}
            />
          </svg>
          <div className="absolute text-center">
            <motion.p key={pomo.running ? 'run' : 'idle'} className="text-5xl font-semibold tabular-nums">
              {mm}:{ss}
            </motion.p>
            <p className="mt-2 max-w-[200px] truncate text-xs text-slate-500">{label}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button onClick={pomo.running ? pomo.pause : pomo.start} className="min-w-32">
            {pomo.running ? <Pause size={16} /> : <Play size={16} />}
            {pomo.running ? '一時停止' : '開始'}
          </Button>
          <Button variant="outlined" onClick={pomo.reset}>
            <RotateCcw size={16} /> リセット
          </Button>
        </div>

        <div className="flex gap-2">
          {FOCUS_PRESETS.map((m) => (
            <Chip key={m} selected={pomo.focusMin === m} onClick={() => pomo.configure(m)}>
              {m}分
            </Chip>
          ))}
        </div>
      </Card>

      <div className="space-y-6">
        <Card className="grid grid-cols-2 gap-5">
          <Stat label="連続学習" value={`${stats.streak}日`} />
          <Stat label="今日の学習時間" value={`${stats.todayMinutes}分`} />
          <Stat label="今日の解いた問題" value={`${stats.todayProblems}問`} />
          <Stat label="集中の長さ" value={`${pomo.focusMin}分`} />
        </Card>
        <Card className="text-sm leading-relaxed text-slate-600">
          25分集中・5分休憩を1セットに。集中が終わると学習記録に自動で加算されます。
        </Card>
      </div>
    </div>
  );
}
