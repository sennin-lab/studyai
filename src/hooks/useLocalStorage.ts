import { useEffect, useState } from 'react';
import { storage } from '../services/storageMiddleware';

/** localStorage と同期する state（UI設定などに使用） */
export function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => storage.get(key, initial));

  useEffect(() => {
    storage.set(key, value);
  }, [key, value]);

  return [value, setValue] as const;
}
