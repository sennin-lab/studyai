import clsx from 'clsx';
import { ChevronLeft, ChevronRight, Image as ImageIcon, Link2, ListChecks, Type, type LucideIcon } from 'lucide-react';
import { CARD_COLORS, CARD_TYPE_LABEL, progressOf } from '../../lib/sheet';
import type { CardType, SheetCard } from '../../types';
import { IconButton } from '../ui';

const ICONS: Record<CardType, LucideIcon> = {
  text: Type,
  image: ImageIcon,
  link: Link2,
  checklist: ListChecks,
};

/** シート上の1枚のカード。押すと編集、ドラッグで並べ替え、スマホは前後ボタンで移動 */
export function CardTile({
  card,
  index,
  total,
  onOpen,
  onMove,
  onDragStart,
  onDragEnd,
}: {
  card: SheetCard;
  index: number;
  total: number;
  onOpen: () => void;
  onMove: (delta: number) => void;
  onDragStart: () => void;
  onDragEnd: () => void;
}) {
  const Icon = ICONS[card.type];
  const isWhite = card.color === 'white';

  return (
    <div
      draggable
      onDragStart={(e) => {
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', card.id);
        onDragStart();
      }}
      onDragEnd={onDragEnd}
      className="group flex h-full cursor-grab flex-col overflow-hidden rounded-2xl bg-white shadow-elev1 transition-shadow hover:shadow-elev2 active:cursor-grabbing"
    >
      <button type="button" onClick={onOpen} className="flex flex-1 flex-col text-left">
        <span
          className={clsx('flex items-center gap-2 px-4 py-2 text-xs font-medium', isWhite ? 'bg-slate-100 text-slate-800' : 'text-white')}
          style={isWhite ? undefined : { backgroundColor: CARD_COLORS[card.color].band }}
        >
          <Icon size={14} /> {CARD_TYPE_LABEL[card.type]}
        </span>
        <span className="flex flex-1 flex-col gap-3 p-4">
          <span className="line-clamp-2 font-medium text-slate-900">{card.title || '無題'}</span>
          <Preview card={card} />
        </span>
      </button>

      <div className="flex items-center justify-between border-t border-slate-100 px-2">
        <span className="pl-2 text-xs text-slate-500">{index + 1} / {total}</span>
        <div className="flex">
          <IconButton label="前へ" disabled={index === 0} onClick={() => onMove(-1)} className="disabled:opacity-30">
            <ChevronLeft size={16} />
          </IconButton>
          <IconButton label="次へ" disabled={index === total - 1} onClick={() => onMove(1)} className="disabled:opacity-30">
            <ChevronRight size={16} />
          </IconButton>
        </div>
      </div>
    </div>
  );
}

function Preview({ card }: { card: SheetCard }) {
  if (card.type === 'image') {
    return card.image ? (
      <img src={card.image} alt={card.title} className="h-32 w-full rounded-xl object-cover" />
    ) : (
      <span className="grid h-32 place-items-center rounded-xl bg-slate-100 text-xs text-slate-500">画像が未設定です</span>
    );
  }
  if (card.type === 'link') {
    return (
      <span className="space-y-1">
        <span className="block truncate text-sm text-blue-700">{card.url || 'URLが未設定です'}</span>
        {card.body && <span className="line-clamp-2 block text-xs text-slate-600">{card.body}</span>}
      </span>
    );
  }
  if (card.type === 'checklist') {
    const p = progressOf(card.items);
    return (
      <span className="space-y-2">
        <span className="block text-xs text-slate-600">{p.done} / {p.total} 完了</span>
        <span className="block h-1.5 overflow-hidden rounded-full bg-slate-200">
          <span className="block h-full rounded-full bg-blue-600" style={{ width: `${p.total ? (p.done / p.total) * 100 : 0}%` }} />
        </span>
        {card.items.slice(0, 3).map((i) => (
          <span key={i.id} className={clsx('block truncate text-sm', i.done ? 'text-slate-400 line-through' : 'text-slate-700')}>
            ・{i.label || '（項目）'}
          </span>
        ))}
      </span>
    );
  }
  return (
    <span className="line-clamp-4 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
      {card.body || '（本文なし）'}
    </span>
  );
}
