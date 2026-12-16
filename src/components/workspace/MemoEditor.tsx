import { useState } from 'react';
import { useAutosave } from '../../hooks/useAutosave';
import type { SavePatch } from '../../hooks/useDocuments';
import type { Doc, MemoContent } from '../../types';
import { Card, SaveStatus } from '../ui';

/** メモ編集（自動保存） */
export function MemoEditor({ doc, onSave }: { doc: Doc; onSave: (p: SavePatch) => Promise<void> }) {
  const [title, setTitle] = useState(doc.title);
  const [text, setText] = useState((doc.content as MemoContent).text ?? '');
  const status = useAutosave({ title, text }, (v) => onSave({ title: v.title, content: { text: v.text } }));

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="タイトル"
          aria-label="タイトル"
          className="min-w-0 flex-1 bg-transparent text-2xl font-normal text-slate-900 outline-none"
        />
        <SaveStatus status={status} />
      </div>

      <Card className="p-6">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="ここにメモを書きましょう"
          className="h-[60vh] w-full resize-none bg-transparent text-base leading-relaxed text-slate-900 outline-none"
        />
      </Card>
      <p className="text-right text-xs text-slate-600">{text.length} 文字</p>
    </div>
  );
}
