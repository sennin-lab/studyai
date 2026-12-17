import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Doc, DocContent, DocKind, SheetContent } from '../types';

export type SavePatch = { title?: string; kind?: DocKind; content?: DocContent };

/** クラス内の自分のシート一覧 */
export function useDocuments(classroomId: string) {
  const [docs, setDocs] = useState<Doc[]>([]);

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from('documents')
      .select('*')
      .eq('classroom_id', classroomId)
      .order('updated_at', { ascending: false });
    if (error) console.error(error.message);
    setDocs((data ?? []) as Doc[]);
  }, [classroomId]);

  useEffect(() => {
    void load();
  }, [load]);

  const create = useCallback(async () => {
    const content: SheetContent = { cards: [] };
    const { data, error } = await supabase
      .from('documents')
      .insert({ classroom_id: classroomId, kind: 'sheet', title: '無題のシート', content })
      .select('id')
      .single();
    if (error) throw new Error(error.message);
    await load();
    return (data as { id: string }).id;
  }, [classroomId, load]);

  const remove = useCallback(async (id: string) => {
    setDocs((p) => p.filter((d) => d.id !== id));
    await supabase.from('documents').delete().eq('id', id);
  }, []);

  return { docs, create, remove };
}

/** 1つのシート（編集画面用） */
export function useDocument(docId: string) {
  const [doc, setDoc] = useState<Doc | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    void supabase
      .from('documents')
      .select('*')
      .eq('id', docId)
      .maybeSingle()
      .then(({ data }) => {
        setDoc((data ?? null) as Doc | null);
        setLoaded(true);
      });
  }, [docId]);

  const save = useCallback(async (patch: SavePatch) => {
    const { error } = await supabase
      .from('documents')
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq('id', docId);
    if (error) throw new Error(error.message);
  }, [docId]);

  return { doc, loaded, save };
}
