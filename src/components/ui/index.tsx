import { AnimatePresence, motion, type HTMLMotionProps } from 'framer-motion';
import clsx from 'clsx';
import { Check } from 'lucide-react';
import { useEffect, useId, useState, type ReactNode } from 'react';
import { EASE_STANDARD } from '../../lib/motion';
import type { SaveState } from '../../hooks/useAutosave';

/*
 * Material Design 3 の考え方に沿った共通部品。
 * primary = blue-600 / primary-container = blue-100 / on-primary-container = blue-900
 * surface = white・slate-50 / on-surface = slate-900 / outline = slate-300
 * 角丸は 8px（ボタン・チップ）・16px（カード）・28px（ダイアログ・FAB）の段階
 */

type Variant = 'filled' | 'tonal' | 'outlined' | 'text' | 'ghost';

const VARIANTS: Record<Variant, string> = {
  filled: 'bg-blue-600 text-white shadow-elev1 hover:bg-blue-700 hover:shadow-elev2',
  tonal: 'bg-blue-100 text-blue-900 hover:bg-blue-200',
  outlined: 'border border-slate-300 text-blue-700 hover:bg-blue-50',
  text: 'text-blue-700 hover:bg-blue-50',
  ghost: 'text-blue-700 hover:bg-blue-50',
};

type Ripple = { id: number; x: number; y: number };

/** ボタン（リップル・押下時の縮小つき） */
export function Button({
  variant = 'filled',
  className,
  children,
  type = 'button',
  ...props
}: Omit<HTMLMotionProps<'button'>, 'children'> & { variant?: Variant; children?: ReactNode }) {
  const [ripples, setRipples] = useState<Ripple[]>([]);

  return (
    <motion.button
      type={type}
      whileTap={{ scale: 0.97 }}
      onPointerDown={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const id = Date.now() + Math.random();
        setRipples((p) => [...p, { id, x: e.clientX - r.left, y: e.clientY - r.top }]);
        window.setTimeout(() => setRipples((p) => p.filter((x) => x.id !== id)), 600);
      }}
      className={clsx(
        'relative inline-flex h-10 shrink-0 items-center justify-center gap-2 overflow-hidden rounded-full px-6 text-sm font-medium tracking-wide transition-colors',
        'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-600/20 disabled:pointer-events-none disabled:opacity-40',
        VARIANTS[variant],
        className,
      )}
      {...props}
    >
      {ripples.map((r) => (
        <motion.span
          key={r.id}
          initial={{ scale: 0, opacity: 0.3 }}
          animate={{ scale: 8, opacity: 0 }}
          transition={{ duration: 0.6, ease: EASE_STANDARD }}
          className="pointer-events-none absolute h-6 w-6 rounded-full bg-current/30"
          style={{ left: r.x - 12, top: r.y - 12 }}
        />
      ))}
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </motion.button>
  );
}

/** アイコンボタン（状態レイヤーの代わりに薄い背景色で表現） */
export function IconButton({
  label,
  className,
  children,
  type = 'button',
  ...props
}: Omit<HTMLMotionProps<'button'>, 'children'> & { label: string; children?: ReactNode }) {
  return (
    <motion.button
      type={type}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.9 }}
      aria-label={label}
      title={label}
      className={clsx(
        'grid h-10 w-10 shrink-0 place-items-center rounded-full text-slate-600 transition-colors hover:bg-blue-50 hover:text-blue-800',
        className,
      )}
      {...props}
    >
      {children}
    </motion.button>
  );
}

/** カード（elevated。ホバーで影が強くなる） */
export function Card({
  className,
  children,
  ...props
}: Omit<HTMLMotionProps<'div'>, 'children'> & { children?: ReactNode }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: EASE_STANDARD }}
      className={clsx(
        'rounded-2xl border border-slate-200/80 bg-white p-5 shadow-elev1 transition-shadow duration-300 hover:shadow-elev2',
        className,
      )}
      {...props}
    >
      {children}
    </motion.div>
  );
}

/** 進捗バー（linear progress indicator） */
export function ProgressBar({ value, className }: { value: number; className?: string }) {
  return (
    <div className={clsx('h-1.5 w-full overflow-hidden rounded-full bg-slate-200', className)}>
      <motion.div
        className="h-full rounded-full bg-blue-600"
        initial={{ width: 0 }}
        animate={{ width: `${Math.min(100, Math.max(0, value))}%` }}
        transition={{ type: 'spring', stiffness: 120, damping: 20 }}
      />
    </div>
  );
}

/** フィルターチップ（選択時はチェック付き） */
export function Chip({
  selected,
  onClick,
  children,
}: {
  selected?: boolean;
  onClick?: () => void;
  children: ReactNode;
}) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.95 }}
      aria-pressed={selected}
      onClick={onClick}
      className={clsx(
        'inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors',
        selected
          ? 'border-blue-200 bg-blue-100 text-blue-900'
          : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50',
      )}
    >
      <AnimatePresence initial={false}>
        {selected && (
          <motion.span
            key="check"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: EASE_STANDARD }}
          >
            <Check size={14} />
          </motion.span>
        )}
      </AnimatePresence>
      {children}
    </motion.button>
  );
}

/** ラベル（小さい角丸バッジ） */
export function Badge({ children, tone = 'blue' }: { children: ReactNode; tone?: 'blue' | 'slate' }) {
  return (
    <span
      className={clsx(
        'inline-flex shrink-0 items-center rounded-lg px-2 py-0.5 text-[11px] font-medium',
        tone === 'blue' ? 'bg-blue-100 text-blue-900' : 'bg-slate-100 text-slate-700',
      )}
    >
      {children}
    </span>
  );
}

/** 上部タブ（primary tabs。選択中は下線がスライド） */
export function Tabs<T extends string>({
  items,
  value,
  onChange,
}: {
  items: readonly { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  const uid = useId();
  return (
    <div role="tablist" className="flex overflow-x-auto border-b border-slate-200">
      {items.map((t) => {
        const active = t.id === value;
        return (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(t.id)}
            className={clsx(
              'relative h-12 shrink-0 px-5 text-sm font-medium transition-colors md:px-6',
              active ? 'text-blue-700' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800',
            )}
          >
            {t.label}
            {active && (
              <motion.span
                layoutId={`tab-${uid}`}
                className="absolute inset-x-0 bottom-0 h-[3px] rounded-t-full bg-blue-600"
                transition={{ type: 'spring', stiffness: 500, damping: 40 }}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}

/** 入力欄（outlined text field。ラベルが上に浮く） */
export function TextField({
  label,
  value,
  onChange,
  type = 'text',
  multiline,
  rows = 4,
  required,
  className,
  hint,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  multiline?: boolean;
  rows?: number;
  required?: boolean;
  className?: string;
  hint?: string;
}) {
  const id = useId();
  const base =
    'peer w-full rounded-lg border border-slate-400 bg-white px-3 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20';
  return (
    <div className={clsx('relative', className)}>
      {multiline ? (
        <textarea
          id={id}
          rows={rows}
          value={value}
          required={required}
          placeholder=" "
          onChange={(e) => onChange(e.target.value)}
          className={clsx(base, 'resize-none py-4')}
        />
      ) : (
        <input
          id={id}
          type={type}
          value={value}
          required={required}
          placeholder=" "
          onChange={(e) => onChange(e.target.value)}
          className={clsx(base, 'h-14')}
        />
      )}
      <label
        htmlFor={id}
        className="pointer-events-none absolute left-3 top-1.5 text-xs text-slate-500 transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-sm peer-focus:top-1.5 peer-focus:text-xs peer-focus:text-blue-700"
      >
        {label}
      </label>
      {hint && <p className="mt-1 px-1 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}

/** ダイアログ（scrim つき。拡大しながら表示） */
export function Dialog({
  open,
  onClose,
  title,
  children,
  actions,
  wide,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  actions?: ReactNode;
  wide?: boolean;
}) {
  // Esc キーで閉じる
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 grid place-items-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <button
            type="button"
            aria-label="閉じる"
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/40"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ opacity: 0, scale: 0.92, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.25, ease: EASE_STANDARD }}
            className={clsx(
              'relative max-h-[85vh] w-full overflow-y-auto rounded-[28px] bg-white p-6 shadow-elev3',
              wide ? 'max-w-2xl' : 'max-w-md',
            )}
          >
            <h2 className="text-xl font-medium text-slate-900">{title}</h2>
            <div className="mt-4">{children}</div>
            {actions && <div className="mt-6 flex justify-end gap-2">{actions}</div>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** FAB（ひとつの主要操作。画面右下に固定） */
export function FAB({
  label,
  icon,
  onClick,
  extended,
}: {
  label: string;
  icon: ReactNode;
  onClick: () => void;
  extended?: boolean;
}) {
  return (
    <motion.button
      type="button"
      aria-label={label}
      onClick={onClick}
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.92 }}
      transition={{ type: 'spring', stiffness: 400, damping: 24 }}
      className={clsx(
        'fixed bottom-24 right-5 z-30 inline-flex h-14 items-center gap-2 rounded-2xl bg-blue-100 text-blue-900 shadow-elev3 transition-colors hover:bg-blue-200 md:bottom-8 md:right-8',
        extended ? 'px-5' : 'w-14 justify-center',
      )}
    >
      {icon}
      {extended && <span className="text-sm font-medium">{label}</span>}
    </motion.button>
  );
}

/** 保存状態の表示 */
export function SaveStatus({ status }: { status: SaveState }) {
  return (
    <span className="shrink-0 text-xs text-slate-500" aria-live="polite">
      {status === 'saving' ? '保存中…' : status === 'saved' ? '保存しました' : ''}
    </span>
  );
}

/** カードの上部に色の帯がつくカード（教科などの識別に使う） */
export function BandCard({
  band,
  bandLabel,
  bandRight,
  muted,
  className,
  children,
}: {
  band: string;
  bandLabel: ReactNode;
  bandRight?: ReactNode;
  muted?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={clsx(
        'flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-elev1 transition-shadow hover:shadow-elev2',
        className,
      )}
    >
      <div
        className={clsx(
          'flex items-center justify-between px-4 py-2 text-xs font-medium',
          muted ? 'bg-slate-100 text-slate-600' : 'text-white',
        )}
        style={muted ? undefined : { backgroundColor: band }}
      >
        <span>{bandLabel}</span>
        {bandRight && <span className="tabular-nums">{bandRight}</span>}
      </div>
      <div className="flex flex-1 flex-col p-4">{children}</div>
    </div>
  );
}

export function Stat({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div>
      <p className="text-xs text-slate-500">{label}</p>
      <motion.p
        key={String(value)}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-1 text-2xl font-normal tabular-nums text-slate-900"
      >
        {value}
      </motion.p>
    </div>
  );
}

export function TypingDots() {
  return (
    <div className="flex gap-1 px-1 py-2">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="h-2 w-2 rounded-full bg-slate-400"
          animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
        />
      ))}
    </div>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <motion.p
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="rounded-2xl bg-slate-100/70 p-10 text-center text-sm text-slate-600"
    >
      {children}
    </motion.p>
  );
}

export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: EASE_STANDARD }}
      className="mb-6 flex flex-wrap items-end justify-between gap-4"
    >
      <div>
        <h1 className="text-2xl font-normal tracking-tight text-slate-900">{title}</h1>
        {description && <p className="mt-1 text-sm text-slate-600">{description}</p>}
      </div>
      {action}
    </motion.div>
  );
}

export const fieldCls =
  'h-10 w-full rounded-lg border border-slate-400 bg-white px-3 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20';
