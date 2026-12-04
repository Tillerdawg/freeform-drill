import { label, type Show } from '../engine/show';
import type { Mark } from '../engine/marks';

/**
 * What's selected, in one line for the inspector's strip: "Nothing selected", "G1 Jude Patel, Color Guard", "30 selected:
 * Flutes, Clarinets, Alto Sax, and 2 more" (by section, in the show's section order), "Platform (prop)", or the kind of markup.
 */
export function selectionLine(show: Show, selected: Set<string>, mark?: Mark, propName?: string): string {
  if (selected.size === 1) {
    const p = show.performers.find((x) => selected.has(x.id));
    if (p) return [label(show, p), p.name].filter(Boolean).join(' ') + `, ${show.sections.find((s) => s.id === p.section)?.name ?? ''}`;
  }
  if (selected.size > 1) {
    const secs = show.sections.filter((s) => show.performers.some((p) => p.section === s.id && selected.has(p.id))).map((s) => s.name);
    const named = secs.length > 3 ? [...secs.slice(0, 3), `and ${secs.length - 3} more`] : secs;
    const list = named.length > 2 ? `${named.slice(0, -1).join(', ')}, ${named.at(-1)!.startsWith('and ') ? named.at(-1) : `and ${named.at(-1)}`}` : named.join(' and ');
    return `${selected.size} selected: ${list}`;
  }
  if (mark) return mark.kind === 'text' ? 'Text note' : mark.kind === 'arrow' ? 'Arrow' : 'Drawing';
  if (propName !== undefined) return `${propName} (prop)`;
  return 'Nothing selected';
}
