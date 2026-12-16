import { AnimatePresence, motion } from 'framer-motion';
import clsx from 'clsx';
import { ChevronLeft, ChevronRight, Plus, Presentation, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { useAutosave } from '../../hooks/useAutosave';
import type { SavePatch } from '../../hooks/useDocuments';
import { newId } from '../../lib/utils';
import type { Doc, Slide, SlideContent } from '../../types';
import { Button, Card, IconButton, SaveStatus } from '../ui';

/** スライド編集（サムネイル一覧・自動保存・プレゼン表示） */
export function SlideEditor({ doc, onSave }: { doc: Doc; onSave: (p: SavePatch) => Promise<void> }) {
  const initial = (doc.content as SlideContent).slides ?? [];
  const [title, setTitle] = useState(doc.title);
  const [slides, setSlides] = useState<Slide[]>(
    initial.length ? initial : [{ id: newId(), title: 'タイトル', body: '' }],
  );
  const [index, setIndex] = useState(0);
  const [presenting, setPresenting] = useState(false);

  const status = useAutosave({ title, slides }, (v) =>
    onSave({ title: v.title, content: { slides: v.slides } }),
  );

  const cur = Math.min(index, slides.length - 1);
  const current = slides[cur];

  const updateCurrent = (patch: Partial<Slide>) =>
    setSlides((p) => p.map((s, i) => (i === cur ? { ...s, ...patch } : s)));

  const addSlide = () => {
    setSlides((p) => [...p, { id: newId(), title: '新しいスライド', body: '' }]);
    setIndex(slides.length);
  };

  const removeSlide = () => {
    if (slides.length <= 1) return;
    setSlides((p) => p.filter((_, i) => i !== cur));
    setIndex((i) => Math.max(0, i - 1));
  };

  const prev = () => setIndex((i) => Math.max(0, i - 1));
  const next = () => setIndex((i) => Math.min(slides.length - 1, i + 1));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="資料のタイトル"
          aria-label="資料のタイトル"
          className="min-w-0 flex-1 bg-transparent text-2xl font-normal text-slate-900 outline-none"
        />
        <SaveStatus status={status} />
        <Button variant="tonal" onClick={() => setPresenting(true)}>
          <Presentation size={16} /> プレゼン
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-[200px_1fr]">
        {/* サムネイル一覧 */}
        <aside className="space-y-2">
          <div className="max-h-[60vh] space-y-2 overflow-y-auto pr-1">
            {slides.map((s, i) => (
              <motion.button
                key={s.id}
                layout
                type="button"
                onClick={() => setIndex(i)}
                className={clsx(
                  'flex aspect-video w-full flex-col justify-between rounded-xl border bg-white p-3 text-left shadow-elev1 transition-colors',
                  i === cur ? 'border-blue-600 ring-2 ring-blue-600/20' : 'border-slate-200 hover:bg-slate-50',
                )}
              >
                <span className="text-[11px] text-slate-500">{i + 1}</span>
                <span className="truncate text-xs font-medium text-slate-900">{s.title || '無題'}</span>
              </motion.button>
            ))}
          </div>
          <div className="flex gap-2">
            <Button variant="outlined" className="h-9 flex-1 px-3 text-xs" onClick={addSlide}>
              <Plus size={14} /> 追加
            </Button>
            <IconButton label="このスライドを削除" onClick={removeSlide}>
              <Trash2 size={16} />
            </IconButton>
          </div>
        </aside>

        {/* 編集キャンバス */}
        <Card className="flex aspect-video min-h-[280px] flex-col gap-4 p-8 md:p-10">
          <input
            value={current.title}
            onChange={(e) => updateCurrent({ title: e.target.value })}
            placeholder="スライドのタイトル"
            aria-label="スライドのタイトル"
            className="bg-transparent text-3xl font-normal text-slate-900 outline-none md:text-4xl"
          />
          <textarea
            value={current.body}
            onChange={(e) => updateCurrent({ body: e.target.value })}
            placeholder="本文"
            aria-label="本文"
            className="flex-1 resize-none bg-transparent text-lg leading-relaxed text-slate-800 outline-none"
          />
        </Card>
      </div>

      {/* プレゼン表示 */}
      <AnimatePresence>
        {presenting && (
          <motion.div
            key="present"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex flex-col bg-slate-900 text-white"
          >
            <div className="flex items-center justify-between p-4">
              <span className="text-sm text-slate-300">{cur + 1} / {slides.length}</span>
              <IconButton label="プレゼンを終了" onClick={() => setPresenting(false)} className="text-white hover:bg-white/10 hover:text-white">
                <X size={20} />
              </IconButton>
            </div>
            <div className="grid flex-1 place-items-center p-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, x: 40 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -40 }}
                  transition={{ duration: 0.3 }}
                  className="w-full max-w-4xl text-center"
                >
                  <h2 className="text-4xl font-normal md:text-6xl">{current.title}</h2>
                  <p className="mt-8 whitespace-pre-wrap text-xl text-slate-200 md:text-2xl">{current.body}</p>
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="flex justify-center gap-4 p-6">
              <IconButton label="前のスライド" onClick={prev} className="text-white hover:bg-white/10 hover:text-white">
                <ChevronLeft size={24} />
              </IconButton>
              <IconButton label="次のスライド" onClick={next} className="text-white hover:bg-white/10 hover:text-white">
                <ChevronRight size={24} />
              </IconButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
