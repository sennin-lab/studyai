import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Classroom } from '../types';

/** 自分が所属しているクラスの一覧・作成・参加 */
export function useMyClassrooms() {
  const [classrooms, setClassrooms] = useState<Classroom[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const { data: members, error } = await supabase.from('classroom_members').select('classroom_id, role');
    if (error) console.error(error.message);
    const ids = (members ?? []).map((m: { classroom_id: string }) => m.classroom_id);
    if (ids.length === 0) {
      setClassrooms([]);
    } else {
      const { data } = await supabase.from('classrooms').select('*').in('id', ids).order('created_at');
      setClassrooms((data ?? []) as Classroom[]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const create = useCallback(async (name: string, description: string) => {
    const { data, error } = await supabase.rpc('create_classroom', { p_name: name, p_description: description });
    if (error) throw new Error(error.message);
    await load();
    return data as string;
  }, [load]);

  const join = useCallback(async (code: string) => {
    const { data, error } = await supabase.rpc('join_classroom', { p_code: code });
    if (error) throw new Error(error.message);
    await load();
    return data as string;
  }, [load]);

  return { classrooms, loading, create, join };
}

/** 1つのクラスの詳細 */
export function useClassroom(id: string) {
  const [classroom, setClassroom] = useState<Classroom | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    void supabase
      .from('classrooms')
      .select('*')
      .eq('id', id)
      .maybeSingle()
      .then(({ data }) => {
        setClassroom((data ?? null) as Classroom | null);
        setLoaded(true);
      });
  }, [id]);

  return { classroom, loaded };
}
