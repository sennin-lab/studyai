import { Loader2 } from 'lucide-react';
import { useState } from 'react';
import { CATEGORY_META, STUDY_SUBJECTS, SUBJECTS } from '../../constants';
import { errMsg } from '../../lib/utils';
import type { AnnouncementCategory, AnnouncementDraft, AssignmentDraft, SubjectKey } from '../../types';
import { Button, Chip, Dialog, TextField, fieldCls } from '../ui';

type Props = {
  open: boolean;
  kind: 'assignment' | 'announcement';
  onClose: () => void;
  onAssignment: (d: AssignmentDraft) => Promise<void>;
  onAnnouncement: (d: AnnouncementDraft) => Promise<void>;
};

/** 作成者向け：課題・お知らせの投稿ダイアログ */
export function ComposeDialog({ open, kind, onClose, onAssignment, onAnnouncement }: Props) {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [subject, setSubject] = useState<SubjectKey>('math');
  const [due, setDue] = useState('');
  const [category, setCategory] = useState<AnnouncementCategory>('important');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isAssignment = kind === 'assignment';
  const valid = title.trim().length > 0 && (!isAssignment || due.length > 0);

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      if (isAssignment) {
        await onAssignment({ title: title.trim(), subject, description: body.trim(), due_date: due });
      } else {
        await onAnnouncement({ title: title.trim(), body: body.trim(), category });
      }
      setTitle('');
      setBody('');
      setDue('');
      onClose();
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={isAssignment ? '課題を出す' : 'お知らせを送る'}
      actions={
        <>
          <Button variant="text" onClick={onClose}>キャンセル</Button>
          <Button disabled={!valid || busy} onClick={() => void submit()}>
            {busy && <Loader2 size={16} className="animate-spin" />}
            投稿する
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <TextField label="タイトル" value={title} onChange={setTitle} required />

        {isAssignment ? (
          <>
            <label className="block space-y-1 text-xs text-slate-600">
              教科
              <select className={fieldCls} value={subject} onChange={(e) => setSubject(e.target.value as SubjectKey)}>
                {STUDY_SUBJECTS.map((s) => (
                  <option key={s} value={s}>{SUBJECTS[s].label}</option>
                ))}
              </select>
            </label>
            <label className="block space-y-1 text-xs text-slate-600">
              締切
              <input type="date" className={fieldCls} value={due} onChange={(e) => setDue(e.target.value)} />
            </label>
          </>
        ) : (
          <div className="flex flex-wrap gap-2">
            {(Object.keys(CATEGORY_META) as AnnouncementCategory[]).map((c) => (
              <Chip key={c} selected={category === c} onClick={() => setCategory(c)}>{CATEGORY_META[c]}</Chip>
            ))}
          </div>
        )}

        <TextField
          label={isAssignment ? '内容・指示' : '本文'}
          value={body}
          onChange={setBody}
          multiline
          rows={4}
        />

        {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      </div>
    </Dialog>
  );
}
