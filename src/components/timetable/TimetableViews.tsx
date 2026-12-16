import { AnimatePresence, motion } from 'framer-motion';
import clsx from 'clsx';
import { Check, Play, Plus, Trash2, MessageSquare } from 'lucide-react';
import { useState } from 'react';
import { STUDY_SUBJECTS, SUBJECTS } from '../../constants';
import { useStudy } from '../../contexts/StudyContext';
import { listContainer, listItem, EASE_STANDARD } from '../../lib/motion';
import { fmtDate, fmtTime, minutesBetween } from '../../lib/utils';
import type { DraftBlock, SubjectKey, TimetableBlock } from '../../types';
import { Button, Card, EmptyState, IconButton, ProgressBar, Stat, fieldCls } from '../ui';

/** 上部の進捗サマリー */
export function ProgressSummary({ blocks }: { blocks: TimetableBlock[] }) {
  const { stats } = useStudy();
  const study = blocks.filter((b) => !b.is_break);
  const done = study.filter((b) => b.done).length;
  const rate = study.length ? Math.round((done / study.length) * 100) : 0;
  const remaining = study
    .filter((b) => !b.done)
    .reduce((s, b) => s + minutesBetween(b.start_time, b.end_time), 0);

  return (
    <Card className="grid grid-cols-2 gap-6 md:grid-cols-5">
      <div className="col-span-2">
        <p className="text-sm text-slate-500">今日の達成率</p>
        <p className="mt-1 text-4xl font-semibold tabular-nums">{rate}%</p>
        <ProgressBar value={rate} className="mt-3" />
      </div>
      <Stat label="完了コマ" value={`${done} / ${study.length}`} />
      <Stat label="残り学習時間" value={`${remaining}分`} />
      <Stat label="連続学習" value={`${stats.streak}日`} />
    </Card>
  );
}

type TodayProps = {
  blocks: TimetableBlock[];
  onToggle: (b: TimetableBlock) => void;
  onDelete: (id: string) => void;
  onStartTimer: (b: TimetableBlock) => void;
  onAskTutor: (b: TimetableBlock) => void;
  onAdd: (draft: Omit<DraftBlock, 'plan_date'>) => void;
};

/** 今日のタイムライン */
export function TodayTimeline({ blocks, onToggle, onDelete, onStartTimer, onAskTutor, onAdd }: TodayProps) {
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ subject: 'math' as SubjectKey, title: '', start: '16:00', end: '16:45' });
  const sorted = [...blocks].sort((a, b) => a.start_time.localeCompare(b.start_time));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">今日のタイムライン</h2>
        <Button variant="tonal" onClick={() => setAdding((v) => !v)}>
          <motion.span animate={{ rotate: adding ? 45 : 0 }} className="inline-flex">
            <Plus size={16} />
          </motion.span>
          コマを追加
        </Button>
      </div>

      <AnimatePresence>
        {adding && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: EASE_STANDARD }}
            className="overflow-hidden"
            onSubmit={(e) => {
              e.preventDefault();
              onAdd({
                subject: form.subject,
                title: form.title || SUBJECTS[form.subject].label,
                start_time: form.start,
                end_time: form.end,
                unit: null,
                is_break: form.subject === 'break',
              });
              setForm((f) => ({ ...f, title: '' }));
            }}
          >
            <div className="grid grid-cols-2 gap-3 rounded-3xl border border-slate-200 bg-white p-4 md:grid-cols-5">
              <select
                className={fieldCls}
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value as SubjectKey })}
              >
                {[...STUDY_SUBJECTS, 'break' as SubjectKey].map((s) => (
                  <option key={s} value={s}>{SUBJECTS[s].label}</option>
                ))}
              </select>
              <input
                className={fieldCls}
                placeholder="内容（例：p.20〜25）"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
              <input className={fieldCls} type="time" value={form.start}
                onChange={(e) => setForm({ ...form, start: e.target.value })} />
              <input className={fieldCls} type="time" value={form.end}
                onChange={(e) => setForm({ ...form, end: e.target.value })} />
              <Button type="submit">追加</Button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {sorted.length === 0 && (
        <EmptyState>
          今日のコマはまだありません。上のAIジェネレーターで作成するか、手動で追加してください。
        </EmptyState>
      )}

      <motion.ol variants={listContainer} initial="hidden" animate="show" className="space-y-3">
        <AnimatePresence initial={false}>
          {sorted.map((b) => (
            <motion.li
              key={b.id}
              layout
              variants={listItem}
              exit={{ opacity: 0, x: 40, transition: { duration: 0.2 } }}
              className={clsx(
                'flex items-center gap-4 rounded-3xl border p-4 shadow-elev1 transition-shadow hover:shadow-elev2',
                b.is_break ? 'border-dashed border-slate-200 bg-slate-50' : 'border-slate-200 bg-white',
              )}
            >
              <motion.button
                type="button"
                whileTap={{ scale: 0.8 }}
                aria-label="完了チェック"
                onClick={() => onToggle(b)}
                className={clsx(
                  'grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 transition-colors',
                  b.done ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-300 bg-white',
                )}
              >
                <AnimatePresence>
                  {b.done && (
                    <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
                      <Check size={14} />
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>

              <div className="w-24 shrink-0 text-sm tabular-nums text-slate-500">
                {fmtTime(b.start_time)}–{fmtTime(b.end_time)}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: SUBJECTS[b.subject].color }} />
                  <span className={clsx('truncate font-medium', b.done && 'text-slate-400 line-through')}>
                    {b.title || SUBJECTS[b.subject].label}
                  </span>
                </div>
                <p className="truncate pl-4 text-xs text-slate-500">
                  {SUBJECTS[b.subject].label}{b.unit ? ` ・ ${b.unit}` : ''}
                </p>
              </div>

              {!b.is_break && (
                <div className="flex shrink-0 items-center">
                  <IconButton label="タイマー開始" onClick={() => onStartTimer(b)}><Play size={16} /></IconButton>
                  <IconButton label="AI先生に質問" onClick={() => onAskTutor(b)}><MessageSquare size={16} /></IconButton>
                </div>
              )}
              <IconButton label="削除" onClick={() => onDelete(b.id)}><Trash2 size={16} /></IconButton>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ol>
    </div>
  );
}

/** 2週間の週間スケジュール表 */
export function WeekGrid({ blocks, dates }: { blocks: TimetableBlock[]; dates: string[] }) {
  return (
    <div className="-mx-5 overflow-x-auto px-5 pb-2 md:-mx-8 md:px-8">
      <motion.div variants={listContainer} initial="hidden" animate="show" className="flex gap-3" style={{ minWidth: 'max-content' }}>
        {dates.map((date) => {
          const items = blocks
            .filter((b) => b.plan_date === date)
            .sort((a, b) => a.start_time.localeCompare(b.start_time));
          return (
            <motion.div key={date} variants={listItem} className="w-44 shrink-0 space-y-2">
              <div className="rounded-2xl border border-slate-200 bg-white px-3 py-2 text-center text-sm font-medium shadow-elev1">
                {fmtDate(date)}
              </div>
              {items.map((b) => (
                <motion.div
                  key={b.id}
                  layout
                  whileHover={{ y: -3 }}
                  className={clsx(
                    'rounded-2xl border border-slate-200 border-l-4 bg-white p-3 text-xs shadow-elev1',
                    b.done && 'opacity-50',
                  )}
                  style={{ borderLeftColor: SUBJECTS[b.subject].color }}
                >
                  <p className="tabular-nums text-slate-500">{fmtTime(b.start_time)}–{fmtTime(b.end_time)}</p>
                  <p className="mt-1 truncate font-medium">{b.title || SUBJECTS[b.subject].label}</p>
                </motion.div>
              ))}
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}
