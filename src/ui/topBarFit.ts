/** The top bar's right-hand buttons, left to right. */
export const TOP_ITEMS = ['share', 'export', 'find', 'help', 'view', 'support', 'theme'] as const;
export type TopItem = (typeof TOP_ITEMS)[number];
/** The order they move into **More** when the bar runs out of room, and come back in reverse. Support (Jason) is the last
 *  to go: the tip jar stays in plain sight, coffee mug and all, as long as anything can. */
export const TUCK_ORDER: readonly TopItem[] = ['theme', 'view', 'help', 'find', 'export', 'share', 'support'];

/**
 * How many of TUCK_ORDER should be in More, one step from `tucked`: one more while the bar overflows, one fewer when the
 * next one back fits in the spare room (counting the More button's room it frees when it's the last one). Widths are the
 * last measured, so a stale one costs at most a step out and back, then it's measured fresh.
 */
export function nextTucked(tucked: number, m: { overflow: boolean; room: number; gap: number; more: number; widths: Partial<Record<TopItem, number>> }): number {
  if (m.overflow) return Math.min(tucked + 1, TUCK_ORDER.length);
  if (!tucked) return 0;
  const w = m.widths[TUCK_ORDER[tucked - 1]];
  if (w === undefined) return tucked;
  const freed = tucked === 1 ? m.more + m.gap : 0;
  return m.room + freed >= w + m.gap ? tucked - 1 : tucked;
}

/** The items in More, in the bar's own order. */
export const tuckedItems = (tucked: number): TopItem[] => TOP_ITEMS.filter((k) => TUCK_ORDER.indexOf(k) < tucked);
