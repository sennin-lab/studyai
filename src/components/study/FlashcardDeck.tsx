import { AnimatePresence, motion } from 'framer-motion';
import clsx from 'clsx';
import { Loader2, Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useFlashcards } from '../../hooks/useFlashcards';
import { EASE_STANDARD, listContainer, listItem } from '../../lib/motion';
import { errMsg } from '../../lib/utils';
import { generateFlashcards } from '../../services/aiService';
import { Button, Card, EmptyState, IconButton, ProgressBar, Stat, fieldCls } from '../ui';

/** 暗記カード：テーマからAI生成 / 手動追加 / 裏返し & 仕分け復習 */
export function FlashcardDeck() {
  const { cards, addCards, setStatus, removeCard } = useFlashcards();
  const [theme, setTheme] = useState('');
  const [front, setFront] = useState('');
  const [back, setBack] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const queue = cards.filter((c) => c.status !== 'learned');
  const learned = cards.length - queue.length;
  const current = queue.length ? queue[index % queue.length] : undefined;

  const generate = async () => {
    if (!theme.trim()) return;
    setBusy(true);
    setError(null);
    try {
      await addCards(await generateFlashcards(theme.trim()));
      setTheme('');
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setBusy(false);
    }
  };

  const answer = (status: 'learned' | 'review') => {
    if (!current) return;
    void setStatus(current.id, status);
    setFlipped(false);
    if (status === 'review') setIndex((i) => i + 1);
  };

  return (
    <div className="grid gap-6 md:grid-cols-[1fr_340px]">
      <div className="space-y-6">
        <Card className="space-y-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-500">復習状況</span>
            <span className="tabular-nums">{learned} / {cards.length} 覚えた</span>
          </div>
          <ProgressBar value={cards.length ? (learned / cards.length) * 100 : 0} />

          {current ? (
            <>
              <button
                type="button"
                onClick={() => setFlipped((f) => !f)}
                className="relative h-64 w-full [perspective:1200px]"
                aria-label="カードを裏返す"
              >
                <motion.div
                  className="relative h-full w-full"
                  style={{ transformStyle: 'preserve-3d' }}
                  animate={{ rotateY: flipped ? 180 : 0 }}
                  transition={{ duration: 0.5, ease: EASE_STANDARD }}
                >
                  <div className="absolute inset-0 grid place-items-center rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-elev2 [backface-visibility:hidden]">
                    <div>
                      <p className="mb-3 text-xs text-slate-400">問題</p>
                      <p className="text-xl font-medium leading-relaxed">{current.front}</p>
                    </div>
                  </div>
                  <div className="absolute inset-0 grid place-items-center rounded-3xl bg-blue-600 p-8 text-center text-white shadow-elev3 [backface-visibility:hidden] [transform:rotateY(180deg)]">
                    <div>
                      <p className="mb-3 text-xs text-blue-100">答え</p>
                      <p className="text-xl font-medium leading-relaxed">{current.back}</p>
                    </div>
                  </div>
                </motion.div>
              </button>

              <AnimatePresence mode="wait">
                {flipped ? (
                  <motion.div
                    key="answer"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="grid grid-cols-2 gap-3"
                  >
                    <Button variant="outlined" onClick={() => answer('review')}>もう一度</Button>
                    <Button onClick={() => answer('learned')}>覚えた！</Button>
                  </motion.div>
                ) : (
                  <motion.p key="hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    className="text-center text-sm text-slate-500">
                    カードをタップして答えを見る
                  </motion.p>
                )}
              </AnimatePresence>
            </>
          ) : (
            <EmptyState>
              {cards.length === 0
                ? 'カードはまだありません。テーマから作るか、手動で追加しましょう。'
                : 'すべて覚えました！ 🎉 次は時間を置いて、もう一度見直しましょう。'}
            </EmptyState>
          )}
        </Card>

        <motion.div variants={listContainer} initial="hidden" animate="show" className="grid gap-3 md:grid-cols-2">
          <AnimatePresence initial={false}>
            {cards.map((c) => (
              <motion.div
                key={c.id}
                layout
                variants={listItem}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex items-start gap-3 rounded-3xl border border-slate-200 bg-white p-4 shadow-elev1"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{c.front}</p>
                  <p className="mt-1 truncate text-xs text-slate-500">{c.back}</p>
                  <span className={clsx(
                    'mt-2 inline-block rounded-full px-2 py-0.5 text-[10px]',
                    c.status === 'learned' ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-slate-600',
                  )}>
                    {c.status === 'learned' ? '覚えた' : c.status === 'review' ? '要復習' : '未学習'}
                  </span>
                </div>
                <IconButton label="削除" onClick={() => void removeCard(c.id)}><Trash2 size={16} /></IconButton>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      <aside className="space-y-6">
        <Card className="space-y-3">
          <p className="flex items-center gap-2 font-semibold"><Sparkles size={16} className="text-blue-600" /> AIで作成</p>
          <input className={fieldCls} placeholder="テーマ（例：英語の不規則動詞）" value={theme}
            onChange={(e) => setTheme(e.target.value)} />
          <Button className="w-full" onClick={generate} disabled={busy || !theme.trim()}>
            {busy ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
            8枚作成
          </Button>
          {error && <p className="rounded-2xl bg-slate-100 p-3 text-sm">{error}</p>}
        </Card>

        <Card className="space-y-3">
          <p className="flex items-center gap-2 font-semibold"><Plus size={16} className="text-blue-600" /> 手動で追加</p>
          <input className={fieldCls} placeholder="問い" value={front} onChange={(e) => setFront(e.target.value)} />
          <input className={fieldCls} placeholder="答え" value={back} onChange={(e) => setBack(e.target.value)} />
          <Button
            variant="tonal"
            className="w-full"
            disabled={!front.trim() || !back.trim()}
            onClick={() => {
              void addCards([{ front: front.trim(), back: back.trim() }]);
              setFront('');
              setBack('');
            }}
          >
            追加
          </Button>
        </Card>

        <Card className="grid grid-cols-2 gap-4">
          <Stat label="全カード" value={cards.length} />
          <Stat label="覚えた" value={learned} />
        </Card>

        <Button variant="ghost" className="w-full" onClick={() => { setIndex(0); setFlipped(false); }}>
          <RotateCcw size={16} /> 先頭から復習
        </Button>
      </aside>
    </div>
  );
}
