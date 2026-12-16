import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Announcement, Assignment, Submission } from '../types';

/** 課題一覧と自分の提出状況（AIなし） */
export function useAssignments() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [submissions, setSubmissions] = useState<Record<string, Submission>>({});

  const load = useCallback(async () => {
    const [a, s] = await Promise.all([
      supabase.from('assignments').select('*').order('due_date'),
      supabase.from('assignment_submissions').select('assignment_id,answer_text,file_path,submitted_at'),
    ]);
    setAssignments((a.data ?? []) as Assignment[]);
    const map: Record<string, Submission> = {};
    (s.data ?? []).forEach((x) => {
      map[x.assignment_id as string] = x as Submission;
    });
    setSubmissions(map);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const submit = useCallback(async (assignmentId: string, answerText: string, file?: File | null) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('ログインしていません');

    let filePath: string | null = submissions[assignmentId]?.file_path ?? null;
    if (file) {
      const safeName = file.name.replace(/[^\w.-]/g, '_');
      const path = `${user.id}/${assignmentId}/${safeName}`;
      const { error } = await supabase.storage.from('submissions').upload(path, file, { upsert: true });
      if (error) throw error;
      filePath = path;
    }

    const { error } = await supabase.from('assignment_submissions').upsert(
      {
        assignment_id: assignmentId,
        answer_text: answerText,
        file_path: filePath,
        submitted_at: new Date().toISOString(),
      },
      { onConflict: 'assignment_id,user_id' },
    );
    if (error) throw error;
    await load();
  }, [load, submissions]);

  return { assignments, submissions, submit };
}

/** 先生からのお知らせ（既読状態つき） */
export function useAnnouncements() {
  const [items, setItems] = useState<(Announcement & { read: boolean })[]>([]);

  const load = useCallback(async () => {
    const [a, r] = await Promise.all([
      supabase.from('announcements').select('*').order('created_at', { ascending: false }),
      supabase.from('announcement_reads').select('announcement_id'),
    ]);
    const readSet = new Set((r.data ?? []).map((x) => x.announcement_id as string));
    setItems((a.data ?? []).map((x) => ({ ...(x as Announcement), read: readSet.has(x.id as string) })));
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const markRead = useCallback(async (id: string) => {
    setItems((p) => p.map((x) => (x.id === id ? { ...x, read: true } : x)));
    await supabase.from('announcement_reads').upsert(
      { announcement_id: id },
      { onConflict: 'announcement_id,user_id' },
    );
  }, []);

  return { items, markRead, unreadCount: items.filter((i) => !i.read).length };
}
