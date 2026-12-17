import { motion } from 'framer-motion';
import { Layers, Plus, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { listContainer, listItem } from '../../lib/motion';
import { toCards } from '../../lib/sheet';
import { fmtDate } from '../../lib/utils';
import type { Doc } from '../../types';
import { Button, EmptyState, IconButton } from '../ui';

/** ワークスペースのシート一覧 */
export function DocList({
  classroomId,
  docs,
  onCreate,
  onDelete,
}: {
  classroomId: string;
  docs: Doc[];
  onCreate: () => void;
  onDelete: (d: Doc) => void;
}) {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">{docs.length} 件のシート</p>
        <Button onClick={onCreate}>
          <Plus size={16} /> シートを作成
        </Button>
      </div>

      {docs.length === 0 ? (
        <EmptyState>まだシートがありません。カードを並べて、資料や提出物をまとめましょう。</EmptyState>
      ) : (
        <motion.ul variants={listContainer} initial="hidden" animate="show" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {docs.map((d) => (
            <motion.li key={d.id} variants={listItem} className="group relative">
              <Link
                to={`/classrooms/${classroomId}/docs/${d.id}`}
                className="flex h-full flex-col gap-4 rounded-2xl bg-white p-5 shadow-elev1 transition-shadow hover:shadow-elev2"
              >
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-100 text-blue-900">
                  <Layers size={18} />
                </span>
                <span className="min-w-0 pr-8">
                  <span className="block truncate font-medium text-slate-900">{d.title}</span>
                  <span className="text-xs text-slate-600">
                    カード {toCards(d).length} 枚 ・ {fmtDate(d.updated_at.slice(0, 10))}
                    {d.kind !== 'sheet' && ' ・ 旧形式'}
                  </span>
                </span>
              </Link>
              <div className="absolute right-2 top-2">
                <IconButton label="削除" onClick={() => onDelete(d)}>
                  <Trash2 size={16} />
                </IconButton>
              </div>
            </motion.li>
          ))}
        </motion.ul>
      )}
    </div>
  );
}
