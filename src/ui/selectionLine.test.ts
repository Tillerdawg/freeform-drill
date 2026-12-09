import { expect, test } from 'vitest';
import { sampleShow } from '../engine/sample';
import { label } from '../engine/show';
import { SELECTION_CHARS, selectionLine, shapingLine } from './selectionLine';

const show = sampleShow();
const ids = (n: number, keep = (_: string) => true) => new Set(show.performers.filter((p) => keep(p.section)).slice(0, n).map((p) => p.id));

test('nothing, one performer, a prop, and markup', () => {
  expect(selectionLine(show, new Set())).toBe('Nothing selected');
  const p = show.performers.find((x) => x.name)!, sec = show.sections.find((s) => s.id === p.section)!.name;
  expect(selectionLine(show, new Set([p.id]))).toBe(`${label(show, p)} ${p.name}, ${sec}`);
  expect(selectionLine(show, new Set(), undefined, 'Platform')).toBe('Platform (prop)');
  expect(selectionLine(show, new Set(), { id: 'm', kind: 'ink', pts: [] })).toBe('Drawing');
});

const of = (sec: number, nums?: number[]) => show.performers.filter((p) => p.section === show.sections[sec].id && (!nums || nums.includes(p.number)));
const set = (...groups: { id: string }[][]) => new Set(groups.flat().map((p) => p.id));

test('several performers: the count, then rank codes, runs in a row shrunk to a range', () => {
  const [a, b] = show.sections, fa = of(0), fb = of(1);
  expect(fa.map((p) => p.number)).toEqual([1, 2, 3, 4]); // the sample's four flutes
  expect(selectionLine(show, set(fa))).toBe(`4 selected: ${a.letter}1–4`);
  expect(selectionLine(show, set(of(0, [1, 3, 4])))).toBe(`3 selected: ${a.letter}1, ${a.letter}3–4`); // a gap splits the run
  expect(selectionLine(show, set(fa, fb))).toBe(`${fa.length + fb.length} selected: ${a.letter}1–4, ${b.letter}1–${fb.length}`);
});

test('a long list shows as many codes as fit, then how many performers are left', () => {
  const all = new Set(show.performers.map((p) => p.id)), f = show.sections[0].letter;
  const line = selectionLine(show, all);
  expect(line.length).toBeLessThanOrEqual(SELECTION_CHARS);
  expect(line).toMatch(/^47 selected: .+, and \d+ more$/);
  expect(selectionLine(show, all, undefined, undefined, 1)).toBe(`47 selected: ${f}1–4 and 43 more`); // never fewer than one code
  const whole = selectionLine(show, all, undefined, undefined, Infinity); // the tooltip: everyone
  expect(whole).not.toMatch(/more$/);
  expect(whole.split(': ')[1].split(', ').length).toBe(13);
});

test('the shape panel says what is being shaped, in drill words', () => {
  const a = show.sections[0].letter, fa = of(0).map((p) => p.id), at = show.sets.findIndex((s, i) => i > 0 && s.counts > 1);
  expect(shapingLine(show, fa, at)).toBe(`Shaping ${a}1–4 into set ${show.sets[at].name} · ${show.sets[at].counts} counts from set ${show.sets[at - 1].name}`);
  expect(shapingLine(show, fa, 0)).toBe(`Shaping ${a}1–4 in set ${show.sets[0].name}`);
  expect(shapingLine(show, show.performers.map((p) => p.id), at)).toMatch(/^Shaping .+ and \d+ more into set /); // long lists stay one line
});
