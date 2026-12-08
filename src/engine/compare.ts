// Compare before restoring (2026-12-08, from the 2026-12-07 review): what an earlier version has that the show now doesn't.
// Sets and performers are matched by their ids, so a renamed set or a renumbered performer is still the same one.
import { label, type Show } from './show';

const list = (xs: string[]) => (xs.length < 3 ? xs.join(' and ') : `${xs.slice(0, -1).join(', ')}, and ${xs.at(-1)}`);
const setWord = (names: string[]) => `${names.length === 1 ? 'set' : 'sets'} ${list(names)}`;
const same = (a?: { x: number; y: number }, b?: { x: number; y: number }) => !a === !b && (!a || (a.x === b!.x && a.y === b!.y));

/** The performers whose spot in the set with this id differs between the two shows (only those in both). */
export function movedSince(then: Show, now: Show, setId: string): Set<string> {
  const a = then.sets.find((s) => s.id === setId)?.pos, b = now.sets.find((s) => s.id === setId)?.pos;
  if (!a || !b) return new Set();
  return new Set(Object.keys(a).filter((id) => id in b && !same(a[id], b[id])));
}

/** A few lines on what differs between an earlier version (`then`) and the show now. */
export function compareShows(then: Show, now: Show): string[] {
  const out: string[] = [];
  const both = <T extends { id: string }>(a: T[], b: T[]) => ({ added: b.filter((x) => !a.some((y) => y.id === x.id)), gone: a.filter((x) => !b.some((y) => y.id === x.id)) });
  const changes = (added: string[], gone: string[]) => [added.length && `${list(added)} added since`, gone.length && `${list(gone)} gone since`].filter(Boolean).join('; ');
  const p = both(then.performers, now.performers);
  if (p.added.length || p.gone.length) out.push(`Performers: ${changes(p.added.map((x) => label(now, x)), p.gone.map((x) => label(then, x)))}.`);
  const s = both(then.sets, now.sets);
  if (s.added.length || s.gone.length) out.push(`Sets: ${changes(s.added.map((x) => x.name), s.gone.map((x) => x.name))}.`);
  const kept = now.sets.filter((x) => then.sets.some((y) => y.id === x.id)), was = (id: string) => then.sets.find((y) => y.id === id)!;
  const counts = kept.filter((x) => x.counts !== was(x.id).counts).map((x) => x.name);
  if (counts.length) out.push(`Counts changed in ${setWord(counts)}.`);
  const spots = kept.filter((x) => movedSince(then, now, x.id).size).map((x) => x.name);
  if (spots.length) out.push(`Spots differ in ${setWord(spots)}.`);
  if (then.title !== now.title) out.push(`The title was "${then.title}".`);
  return out.length ? out : ['Nothing is different from now.'];
}
