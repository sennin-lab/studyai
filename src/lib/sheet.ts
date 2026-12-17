import type {
  CardColor, CardType, Doc, MemoContent, SheetCard, SheetContent, SlideContent,
} from '../types';
import { newId } from './utils';

export const CARD_TYPE_LABEL: Record<CardType, string> = {
  text: 'テキスト',
  image: '画像',
  link: 'リンク',
  checklist: 'チェックリスト',
};

/** カードの色（上部の帯の色として使う） */
export const CARD_COLORS: Record<CardColor, { label: string; band: string }> = {
  white: { label: '白', band: '#E2E8F0' },
  blue: { label: '青', band: '#2563EB' },
  sky: { label: '水色', band: '#60A5FA' },
  slate: { label: '墨', band: '#334155' },
  navy: { label: '紺', band: '#1E3A8A' },
};

export function newCard(type: CardType): SheetCard {
  return {
    id: newId(),
    type,
    title: CARD_TYPE_LABEL[type],
    color: 'white',
    body: '',
    url: '',
    image: '',
    items: type === 'checklist' ? [{ id: newId(), label: '', done: false }] : [],
  };
}

/** 保存データを SheetCard の配列にする（旧「メモ」「スライド」もカードとして開ける） */
export function toCards(doc: Doc): SheetCard[] {
  if (doc.kind === 'memo') {
    const text = (doc.content as MemoContent).text ?? '';
    return [{ ...newCard('text'), id: `legacy-${doc.id}`, title: '本文', body: text }];
  }
  if (doc.kind === 'slide') {
    const slides = (doc.content as SlideContent).slides ?? [];
    return slides.map((s) => ({ ...newCard('text'), id: s.id, title: s.title, body: s.body }));
  }
  const cards = (doc.content as SheetContent).cards ?? [];
  return cards.map((c) => ({ ...newCard(c.type), ...c, items: c.items ?? [] }));
}

export const progressOf = (items: { done: boolean }[]) => ({
  done: items.filter((i) => i.done).length,
  total: items.length,
});
