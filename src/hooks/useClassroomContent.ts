import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type {
  Announcement, AnnouncementDraft, Assignment, AssignmentDraft, Submission,
} from '../types';

/** クラスの課題一覧・自分の提出状況・課題の投稿（作成者のみ） */
export function useAssignments(classroomId: string) {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [submissions, setSubmissions] = useState<Record<string, Submission>>({});

  const load = useCallback(async () => {
    const [a, s] = await Promise.all([
      supabase.from('assignments').select('*').eq('classroom_id', classroomId).order('due_date'),
      supabase.from('assignment_submissions').select('assignment_id,answer_text,file_path,submitted_at'),
    ]);
    setAssignments((a.data ?? []) as Assignment[]);
    const map: Record<string, Submission> = {};
    ((s.data ?? []) as Submission[]).forEach((x) => {
      map[x.assignment_id] = x;
    });
    setSubmissions(map);
  }, [classroomId]);

  useEffect(() => {
    void load();
  }, [load]);

  const submit = useCallback(async (assignmentId: string, answerText: string, file?: File | null) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('ログインしていません');

    let filePath = submissions[assignmentId]?.file_path ?? null;
    if (file) {
      const path = `${user.id}/${assignmentId}/${file.name.replace(/[^\w.-]/g, '_')}`;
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
    if (error) throw new Error(error.message);
    await load();
  }, [load, submissions]);

  const addAssignment = useCallback(async (draft: AssignmentDraft) => {
    const { error } = await supabase.from('assignments').insert({ classroom_id: classroomId, ...draft });
    if (error) throw new Error(error.message);
    await load();
  }, [classroomId, load]);

  return { assignments, submissions, submit, addAssignment };
}

/**
 * お知らせ（既読つき）。classroomId を省略すると、所属する全クラスのお知らせを返す。
 * 投稿（addAnnouncement）は classroomId が必要。
 */
export function useAnnouncements(classroomId?: string) {
  const [items, setItems] = useState<(Announcement & { read: boolean })[]>([]);

  const load = useCallback(async () => {
    const base = supabase.from('announcements').select('*').order('created_at', { ascending: false });
    const [a, r] = await Promise.all([
      classroomId ? base.eq('classroom_id', classroomId) : base,
      supabase.from('announcement_reads').select('announcement_id'),
    ]);
    const readSet = new Set(((r.data ?? []) as { announcement_id: string }[]).map((x) => x.announcement_id));
    setItems(((a.data ?? []) as Announcement[]).map((x) => ({ ...x, read: readSet.has(x.id) })));
  }, [classroomId]);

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

  const addAnnouncement = useCallback(async (draft: AnnouncementDraft) => {
    if (!classroomId) throw new Error('クラスが指定されていません');
    const { error } = await supabase.from('announcements').insert({ classroom_id: classroomId, ...draft });
    if (error) throw new Error(error.message);
    await load();
  }, [classroomId, load]);

  return { items, markRead, addAnnouncement, unreadCount: items.filter((i) => !i.read).length };
}
