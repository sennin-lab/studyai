import { AnimatePresence, motion } from 'framer-motion';
import clsx from 'clsx';
import { Check } from 'lucide-react';
import { useState } from 'react';
import { CATEGORY_META } from '../../constants';
import { useAnnouncements } from '../../hooks/useSchool';
import { listContainer, listItem } from '../../lib/motion';
import { fmtDate } from '../../lib/utils';
import type { AnnouncementCategory } from '../../types';
import { Badge, Button, Chip, EmptyState } from '../ui';

type Filter = 'all' | 'unread' | AnnouncementCategory;

/** 先生からのお知らせ（カテゴリフィルタ・未読バッジ・既読ボタン） */
export function AnnouncementBoard() {
  const { items, markRead, unreadCount } = useAnnouncements();
  const [filter, setFilter] = useState<Filter>('all');

  const visible = items.filter((i) => {
    if (filter === 'all') return true;
    if (filter === 'unread') return !i.read;
    return i.category === filter;
  });

  const filters: { id: Filter; label: string }[] = [
    { id: 'all', label: 'すべて' },
    { id: 'unread', label: `未読 ${unreadCount}` },
    ...(Object.keys(CATEGORY_META) as AnnouncementCategory[]).map((c) => ({ id: c, label: CATEGORY_META[c] })),
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {filters.map((f) => (
          <Chip key={f.id} selected={filter === f.id} onClick={() => setFilter(f.id)}>{f.label}</Chip>
        ))}
      </div>

      {visible.length === 0 && <EmptyState>お知らせはありません。</EmptyState>}

      <motion.ul variants={listContainer} initial="hidden" animate="show" className="space-y-3">
        <AnimatePresence initial={false}>
          {visible.map((a) => (
            <motion.li
              key={a.id}
              layout
              variants={listItem}
              exit={{ opacity: 0, x: -20, transition: { duration: 0.2 } }}
              className={clsx(
                'relative flex flex-col gap-3 rounded-3xl border bg-white p-5 shadow-elev1 transition-shadow hover:shadow-elev2 md:flex-row md:items-start',
                a.read ? 'border-slate-200' : 'border-blue-200',
              )}
            >
              {!a.read && (
                <span className="absolute left-0 top-6 h-8 w-1 rounded-r-full bg-blue-600" aria-label="未読" />
              )}
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={a.category === 'important' || a.category === 'test' ? 'blue' : 'slate'}>
                    {CATEGORY_META[a.category]}
                  </Badge>
                  {!a.read && <Badge>NEW</Badge>}
                  <span className="text-xs text-slate-400">{fmtDate(a.created_at.slice(0, 10))}</span>
                </div>
                <p className={clsx('font-medium', a.read ? 'text-slate-700' : 'text-slate-900')}>{a.title}</p>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-600">{a.body}</p>
              </div>
              <Button
                variant={a.read ? 'ghost' : 'tonal'}
                disabled={a.read}
                onClick={() => void markRead(a.id)}
                className="shrink-0 self-start"
              >
                {a.read ? <><Check size={14} /> 確認済み</> : '確認しました（既読）'}
              </Button>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
    </div>
  );
}
