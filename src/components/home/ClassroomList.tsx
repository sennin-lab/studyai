import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { listContainer, listItem } from '../../lib/motion';
import type { Classroom } from '../../types';
import { Badge, EmptyState } from '../ui';

/** 所属クラスの一覧（リスト形式） */
export function ClassroomList({
  classrooms,
  loading,
  userId,
}: {
  classrooms: Classroom[];
  loading: boolean;
  userId?: string;
}) {
  if (loading) {
    return (
      <div className="grid gap-3 md:grid-cols-2">
        {[0, 1].map((i) => (
          <div key={i} className="h-20 animate-pulse rounded-2xl bg-slate-200/70" />
        ))}
      </div>
    );
  }

  if (classrooms.length === 0) {
    return (
      <EmptyState>
        まだクラスがありません。右下のボタンから、先生に教えてもらった招待コードで参加するか、新しく作成できます。
      </EmptyState>
    );
  }

  return (
    <motion.ul variants={listContainer} initial="hidden" animate="show" className="grid gap-3 md:grid-cols-2">
      {classrooms.map((c) => {
        const owner = c.owner_id === userId;
        return (
          <motion.li key={c.id} variants={listItem}>
            <Link
              to={`/classrooms/${c.id}`}
              className="group flex items-center gap-4 rounded-2xl bg-white p-4 shadow-elev1 transition-shadow hover:shadow-elev2"
            >
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-blue-100 text-lg font-medium text-blue-900">
                {c.name.slice(0, 1)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium text-slate-900">{c.name}</span>
                <span className="block truncate text-xs text-slate-600">{c.description || '説明はありません'}</span>
              </span>
              <Badge tone={owner ? 'blue' : 'slate'}>{owner ? '担当' : 'メンバー'}</Badge>
              <ChevronRight size={20} className="text-slate-400 transition-transform group-hover:translate-x-1" />
            </Link>
          </motion.li>
        );
      })}
    </motion.ul>
  );
}
