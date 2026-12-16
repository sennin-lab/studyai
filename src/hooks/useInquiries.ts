import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Inquiry, InquiryCategory } from '../types';

/** 自分のお問い合わせ一覧と送信 */
export function useInquiries() {
  const [items, setItems] = useState<Inquiry[]>([]);

  const load = useCallback(async () => {
    const { data } = await supabase.from('inquiries').select('*').order('created_at', { ascending: false });
    setItems((data ?? []) as Inquiry[]);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const send = useCallback(async (category: InquiryCategory, body: string) => {
    const { error } = await supabase.from('inquiries').insert({ category, body });
    if (error) throw new Error(error.message);
    await load();
  }, [load]);

  return { items, send };
}
