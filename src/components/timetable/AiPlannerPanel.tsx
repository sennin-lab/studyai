import { AnimatePresence, motion } from 'framer-motion';
import clsx from 'clsx';
import { ChevronDown, Loader2, Wand2 } from 'lucide-react';
import { useState } from 'react';
import { PRESETS, STUDY_SUBJECTS, SUBJECTS } from '../../constants';
import { adjustTimetable, generateTimetable } from '../../services/aiService';
import { errMsg, todayStr } from '../../lib/utils';
import { EASE_STANDARD } from '../../lib/motion';
import type { DraftBlock, SubjectKey, TimetableBlock } from '../../types';
import { Button, Card, Chip, fieldCls } from '../ui';

const ADJUSTMENTS = ['今日は疲れたから軽めに再調整', 'テスト直前モードに変更'];

type Props = {
  todayBlocks: TimetableBlock[];
  onGenerated: (drafts: DraftBlock[]) => Promise<void>;
  onAdjust: (drafts: DraftBlock[]) => Promise<void>;
};

/** AI時間割ジェネレーター（プリセット / 条件入力 / 今日の微調整） */
export function AiPlannerPanel({ todayBlocks, onGenerated, onAdjust }: Props) {
  const [open, setOpen] = useState(true);
  const [presetId, setPresetId] = useState<string | null>(null);
  const [goal, setGoal] = useState('');
  const [examDate, setExamDate] = useState('');
  const [clubReturnTime, setClubReturnTime] = useState('');
  const [weak, setWeak] = useState<SubjectKey[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const toggleWeak = (s: SubjectKey) =>
    setWeak((p) => (p.includes(s) ? p.filter((x) => x !== s) : [...p, s]));

  const run = async (key: string, fn: () => Promise<void>) => {
    setBusy(key);
    setError(null);
    try {
      await fn();
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setBusy(null);
    }
  };

  const generate = () =>
    run('plan', async () => {
      const drafts = await generateTimetable({
        goal, examDate, clubReturnTime, weakSubjects: weak, presetId, days: 14,
      });
      await onGenerated(drafts);
    });

  const adjust = (instruction: string) =>
    run(instruction, async () => {
      const drafts = await adjustTimetable(todayBlocks, instruction, todayStr());
      await onAdjust(drafts);
    });

  return (
    <Card>
      <button type="button" onClick={() => setOpen((v) => !v)} className="flex w-full items-center justify-between">
        <span className="flex items-center gap-2 font-semibold">
          <Wand2 size={18} className="text-blue-600" /> AI時間割ジェネレーター
        </span>
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.3, ease: EASE_STANDARD }}>
          <ChevronDown size={18} />
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: EASE_STANDARD }}
            className="overflow-hidden"
          >
            <div className="mt-5 space-y-5">
              <div className="flex flex-wrap gap-2">
                {PRESETS.map((p) => (
                  <Chip key={p.id} selected={presetId === p.id} onClick={() => setPresetId(presetId === p.id ? null : p.id)}>
                    {p.label}
                  </Chip>
                ))}
              </div>

              <textarea
                className={clsx(fieldCls, 'h-20 resize-none py-2')}
                placeholder="目標（例：数学の平均点を70点以上に）"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
              />

              <div className="grid gap-3 md:grid-cols-2">
                <label className="text-xs text-slate-500">
                  テスト日
                  <input type="date" className={clsx(fieldCls, 'mt-1')} value={examDate} onChange={(e) => setExamDate(e.target.value)} />
                </label>
                <label className="text-xs text-slate-500">
                  部活の帰宅時間
                  <input type="time" className={clsx(fieldCls, 'mt-1')} value={clubReturnTime} onChange={(e) => setClubReturnTime(e.target.value)} />
                </label>
              </div>

              <div>
                <p className="mb-2 text-xs text-slate-500">苦手科目</p>
                <div className="flex flex-wrap gap-2">
                  {STUDY_SUBJECTS.map((s) => (
                    <Chip key={s} selected={weak.includes(s)} onClick={() => toggleWeak(s)}>{SUBJECTS[s].label}</Chip>
                  ))}
                </div>
              </div>

              <div>
                <Button onClick={generate} disabled={busy !== null}>
                  {busy === 'plan' ? <Loader2 size={16} className="animate-spin" /> : <Wand2 size={16} />}
                  AIで2週間分を作成
                </Button>
              </div>

              <div className="border-t border-slate-100 pt-4">
                <p className="mb-2 text-xs text-slate-500">今日の微調整</p>
                <div className="flex flex-wrap gap-2">
                  {ADJUSTMENTS.map((a) => (
                    <Button
                      key={a}
                      variant="outlined"
                      onClick={() => adjust(a)}
                      disabled={busy !== null || todayBlocks.length === 0}
                    >
                      {busy === a && <Loader2 size={14} className="animate-spin" />}
                      {a}
                    </Button>
                  ))}
                </div>
              </div>

              <AnimatePresence>
                {error && (
                  <motion.p
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="rounded-2xl bg-slate-100 p-3 text-sm text-slate-900"
                  >
                    {error}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}
