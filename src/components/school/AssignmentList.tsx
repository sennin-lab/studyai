import { AnimatePresence, motion } from 'framer-motion';
import clsx from 'clsx';
import { ChevronDown, Paperclip, Send } from 'lucide-react';
import { useState } from 'react';
import { SUBJECTS } from '../../constants';
import { useAssignments } from '../../hooks/useSchool';
import { EASE_STANDARD, listContainer, listItem } from '../../lib/motion';
import { daysUntil, errMsg, fmtDate } from '../../lib/utils';
import { Badge, Button, Card, Chip, EmptyState, fieldCls } from '../ui';

const FILTERS = [
  { id: 'all', label: 'すべて' },
  { id: 'todo', label: '未提出' },
  { id: 'done', label: '提出済み' },
] as const;

/** 課題一覧と提出（AI添削なし） */
export function AssignmentList() {
  const { assignments, submissions, submit } = useAssignments();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]['id']>('all');
  const [openId, setOpenId] = useState<string | null>(null);
  const [text, setText] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const visible = assignments.filter((a) => {
    if (filter === 'done') return !!submissions[a.id];
    if (filter === 'todo') return !submissions[a.id];
    return true;
  });

  const toggle = (id: string) => {
    if (openId === id) {
      setOpenId(null);
      return;
    }
    setOpenId(id);
    setText(submissions[id]?.answer_text ?? '');
    setFile(null);
    setError(null);
  };

  const send = async (id: string) => {
    setBusy(true);
    setError(null);
    try {
      await submit(id, text, file);
      setOpenId(null);
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <Chip key={f.id} selected={filter === f.id} onClick={() => setFilter(f.id)}>{f.label}</Chip>
        ))}
      </div>

      {visible.length === 0 && <EmptyState>該当する課題はありません。</EmptyState>}

      <motion.ul variants={listContainer} initial="hidden" animate="show" className="space-y-3">
        {visible.map((a) => {
          const sub = submissions[a.id];
          const left = daysUntil(a.due_date);
          const isOpen = openId === a.id;
          return (
            <motion.li key={a.id} variants={listItem} layout className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-elev1">
              <button
                type="button"
                onClick={() => toggle(a.id)}
                className="flex w-full items-center gap-4 p-5 text-left transition-colors hover:bg-slate-50"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="slate">{SUBJECTS[a.subject].label}</Badge>
                    <Badge tone={sub ? 'blue' : 'slate'}>{sub ? '提出済み' : '未提出'}</Badge>
                  </div>
                  <p className="mt-2 truncate font-medium">{a.title}</p>
                  <p className={clsx('mt-1 text-xs', left < 0 ? 'text-slate-900' : 'text-slate-500')}>
                    締切 {fmtDate(a.due_date)}
                    {!sub && left >= 0 && `（あと${left}日）`}
                    {!sub && left < 0 && '（期限切れ）'}
                  </p>
                </div>
                <motion.span animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.3, ease: EASE_STANDARD }}>
                  <ChevronDown size={18} className="text-slate-400" />
                </motion.span>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: EASE_STANDARD }}
                    className="overflow-hidden"
                  >
                    <div className="space-y-4 border-t border-slate-100 p-5">
                      <p className="text-sm leading-relaxed text-slate-600">{a.description}</p>
                      <textarea
                        className={clsx(fieldCls, 'h-28 resize-none py-2')}
                        placeholder="解答を入力"
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                      />
                      <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
                        <Paperclip size={16} />
                        <span className="truncate">{file ? file.name : sub?.file_path ? '添付済みのファイルがあります（差し替え可）' : 'ファイルを添付（任意）'}</span>
                        <input type="file" className="sr-only" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
                      </label>
                      {error && <p className="rounded-2xl bg-slate-100 p-3 text-sm">{error}</p>}
                      <Button
                        disabled={busy || (!text.trim() && !file && !sub?.file_path)}
                        onClick={() => void send(a.id)}
                      >
                        <Send size={16} /> {sub ? '提出内容を更新' : '提出する'}
                      </Button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.li>
          );
        })}
      </motion.ul>
    </div>
  );
}
