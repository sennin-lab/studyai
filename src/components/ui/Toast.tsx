import { AnimatePresence, motion } from 'framer-motion';
import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';

type Action = { label: string; onClick: () => void };
type Item = { id: number; message: string; action?: Action };
type Ctx = { show: (message: string, action?: Action) => void };

const ToastCtx = createContext<Ctx | null>(null);
let seq = 0;

/** 画面下に短いメッセージを出す（Material の Snackbar）。操作の取り消しボタンも置ける */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Item[]>([]);

  const dismiss = useCallback((id: number) => setItems((p) => p.filter((t) => t.id !== id)), []);

  const show = useCallback((message: string, action?: Action) => {
    const id = ++seq;
    setItems((p) => [...p.slice(-2), { id, message, action }]);
    window.setTimeout(() => dismiss(id), 5000);
  }, [dismiss]);

  return (
    <ToastCtx.Provider value={{ show }}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-44 z-[60] flex flex-col items-center gap-2 px-4 md:bottom-28">
        <AnimatePresence>
          {items.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="pointer-events-auto flex w-full max-w-md items-center gap-4 rounded-xl bg-slate-900 px-4 py-3 text-sm text-white shadow-elev3"
            >
              <span className="min-w-0 flex-1">{t.message}</span>
              {t.action && (
                <button
                  type="button"
                  onClick={() => {
                    t.action?.onClick();
                    dismiss(t.id);
                  }}
                  className="shrink-0 font-medium text-blue-200 hover:text-white"
                >
                  {t.action.label}
                </button>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastCtx.Provider>
  );
}

export function useToast(): Ctx {
  const c = useContext(ToastCtx);
  if (!c) throw new Error('ToastProvider の内側で使用してください');
  return c;
}
