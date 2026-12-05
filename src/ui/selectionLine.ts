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
    // Rank codes, not section names (Jason): runs of numbers in a row shrink to a range, F1–4, so the small numbers over the
    // picked dots explain themselves. Sections in the show's order; as many runs as fit, then "and 39 more" (performers).
    const runs: { text: string; n: number }[] = [];
    for (const sec of show.sections) {
      const nums = show.performers.filter((p) => p.section === sec.id && selected.has(p.id)).map((p) => p.number).sort((x, y) => x - y);
      for (let i = 0; i < nums.length;) {
        let j = i; while (j + 1 < nums.length && nums[j + 1] === nums[j] + 1) j++;
        runs.push({ text: j > i ? `${sec.letter}${nums[i]}–${nums[j]}` : `${sec.letter}${nums[i]}`, n: j - i + 1 }); i = j + 1;
      }
    }
    const line = (k: number) => {
      const shown = runs.slice(0, k).map((r) => r.text), rest = runs.slice(k).reduce((t, r) => t + r.n, 0);
      const list = !rest ? shown.join(', ') : k === 1 ? `${shown[0]} and ${rest} more` : `${shown.join(', ')}, and ${rest} more`;
      return `${selected.size} selected: ${list}`;
    };
    // Never cut off mid-code: fewer runs until the line fits the sidebar, and at least one (Jason).
    for (let k = runs.length; k > 1; k--) if (line(k).length <= max) return line(k);
    return line(1);
  }
  if (mark) return mark.kind === 'text' ? 'Text note' : mark.kind === 'arrow' ? 'Arrow' : 'Drawing';
  if (propName !== undefined) return `${propName} (prop)`;
  return 'Nothing selected';
}
