import { AnimatePresence, motion } from 'framer-motion';
import clsx from 'clsx';
import { Image as ImageIcon, Link2, ListChecks, Type, type LucideIcon } from 'lucide-react';
import { useState } from 'react';
import { useAutosave } from '../../hooks/useAutosave';
import type { SavePatch } from '../../hooks/useDocuments';
import { EASE_STANDARD } from '../../lib/motion';
import { CARD_TYPE_LABEL, newCard, toCards } from '../../lib/sheet';
import type { CardType, Doc, SheetCard } from '../../types';
import { EmptyState, SaveStatus } from '../ui';
import { useToast } from '../ui/Toast';
import { CardEditorDialog } from './CardEditorDialog';
import { CardTile } from './CardTile';

const ADD_TYPES: { type: CardType; icon: LucideIcon }[] = [
  { type: 'text', icon: Type },
  { type: 'image', icon: ImageIcon },
  { type: 'link', icon: Link2 },
  { type: 'checklist', icon: ListChecks },
];

/**
 * シート編集（ロイロノート風のカードボード）
 * - カードを追加・ドラッグで並べ替え・押して編集
 * - 削除は取り消せる（トースト内のボタン）
 * - 変更は自動保存
 */
export function SheetEditor({ doc, onSave }: { doc: Doc; onSave: (p: SavePatch) => Promise<void> }) {
  const toast = useToast();
  const [title, setTitle] = useState(doc.title);
  const [cards, setCards] = useState<SheetCard[]>(() => toCards(doc));
  const [editingId, setEditingId] = useState<string | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);

  const status = useAutosave({ title, cards }, (v) =>
    onSave({ title: v.title, kind: 'sheet', content: { cards: v.cards } }),
  );

  const editing = cards.find((c) => c.id === editingId) ?? null;

  const addCard = (type: CardType) => {
    const c = newCard(type);
    setCards((p) => [...p, c]);
    setEditingId(c.id);
  };

  const patchCard = (id: string, patch: Partial<SheetCard>) =>
    setCards((p) => p.map((c) => (c.id === id ? { ...c, ...patch } : c)));

  const moveCard = (from: number, to: number) =>
    setCards((p) => {
      if (from < 0 || from === to || to < 0 || to >= p.length) return p;
      const next = [...p];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });

  const removeCard = (id: string) => {
    const idx = cards.findIndex((c) => c.id === id);
    const removed = cards[idx];
    if (!removed) return;
    setCards((p) => p.filter((c) => c.id !== id));
    setEditingId(null);
    toast.show(`「${removed.title || '無題'}」を削除しました`, {
      label: '元に戻す',
      onClick: () =>
        setCards((p) => {
          const next = [...p];
          next.splice(Math.min(idx, next.length), 0, removed);
          return next;
        }),
    });
  };

  const dropOn = (targetIndex: number) => {
    if (!dragId) return;
    moveCard(cards.findIndex((c) => c.id === dragId), targetIndex);
    setDragId(null);
  };

  return (
    <div className="space-y-6 pb-32">
      <div className="flex flex-wrap items-center gap-4">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="シートのタイトル"
          aria-label="シートのタイトル"
          className="min-w-0 flex-1 bg-transparent text-2xl font-normal text-slate-900 outline-none"
        />
        <SaveStatus status={status} />
      </div>
      <p className="text-xs text-slate-600">
        カードは<span className="font-medium">ドラッグ</span>で並べ替え、<span className="font-medium">押す</span>と編集できます。スマホでは前へ・次へボタンを使ってください。
      </p>

      {cards.length === 0 ? (
        <EmptyState>まだカードがありません。下のボタンから、テキスト・画像・リンク・チェックリストを追加しましょう。</EmptyState>
      ) : (
        <motion.ul layout className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence initial={false}>
            {cards.map((c, i) => (
              <motion.li
                key={c.id}
                layout
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ duration: 0.25, ease: EASE_STANDARD }}
                className={clsx(dragId === c.id && 'opacity-40')}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  dropOn(i);
                }}
              >
                <CardTile
                  card={c}
                  index={i}
                  total={cards.length}
                  onOpen={() => setEditingId(c.id)}
                  onMove={(d) => moveCard(i, i + d)}
                  onDragStart={() => setDragId(c.id)}
                  onDragEnd={() => setDragId(null)}
                />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      )}

      {/* カード追加ツールバー（画面下部に固定） */}
      <div className="fixed bottom-24 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1 rounded-2xl bg-white p-2 shadow-elev3 md:bottom-8">
        {ADD_TYPES.map(({ type, icon: Icon }) => (
          <button
            key={type}
            type="button"
            onClick={() => addCard(type)}
            className="flex h-14 min-w-16 flex-col items-center justify-center gap-1 rounded-xl px-3 text-[11px] text-slate-700 transition-colors hover:bg-blue-50 hover:text-blue-900"
          >
            <Icon size={20} />
            <span>{CARD_TYPE_LABEL[type]}</span>
          </button>
        ))}
      </div>

      <CardEditorDialog
        card={editing}
        onClose={() => setEditingId(null)}
        onChange={(patch) => {
          if (editing) patchCard(editing.id, patch);
        }}
        onDelete={() => {
          if (editing) removeCard(editing.id);
        }}
      />
    </div>
  );
}
