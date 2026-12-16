import { Loader2 } from 'lucide-react';
import { useState } from 'react';
import { INQUIRY_CATEGORIES, INQUIRY_STATUS } from '../../constants';
import { useInquiries } from '../../hooks/useInquiries';
import { errMsg, fmtDate } from '../../lib/utils';
import type { InquiryCategory } from '../../types';
import { Badge, Button, Card, Chip, EmptyState, TextField } from '../ui';

/** お問い合わせの送信フォームと送信履歴 */
export function InquiryPanel() {
  const { items, send } = useInquiries();
  const [category, setCategory] = useState<InquiryCategory>('usage');
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const submit = async () => {
    setBusy(true);
    setError(null);
    setDone(false);
    try {
      await send(category, body.trim());
      setBody('');
      setDone(true);
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card className="space-y-5">
        <h2 className="text-lg font-medium text-slate-900">お問い合わせを送る</h2>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(INQUIRY_CATEGORIES) as InquiryCategory[]).map((c) => (
            <Chip key={c} selected={category === c} onClick={() => setCategory(c)}>
              {INQUIRY_CATEGORIES[c]}
            </Chip>
          ))}
        </div>
        <TextField
          label="内容"
          value={body}
          onChange={setBody}
          multiline
          rows={6}
          hint="いつ・どの画面で・何が起きたかを書くと、対応がスムーズです"
        />
        {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        {done && <p className="rounded-lg bg-blue-50 p-3 text-sm text-blue-900">送信しました。ありがとうございます。</p>}
        <Button className="w-full" disabled={busy || !body.trim()} onClick={() => void submit()}>
          {busy && <Loader2 size={16} className="animate-spin" />}
          送信する
        </Button>
      </Card>

      <section className="space-y-3">
        <h2 className="text-lg font-medium text-slate-900">送信履歴</h2>
        {items.length === 0 && <EmptyState>まだお問い合わせはありません。</EmptyState>}
        {items.map((i) => (
          <Card key={i.id} className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="slate">{INQUIRY_CATEGORIES[i.category]}</Badge>
              <Badge tone={i.status === 'answered' ? 'blue' : 'slate'}>{INQUIRY_STATUS[i.status]}</Badge>
              <span className="text-xs text-slate-500">{fmtDate(i.created_at.slice(0, 10))}</span>
            </div>
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-800">{i.body}</p>
            {i.reply && (
              <div className="rounded-lg bg-slate-100 p-3 text-sm text-slate-800">
                <p className="mb-1 text-xs font-medium text-slate-600">返信</p>
                {i.reply}
              </div>
            )}
          </Card>
        ))}
      </section>
    </div>
  );
}
