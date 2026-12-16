import { motion, type HTMLMotionProps } from 'framer-motion';
import clsx from 'clsx';
import { useState, type ReactNode } from 'react';
import { EASE_STANDARD } from '../../lib/motion';

type Variant = 'filled' | 'tonal' | 'outlined' | 'ghost';

const VARIANTS: Record<Variant, string> = {
  filled: 'bg-blue-600 text-white shadow-elev1 hover:bg-blue-700 hover:shadow-elev2',
  tonal: 'bg-blue-50 text-blue-700 hover:bg-blue-100',
  outlined: 'border border-slate-300 text-slate-900 hover:bg-slate-50',
  ghost: 'text-slate-700 hover:bg-slate-100',
};

type Ripple = { id: number; x: number; y: number };

/** Material 3 のボタン（リップル・押下時の縮小つき） */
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
        'relative inline-flex h-10 shrink-0 items-center justify-center gap-2 overflow-hidden rounded-full px-5 text-sm font-medium transition-colors',
        'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-100 disabled:pointer-events-none disabled:opacity-50',
        VARIANTS[variant],
        className,
      )}
      {...props}
    >
      {ripples.map((r) => (
        <motion.span
          key={r.id}
          initial={{ scale: 0, opacity: 0.35 }}
          animate={{ scale: 8, opacity: 0 }}
          transition={{ duration: 0.6, ease: EASE_STANDARD }}
          className="pointer-events-none absolute h-6 w-6 rounded-full bg-white/50"
          style={{ left: r.x - 12, top: r.y - 12 }}
        />
      ))}
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </motion.button>
  );
}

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
        'grid h-9 w-9 shrink-0 place-items-center rounded-full text-slate-500 transition-colors hover:bg-blue-50 hover:text-blue-700',
        className,
      )}
      {...props}
    >
      {children}
    </motion.button>
  );
}

/** Material の Elevated Card（ホバーで浮き上がる） */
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
        'rounded-3xl border border-slate-200 bg-white p-5 shadow-elev1 transition-shadow hover:shadow-elev2',
        className,
      )}
      {...props}
    >
      {children}
    </motion.div>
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
        'flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-elev1 transition-shadow hover:shadow-elev2',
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

export function ProgressBar({ value, className }: { value: number; className?: string }) {
  return (
    <div className={clsx('h-2 w-full overflow-hidden rounded-full bg-slate-100', className)}>
      <motion.div
        className="h-full rounded-full bg-blue-600"
        initial={{ width: 0 }}
        animate={{ width: `${Math.min(100, Math.max(0, value))}%` }}
        transition={{ type: 'spring', stiffness: 120, damping: 20 }}
      />
    </div>
  );
}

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
      onClick={onClick}
      className={clsx(
        'h-8 shrink-0 rounded-full border px-3 text-xs font-medium transition-colors',
        selected
          ? 'border-blue-600 bg-blue-600 text-white'
          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50',
      )}
    >
      {children}
    </motion.button>
  );
}

export function Badge({ children, tone = 'blue' }: { children: ReactNode; tone?: 'blue' | 'slate' }) {
  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium',
        tone === 'blue' ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-slate-600',
      )}
    >
      {children}
    </span>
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
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{title}</h1>
        {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
      </div>
      {action}
    </motion.div>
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
        className="mt-1 text-2xl font-semibold tabular-nums text-slate-900"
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
      className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500"
    >
      {children}
    </motion.p>
  );
}

export const fieldCls =
  'h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:ring-4 focus:ring-blue-100';
