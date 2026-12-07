// Named groups: a name for a selection the writer picks again and again ("Battery", "Front arc", "Winds"). A group holds
// whole sections, single performers, or both, so groups can overlap: Winds can hold the Brass and Woodwind sections while
// Brass holds just the Brass. A whole section stays whole: a trumpet added later is in every group that holds Trumpets.
import { MAX_NAME, newId, type Show } from './show';

export interface Group { id: string; name: string; sections?: string[]; performers?: string[] }
export const MAX_GROUPS = 100;

/** Who's in a group: everyone in its sections, plus its own performers. Ids no longer in the show are skipped. */
export function groupMembers(show: Show, g: Group): string[] {
  const secs = new Set(g.sections), own = new Set(g.performers);
  return show.performers.filter((p) => secs.has(p.section) || own.has(p.id)).map((p) => p.id);
}

/** A group from a selection: any section with everyone in it is held whole; the rest are held one by one. */
export function groupFrom(show: Show, ids: Iterable<string>, name: string): Group {
  const picked = new Set(ids);
  const whole = show.sections.filter((s) => { const ps = show.performers.filter((p) => p.section === s.id); return ps.length > 0 && ps.every((p) => picked.has(p.id)); }).map((s) => s.id);
  const inWhole = new Set(whole);
  const performers = show.performers.filter((p) => picked.has(p.id) && !inWhole.has(p.section)).map((p) => p.id);
  return { id: newId('g'), name, ...(whole.length ? { sections: whole } : {}), ...(performers.length ? { performers } : {}) };
}

/** Held by section letters (not one show's ids), for a new show's starting groups: only groups of whole sections. */
export type StartingGroup = { name: string; letters: string[] };
export function startingGroupOf(show: Show, g: Group): StartingGroup | null {
  if (g.performers?.length || !g.sections?.length) return null;
  const letters = g.sections.flatMap((id) => show.sections.find((s) => s.id === id)?.letter ?? []);
  return letters.length ? { name: g.name, letters } : null;
}
/** Every new show starts with these (Jason), on FreeFORM's starting letters, until the writer changes the list. */
export const DEFAULT_GROUPS: StartingGroup[] = [
  { name: 'Woodwinds', letters: ['F', 'K', 'A', 'X'] }, { name: 'Brass', letters: ['P', 'H', 'N', 'E', 'T'] },
  { name: 'Battery', letters: ['S', 'Q', 'B', 'C'] }, { name: 'Color Guard', letters: ['G'] },
];
/** Starting groups for a new show, on its own section ids. A letter the show doesn't have is left out. */
export function groupsFromStarting(show: Show, list: StartingGroup[]): Group[] {
  return list.flatMap(({ name, letters }) => {
    const sections = letters.flatMap((l) => show.sections.find((s) => s.letter.trim().toUpperCase() === l.trim().toUpperCase())?.id ?? []);
    return sections.length ? [{ id: newId('g'), name, sections }] : [];
  });
}
export function validStartingGroups(x: unknown): StartingGroup[] {
  if (!Array.isArray(x)) return [];
  return x.filter((g) => typeof g?.name === 'string' && g.name.trim() && g.name.length <= MAX_NAME && Array.isArray(g.letters) && g.letters.length <= 100
    && g.letters.every((l: unknown) => typeof l === 'string' && l.length <= 8)).slice(0, MAX_GROUPS);
}
