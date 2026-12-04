import { expect, test } from 'vitest';
import { sampleShow } from '../engine/sample';
import { label } from '../engine/show';
import { SELECTION_CHARS, selectionLine } from './selectionLine';

const show = sampleShow();
const ids = (n: number, keep = (_: string) => true) => new Set(show.performers.filter((p) => keep(p.section)).slice(0, n).map((p) => p.id));

test('nothing, one performer, a prop, and markup', () => {
  expect(selectionLine(show, new Set())).toBe('Nothing selected');
  const p = show.performers.find((x) => x.name)!, sec = show.sections.find((s) => s.id === p.section)!.name;
  expect(selectionLine(show, new Set([p.id]))).toBe(`${label(show, p)} ${p.name}, ${sec}`);
  expect(selectionLine(show, new Set(), undefined, 'Platform')).toBe('Platform (prop)');
  expect(selectionLine(show, new Set(), { id: 'm', kind: 'ink', pts: [] })).toBe('Drawing');
});

test('several performers: the count, then their sections in order, at most three named', () => {
  const [a, b] = show.sections;
  const two = new Set(show.performers.filter((p) => p.section === a.id || p.section === b.id).map((p) => p.id));
  expect(selectionLine(show, two)).toBe(`${two.size} selected: ${a.name} and ${b.name}`);
  const all = ids(show.performers.length);
  const n = show.sections.filter((s) => show.performers.some((p) => p.section === s.id)).length;
  expect(selectionLine(show, all, undefined, undefined, 200)).toBe(`${all.size} selected: ${show.sections.slice(0, 3).map((s) => s.name).join(', ')}, and ${n - 3} more`);
});

test('a long list names fewer sections so the line fits, and always ends "and N more"', () => {
  const all = ids(show.performers.length);
  const line = selectionLine(show, all);
  expect(line.length).toBeLessThanOrEqual(SELECTION_CHARS);
  expect(line).toMatch(/^\d+ selected: .+ and \d+ more$/);
  expect(selectionLine(show, all, undefined, undefined, 1)).toMatch(new RegExp(`^${all.size} selected: ${show.sections[0].name} and \\d+ more$`)); // never fewer than one name
});
