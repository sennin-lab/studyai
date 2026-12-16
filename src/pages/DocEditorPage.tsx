import { useParams } from 'react-router-dom';
import { MemoEditor } from '../components/workspace/MemoEditor';
import { SlideEditor } from '../components/workspace/SlideEditor';
import { EmptyState } from '../components/ui';
import { useDocument } from '../hooks/useDocuments';

/** メモ・スライドの編集画面 */
export default function DocEditorPage() {
  const { docId = '' } = useParams();
  const { doc, loaded, save } = useDocument(docId);

  if (!loaded) return <div className="h-64 animate-pulse rounded-2xl bg-slate-200/70" />;
  if (!doc) return <EmptyState>ドキュメントが見つかりません。</EmptyState>;

  return doc.kind === 'memo' ? (
    <MemoEditor key={doc.id} doc={doc} onSave={save} />
  ) : (
    <SlideEditor key={doc.id} doc={doc} onSave={save} />
  );
}
