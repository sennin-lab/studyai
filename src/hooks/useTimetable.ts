import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { DraftBlock, TimetableBlock } from '../types';

export function useTimetable(from: string, to: string) {
  const [blocks, setBlocks] = useState<TimetableBlock[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from('timetable_blocks')
      .select('*')
      .gte('plan_date', from)
      .lte('plan_date', to)
      .order('plan_date')
      .order('start_time');
    if (error) console.error(error.message);
    setBlocks((data ?? []) as TimetableBlock[]);
    setLoading(false);
  }, [from, to]);

  useEffect(() => {
    void load();
  }, [load]);

  const addBlock = useCallback(async (draft: DraftBlock) => {
    await supabase.from('timetable_blocks').insert(draft);
    await load();
  }, [load]);

  const deleteBlock = useCallback(async (id: string) => {
    setBlocks((p) => p.filter((b) => b.id !== id));
    await supabase.from('timetable_blocks').delete().eq('id', id);
  }, []);

  const toggleDone = useCallback(async (block: TimetableBlock) => {
    setBlocks((p) => p.map((b) => (b.id === block.id ? { ...b, done: !b.done } : b)));
    await supabase.from('timetable_blocks').update({ done: !block.done }).eq('id', block.id);
  }, []);

  /** 範囲内をAI生成結果で置き換える */
  const replaceRange = useCallback(async (drafts: DraftBlock[]) => {
    await supabase.from('timetable_blocks').delete().gte('plan_date', from).lte('plan_date', to);
    if (drafts.length) await supabase.from('timetable_blocks').insert(drafts);
    await load();
  }, [from, to, load]);

  /** 指定日だけ差し替え（微調整用） */
  const replaceDay = useCallback(async (date: string, drafts: DraftBlock[]) => {
    await supabase.from('timetable_blocks').delete().eq('plan_date', date);
    if (drafts.length) await supabase.from('timetable_blocks').insert(drafts);
    await load();
  }, [load]);

  return { blocks, loading, addBlock, deleteBlock, toggleDone, replaceRange, replaceDay };
}
