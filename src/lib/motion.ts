import type { Variants } from 'framer-motion';

/** Material の標準イージング（emphasized 近似） */
export const EASE_STANDARD = [0.2, 0, 0, 1] as const;

export const listContainer: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.05 } },
};

export const listItem: Variants = {
  hidden: { opacity: 0, y: 14, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.35, ease: EASE_STANDARD } },
  exit: { opacity: 0, scale: 0.96, transition: { duration: 0.2 } },
};

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: EASE_STANDARD } },
};
