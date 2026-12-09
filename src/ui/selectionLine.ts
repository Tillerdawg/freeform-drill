import { label, type Show } from '../engine/show';
import type { Mark } from '../engine/marks';

/** About what one line of the sidebar's strip holds at its narrowest (14 px text). */
export const SELECTION_CHARS = 40;

/**
 * What's selected, in one line for the inspector's strip: "Nothing selected", "G1 Jude Patel, Color Guard", "30 selected:
 * F1–4, K1–4, and 22 more" (rank codes in the show's section order, as many as fit), "Platform (prop)", or the kind of markup.
 * Pass max = Infinity for the whole list (the strip's tooltip).
 */
export function selectionLine(show: Show, selected: Set<string>, mark?: Mark, propName?: string, max = SELECTION_CHARS): string {
  if (selected.size === 1) {
    const p = show.performers.find((x) => selected.has(x.id));
    if (p) return [label(show, p), p.name].filter(Boolean).join(' ') + `, ${show.sections.find((s) => s.id === p.section)?.name ?? ''}`;
  }
  if (selected.size > 1) {
    const head = `${selected.size} selected: `;
    return head + rankList(show, selected, max - head.length);
  }
  if (mark) return mark.kind === 'text' ? 'Text note' : mark.kind === 'arrow' ? 'Arrow' : 'Drawing';
  if (propName !== undefined) return `${propName} (prop)`;
  return 'Nothing selected';
}

/**
 * Rank codes for performers, as few characters as `max` allows: "F1–4, K1–4, and 22 more". Runs of numbers in a row shrink
 * to a range, F1–4, so the small numbers over the picked dots explain themselves (Jason). Sections in the show's order; as
 * many runs as fit, then "and 39 more" (performers), never cut off mid-code, and at least one.
 */
export function rankList(show: Show, ids: Set<string>, max = Infinity): string {
  const runs: { text: string; n: number }[] = [];
  for (const sec of show.sections) {
    const nums = show.performers.filter((p) => p.section === sec.id && ids.has(p.id)).map((p) => p.number).sort((x, y) => x - y);
    for (let i = 0; i < nums.length;) {
      let j = i; while (j + 1 < nums.length && nums[j + 1] === nums[j] + 1) j++;
      runs.push({ text: j > i ? `${sec.letter}${nums[i]}–${nums[j]}` : `${sec.letter}${nums[i]}`, n: j - i + 1 }); i = j + 1;
    }
  }
  const list = (k: number) => {
    const shown = runs.slice(0, k).map((r) => r.text), rest = runs.slice(k).reduce((t, r) => t + r.n, 0);
    return !rest ? shown.join(', ') : k === 1 ? `${shown[0]} and ${rest} more` : `${shown.join(', ')}, and ${rest} more`;
  };
  for (let k = runs.length; k > 1; k--) if (list(k).length <= max) return list(k);
  return list(1);
}

/** The shape panel's first line, in drill words (Hermes review, 2026-12-09): "Shaping F1–8 into set 2 · 16 counts from set 1". */
export function shapingLine(show: Show, ids: string[], onSet: number): string {
  const who = rankList(show, new Set(ids), 24), set = show.sets[onSet];
  if (!set) return `Shaping ${who}`;
  if (onSet < 1) return `Shaping ${who} in set ${set.name}`;
  const n = set.counts;
  return `Shaping ${who} into set ${set.name} · ${n} ${n === 1 ? 'count' : 'counts'} from set ${show.sets[onSet - 1].name}`;
}
