import { Loader2 } from 'lucide-react';
import { useState } from 'react';
import { errMsg } from '../../lib/utils';
import { Button, Dialog, Tabs, TextField } from '../ui';

type Mode = 'join' | 'create';

type Props = {
  open: boolean;
  onClose: () => void;
  onJoin: (code: string) => Promise<string>;
  onCreate: (name: string, description: string) => Promise<string>;
  onDone: (id: string) => void;
};

/** クラスに参加（招待コード）または新しく作成するダイアログ */
export function ClassroomDialog({ open, onClose, onJoin, onCreate, onDone }: Props) {
  const [mode, setMode] = useState<Mode>('join');
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const valid = mode === 'join' ? code.trim().length >= 4 : name.trim().length > 0;

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      const id = mode === 'join' ? await onJoin(code.trim()) : await onCreate(name.trim(), desc.trim());
      setCode('');
      setName('');
      setDesc('');
      onClose();
      onDone(id);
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
      title="クラスに参加・作成"
      actions={
        <>
          <Button variant="text" onClick={onClose}>キャンセル</Button>
          <Button disabled={!valid || busy} onClick={() => void submit()}>
            {busy && <Loader2 size={16} className="animate-spin" />}
            {mode === 'join' ? '参加する' : '作成する'}
          </Button>
        </>
      }
    >
      <Tabs<Mode>
        items={[
          { id: 'join', label: '招待コードで参加' },
          { id: 'create', label: '新しく作成' },
        ]}
        value={mode}
        onChange={setMode}
      />
      <div className="mt-5 space-y-4">
        {mode === 'join' ? (
          <TextField
            label="招待コード"
            value={code}
            onChange={setCode}
            hint="先生から受け取った6文字のコードを入力します"
          />
        ) : (
          <>
            <TextField label="クラス名" value={name} onChange={setName} required />
            <TextField label="説明（任意）" value={desc} onChange={setDesc} multiline rows={2} />
          </>
        )}
        {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      </div>
    </Dialog>
  );
}
