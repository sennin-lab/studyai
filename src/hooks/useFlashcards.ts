import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Flashcard } from '../types';

export function useFlashcards() {
  const [cards, setCards] = useState<Flashcard[]>([]);

  const load = useCallback(async () => {
    const { data } = await supabase.from('flashcards').select('id,front,back,status').order('created_at');
    setCards((data ?? []) as Flashcard[]);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const addCards = useCallback(async (items: { front: string; back: string }[]) => {
    if (!items.length) return;
    await supabase.from('flashcards').insert(items);
    await load();
  }, [load]);

  const setStatus = useCallback(async (id: string, status: Flashcard['status']) => {
    setCards((p) => p.map((c) => (c.id === id ? { ...c, status } : c)));
    await supabase.from('flashcards').update({ status }).eq('id', id);
  }, []);

  const removeCard = useCallback(async (id: string) => {
    setCards((p) => p.filter((c) => c.id !== id));
    await supabase.from('flashcards').delete().eq('id', id);
  }, []);

  return { cards, addCards, setStatus, removeCard };
}
