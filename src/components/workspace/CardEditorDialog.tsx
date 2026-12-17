import clsx from 'clsx';
import { Image as ImageIcon, Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { compressImage } from '../../lib/image';
import { CARD_COLORS, CARD_TYPE_LABEL } from '../../lib/sheet';
import { newId } from '../../lib/utils';
import type { CardColor, ChecklistItem, SheetCard } from '../../types';
import { Button, Dialog, IconButton, TextField, fieldCls } from '../ui';

type Props = {
  card: SheetCard | null;
  onClose: () => void;
  onChange: (patch: Partial<SheetCard>) => void;
  onDelete: () => void;
};

/** カードの編集（種類ごとに入力欄が変わる） */
export function CardEditorDialog({ card, onClose, onChange, onDelete }: Props) {
  return (
    <Dialog
      open={card !== null}
      onClose={onClose}
      title={card ? `${CARD_TYPE_LABEL[card.type]}カードを編集` : ''}
      wide
      actions={
        <>
          <Button variant="text" className="mr-auto text-red-700" onClick={onDelete}>
            <Trash2 size={16} /> 削除
          </Button>
          <Button onClick={onClose}>完了</Button>
        </>
      }
    >
      {card && (
        <div className="space-y-5">
          <TextField label="タイトル" value={card.title} onChange={(v) => onChange({ title: v })} />

          <div className="space-y-2">
            <p className="text-xs text-slate-600">色</p>
            <div className="flex gap-3">
              {(Object.keys(CARD_COLORS) as CardColor[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-label={CARD_COLORS[c].label}
                  aria-pressed={card.color === c}
                  onClick={() => onChange({ color: c })}
                  className={clsx(
                    'h-8 w-8 rounded-full border-2 transition-transform hover:scale-110',
                    card.color === c ? 'border-slate-900' : 'border-white shadow-elev1',
                  )}
                  style={{ backgroundColor: CARD_COLORS[c].band }}
                />
              ))}
            </div>
          </div>

          {card.type === 'text' && (
            <TextField label="本文" value={card.body} onChange={(v) => onChange({ body: v })} multiline rows={8} />
          )}

          {card.type === 'image' && <ImageField image={card.image} caption={card.body} onChange={onChange} />}

          {card.type === 'link' && (
            <>
              <TextField label="URL（https://…）" type="url" value={card.url} onChange={(v) => onChange({ url: v })} />
              <TextField label="メモ（任意）" value={card.body} onChange={(v) => onChange({ body: v })} multiline rows={3} />
            </>
          )}

          {card.type === 'checklist' && (
            <ChecklistField items={card.items} onChange={(items) => onChange({ items })} />
          )}
        </div>
      )}
    </Dialog>
  );
}

function ImageField({
  image,
  caption,
  onChange,
}: {
  image: string;
  caption: string;
  onChange: (patch: Partial<SheetCard>) => void;
}) {
  const [error, setError] = useState<string | null>(null);

  const pick = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    if (!file.type.startsWith('image/')) {
      setError('画像ファイルを選んでください');
      return;
    }
    try {
      onChange({ image: await compressImage(file) });
    } catch (e) {
      setError(e instanceof Error ? e.message : '画像を読み込めませんでした');
    }
  };

  return (
    <div className="space-y-3">
      {image ? (
        <img src={image} alt="" className="max-h-72 w-full rounded-xl bg-slate-100 object-contain" />
      ) : (
        <div className="grid h-40 place-items-center rounded-xl border border-dashed border-slate-400 text-sm text-slate-600">
          画像が未設定です
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-blue-100 px-6 text-sm font-medium text-blue-900 hover:bg-blue-200">
          <ImageIcon size={16} />
          {image ? '画像を差し替え' : '画像を選ぶ'}
          <input type="file" accept="image/*" className="sr-only" onChange={(e) => void pick(e.target.files?.[0])} />
        </label>
        {image && (
          <Button variant="text" onClick={() => onChange({ image: '' })}>
            画像を外す
          </Button>
        )}
      </div>
      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <TextField label="キャプション（任意）" value={caption} onChange={(v) => onChange({ body: v })} />
    </div>
  );
}

function ChecklistField({
  items,
  onChange,
}: {
  items: ChecklistItem[];
  onChange: (items: ChecklistItem[]) => void;
}) {
  const update = (id: string, patch: Partial<ChecklistItem>) =>
    onChange(items.map((i) => (i.id === id ? { ...i, ...patch } : i)));

  const addAfter = (index: number) => {
    const next = [...items];
    next.splice(index + 1, 0, { id: newId(), label: '', done: false });
    onChange(next);
  };

  return (
    <div className="space-y-2">
      {items.map((item, i) => (
        <div key={item.id} className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={item.done}
            onChange={(e) => update(item.id, { done: e.target.checked })}
            className="h-5 w-5 shrink-0 accent-blue-600"
            aria-label="完了"
          />
          <input
            value={item.label}
            placeholder="項目（Enterで次の項目）"
            onChange={(e) => update(item.id, { label: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                e.preventDefault();
                addAfter(i);
              }
            }}
            className={clsx(fieldCls, 'flex-1')}
          />
          <IconButton label="項目を削除" onClick={() => onChange(items.filter((x) => x.id !== item.id))}>
            <X size={16} />
          </IconButton>
        </div>
      ))}
      <Button variant="tonal" className="h-9 px-4 text-xs" onClick={() => onChange([...items, { id: newId(), label: '', done: false }])}>
        <Plus size={14} /> 項目を追加
      </Button>
    </div>
  );
}
