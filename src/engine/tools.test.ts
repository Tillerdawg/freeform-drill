import { expect, it } from 'vitest';
import { findTools } from './tools';

const first = (q: string) => findTools(q)[0]?.name;

it('finds tools by the drill words a writer would use', () => {
  expect(first('gate turn')).toBe('Rotate around a performer');
  expect(first('print charts')).toBe('Print charts and dot sheets');
  expect(first('page')).toBe('Add a set');
  expect(first('counter march')).toBe('Counter-march');
  expect(first('close the hole')).toBe('Adjust spacing');
  expect(first('publish')).toBe('Share with performers');
});

it('lists nothing for an empty search, and says where each tool lives', () => {
  expect(findTools('  ')).toEqual([]);
  for (const t of findTools('a')) expect(t.where.length).toBeGreaterThan(3);
});
