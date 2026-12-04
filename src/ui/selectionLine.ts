import { label, type Show } from '../engine/show';
import type { Mark } from '../engine/marks';

/** About what one line of the sidebar's strip holds at its narrowest (14 px text). */
export const SELECTION_CHARS = 40;

/**
 * What's selected, in one line for the inspector's strip: "Nothing selected", "G1 Jude Patel, Color Guard", "30 selected:
 * Flutes, Clarinets, and 4 more" (by section, in the show's section order, as many named as fit), "Platform (prop)", or the kind of markup.
 */
export function selectionLine(show: Show, selected: Set<string>, mark?: Mark, propName?: string, max = SELECTION_CHARS): string {
  if (selected.size === 1) {
    const p = show.performers.find((x) => selected.has(x.id));
    if (p) return [label(show, p), p.name].filter(Boolean).join(' ') + `, ${show.sections.find((s) => s.id === p.section)?.name ?? ''}`;
  }
  if (selected.size > 1) {
    const secs = show.sections.filter((s) => show.performers.some((p) => p.section === s.id && selected.has(p.id))).map((s) => s.name);
    const line = (k: number) => {
      const named = secs.length > k ? [...secs.slice(0, k), `and ${secs.length - k} more`] : secs;
      const last = named.at(-1)!, tail = last.startsWith('and ') ? last : `and ${last}`; // "and 5 more" brings its own "and"
      const list = named.length > 2 ? `${named.slice(0, -1).join(', ')}, ${tail}` : named.length === 2 ? `${named[0]} ${tail}` : named[0];
      return `${selected.size} selected: ${list}`;
    };
    // At most three sections by name, and fewer if the line wouldn't fit the sidebar: it ends "and 5 more", never cut off mid-word (Jason).
    for (let k = Math.min(3, secs.length); k > 1; k--) if (line(k).length <= max) return line(k);
    return line(1);
  }
  if (mark) return mark.kind === 'text' ? 'Text note' : mark.kind === 'arrow' ? 'Arrow' : 'Drawing';
  if (propName !== undefined) return `${propName} (prop)`;
  return 'Nothing selected';
}
