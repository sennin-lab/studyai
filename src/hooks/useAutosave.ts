import { useEffect, useRef, useState } from 'react';

export type SaveState = 'idle' | 'saving' | 'saved';

/** 値が変わったら一定時間後に保存する（入力のたびに保存しない） */
export function useAutosave<T>(value: T, save: (v: T) => Promise<void>, delay = 800): SaveState {
  const [status, setStatus] = useState<SaveState>('idle');
  const key = JSON.stringify(value);
  const latest = useRef(value);
  const saveRef = useRef(save);
  const first = useRef(true);
  latest.current = value;
  saveRef.current = save;

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setStatus('saving');
    const id = window.setTimeout(() => {
      saveRef.current(latest.current)
        .then(() => setStatus('saved'))
        .catch(() => setStatus('idle'));
    }, delay);
    return () => window.clearTimeout(id);
  }, [key, delay]);

  return status;
}
