import { useParams } from 'react-router-dom';
import { SheetEditor } from '../components/workspace/SheetEditor';
import { EmptyState } from '../components/ui';
import { useDocument } from '../hooks/useDocuments';

/** シートの編集画面 */
export default function DocEditorPage() {
  const { docId = '' } = useParams();
  const { doc, loaded, save } = useDocument(docId);

  if (!loaded) return <div className="h-64 animate-pulse rounded-2xl bg-slate-200/70" />;
  if (!doc) return <EmptyState>シートが見つかりません。</EmptyState>;

  return <SheetEditor key={doc.id} doc={doc} onSave={save} />;
}
