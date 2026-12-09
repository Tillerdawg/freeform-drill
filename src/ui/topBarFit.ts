/** The top bar's right-hand buttons, left to right. */
export const TOP_ITEMS = ['share', 'export', 'find', 'help', 'view', 'support', 'theme'] as const;
export type TopItem = (typeof TOP_ITEMS)[number];
/** How the bar makes room, step by step, undone in reverse as room comes back. First the long labels shorten ("Find set or
 *  performer…" to "Find…", "Support FreeFORM" to "Support"), so a button only leaves when shorter words aren't enough.
 *  Then the buttons move into **More**: the sun/moon button first, Support (Jason) last, so the tip jar stays in plain
 *  sight, coffee mug and all, as long as anything can. */
export const TUCK_ORDER = ['labels', 'theme', 'view', 'help', 'find', 'export', 'share', 'support'] as const;
export type TuckStep = (typeof TUCK_ORDER)[number];

/**
 * How many steps of TUCK_ORDER to take, one step from `level`: one more while the bar overflows, one fewer when the last
 * step taken would fit undone in the spare room. A button's width is what it takes with the gap beside it; `labels` is
 * the extra width the long labels need. When the first button comes back, More leaves too, freeing its room. Widths are
 * the last measured, so a stale one costs at most a step out and back, then it's measured fresh.
 */
export function nextTucked(level: number, m: { overflow: boolean; room: number; gap: number; more: number; widths: Partial<Record<TuckStep, number>> }): number {
  if (m.overflow) return Math.min(level + 1, TUCK_ORDER.length);
  if (!level) return 0;
  const step = TUCK_ORDER[level - 1], w = m.widths[step];
  if (w === undefined) return level;
  const need = step === 'labels' ? w : w + m.gap, freed = level === 2 ? m.more + m.gap : 0;
  return m.room + freed >= need ? level - 1 : level;
}

/** The buttons in More at this level, in the bar's own order. */
export const tuckedItems = (level: number): TopItem[] => TOP_ITEMS.filter((k) => (TUCK_ORDER as readonly string[]).indexOf(k) < level);
