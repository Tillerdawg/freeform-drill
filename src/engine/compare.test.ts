import { expect, it } from 'vitest';
import { compareShows, movedSince } from './compare';
import { newShow, type Show } from './show';
import { versionsToDrop } from './versions';

const base = newShow(), sec = base.sections[0], L = sec.letter;
const p = (n: number) => ({ id: 'p' + n, section: sec.id, number: n });
const set = (id: string, name: string, counts: number, pos: Record<string, { x: number; y: number }>) => ({ id, name, counts, pos });
const then: Show = { ...base, performers: [p(1), p(2), p(3)],
  sets: [set('a', '1', 0, { p1: { x: 0, y: 20 }, p2: { x: 2, y: 20 }, p3: { x: 4, y: 20 } }), set('b', '2', 16, { p1: { x: 0, y: 30 }, p2: { x: 2, y: 30 }, p3: { x: 4, y: 30 } }), set('c', '3', 8, {})] };
const now: Show = { ...then, performers: [p(1), p(2), p(4)],
  sets: [set('a', '1', 0, { p1: { x: 0, y: 20 }, p2: { x: 2, y: 20 }, p4: { x: 6, y: 20 } }), set('b', '2', 12, { p1: { x: 1, y: 30 }, p2: { x: 2, y: 30 }, p4: { x: 6, y: 30 } }), set('d', '2A', 8, {})] };

it('says what is different between an earlier version and now, in plain words', () => {
  expect(compareShows(then, now)).toEqual([
    `Performers: ${L}4 added since; ${L}3 gone since.`,
    'Sets: 2A added since; 3 gone since.',
    'Counts changed in set 2.',
    'Spots differ in set 2.',
  ]);
  expect(compareShows(then, then)).toEqual(['Nothing is different from now.']);
});

it('finds who stands somewhere else in a set, matched by the set itself', () => {
  expect([...movedSince(then, now, 'b')]).toEqual(['p1']);
  expect([...movedSince(then, now, 'c')]).toEqual([]);
});

it('never drops a named checkpoint, and checkpoints leave room for the usual versions', () => {
  const now0 = Date.UTC(2026, 11, 8, 12), mins = (m: number) => now0 - m * 60_000;
  const times = Array.from({ length: 25 }, (_, k) => mins(k * 11)), named = new Set([mins(24 * 11)]);
  const drop = versionsToDrop(times, now0, named);
  expect(drop).not.toContain(mins(24 * 11));
  expect(times.filter((t) => !drop.includes(t) && !named.has(t))).toHaveLength(20);
});
