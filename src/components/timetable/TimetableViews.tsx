import { AnimatePresence, motion } from 'framer-motion';
import clsx from 'clsx';
import { Check, MessageSquare, Play, Plus, Trash2 } from 'lucide-react';
import { Fragment, useState } from 'react';
import { STUDY_SUBJECTS, SUBJECTS } from '../../constants';
import { useStudy } from '../../contexts/StudyContext';
import { EASE_STANDARD, listContainer, listItem } from '../../lib/motion';
import { fmtDate, fmtTime, minutesBetween } from '../../lib/utils';
import type { DraftBlock, SubjectKey, TimetableBlock } from '../../types';
import { BandCard, Button, Card, EmptyState, IconButton, ProgressBar, Stat, fieldCls } from '../ui';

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

/** 教科の色（休憩は灰色のカード） */
const bandColor = (s: SubjectKey) => SUBJECTS[s].color;

type TodayProps = {
  blocks: TimetableBlock[];
  onToggle: (b: TimetableBlock) => void;
  onDelete: (id: string) => void;
  onStartTimer: (b: TimetableBlock) => void;
  onAskTutor: (b: TimetableBlock) => void;
  onAdd: (draft: Omit<DraftBlock, 'plan_date'>) => void;
};

/** 今日のタイムライン（教科ごとのカード） */
export function TodayTimeline({ blocks, onToggle, onDelete, onStartTimer, onAskTutor, onAdd }: TodayProps) {
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ subject: 'math' as SubjectKey, title: '', start: '16:00', end: '16:45' });
  const sorted = [...blocks].sort((a, b) => a.start_time.localeCompare(b.start_time));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">今日のコマ</h2>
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

      <motion.ol variants={listContainer} initial="hidden" animate="show" className="grid gap-4 sm:grid-cols-2">
        <AnimatePresence initial={false}>
          {sorted.map((b) => (
            <motion.li
              key={b.id}
              layout
              variants={listItem}
              exit={{ opacity: 0, x: 40, transition: { duration: 0.2 } }}
            >
              <BandCard
                band={bandColor(b.subject)}
                muted={b.is_break}
                bandLabel={SUBJECTS[b.subject].label}
                bandRight={`${fmtTime(b.start_time)}–${fmtTime(b.end_time)}`}
                className={clsx(b.is_break && 'border-dashed bg-slate-50', b.done && 'opacity-60')}
              >
                <div className="flex items-start gap-3">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.8 }}
                    aria-label="完了チェック"
                    onClick={() => onToggle(b)}
                    className={clsx(
                      'mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 transition-colors',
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
                  <div className="min-w-0 flex-1">
                    <p className={clsx('font-medium', b.done && 'text-slate-400 line-through')}>
                      {b.title || SUBJECTS[b.subject].label}
                    </p>
                    {b.unit && <p className="mt-1 truncate text-xs text-slate-500">{b.unit}</p>}
                  </div>
                  <IconButton label="削除" onClick={() => onDelete(b.id)}><Trash2 size={16} /></IconButton>
                </div>

                {!b.is_break && (
                  <div className="mt-4 flex gap-2">
                    <Button variant="tonal" className="h-8 flex-1 px-3 text-xs" onClick={() => onStartTimer(b)}>
                      <Play size={14} /> タイマー
                    </Button>
                    <Button variant="outlined" className="h-8 flex-1 px-3 text-xs" onClick={() => onAskTutor(b)}>
                      <MessageSquare size={14} /> 先生に質問
                    </Button>
                  </div>
                )}
              </BandCard>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ol>
    </div>
  );
}

/**
 * 2週間の時間割表（行＝コマ、列＝日付・時間・教科・内容・完了）。
 * 今日の行は薄い青で強調する。
 */
export function WeekTable({ blocks, dates, today }: { blocks: TimetableBlock[]; dates: string[]; today: string }) {
  return (
    <div className="overflow-x-auto rounded-3xl border border-slate-200 bg-white shadow-elev1">
      <table className="w-full min-w-[640px] border-collapse text-sm">
        <thead>
          <tr className="sticky top-0 bg-slate-50 text-left text-xs text-slate-500">
            <th className="whitespace-nowrap border-b border-slate-200 px-4 py-3 font-medium">日付</th>
            <th className="whitespace-nowrap border-b border-slate-200 px-4 py-3 font-medium">時間</th>
            <th className="whitespace-nowrap border-b border-slate-200 px-4 py-3 font-medium">教科</th>
            <th className="border-b border-slate-200 px-4 py-3 font-medium">内容</th>
            <th className="whitespace-nowrap border-b border-slate-200 px-4 py-3 text-center font-medium">完了</th>
          </tr>
        </thead>
        <tbody>
          {dates.map((date) => {
            const items = blocks
              .filter((b) => b.plan_date === date)
              .sort((a, b) => a.start_time.localeCompare(b.start_time));
            const isToday = date === today;
            const rowTone = isToday ? 'bg-blue-50/60' : '';

            if (items.length === 0) {
              return (
                <tr key={date} className={clsx('border-b border-slate-100', rowTone)}>
                  <td className="whitespace-nowrap px-4 py-3 font-medium">
                    {fmtDate(date)}
                    {isToday && <span className="ml-2 rounded-full bg-blue-600 px-2 py-0.5 text-[10px] text-white">今日</span>}
                  </td>
                  <td colSpan={4} className="px-4 py-3 text-slate-400">コマなし</td>
                </tr>
              );
            }

            return (
              <Fragment key={date}>
                {items.map((b, i) => (
                  <tr
                    key={b.id}
                    className={clsx(
                      'transition-colors hover:bg-slate-50',
                      i === items.length - 1 ? 'border-b-2 border-slate-200' : 'border-b border-slate-100',
                      rowTone,
                      b.done && 'text-slate-400',
                    )}
                  >
                    {i === 0 && (
                      <td rowSpan={items.length} className="whitespace-nowrap border-r border-slate-100 px-4 py-3 align-top font-medium">
                        {fmtDate(date)}
                        {isToday && <span className="ml-2 rounded-full bg-blue-600 px-2 py-0.5 text-[10px] text-white">今日</span>}
                      </td>
                    )}
                    <td className="whitespace-nowrap px-4 py-3 tabular-nums text-slate-600">
                      {fmtTime(b.start_time)}–{fmtTime(b.end_time)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span className="inline-flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: bandColor(b.subject) }} />
                        {SUBJECTS[b.subject].label}
                      </span>
                    </td>
                    <td className={clsx('px-4 py-3', b.done && 'line-through')}>
                      {b.title || SUBJECTS[b.subject].label}
                      {b.unit && <span className="ml-2 text-xs text-slate-500">{b.unit}</span>}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {b.done ? <Check size={16} className="mx-auto text-blue-600" /> : <span className="text-slate-300">—</span>}
                    </td>
                  </tr>
                ))}
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
