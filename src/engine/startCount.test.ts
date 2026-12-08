import { expect, it } from 'vitest';
import { landOn, newShow, setStarts, type Show } from './show';

const show: Show = { ...newShow(), sets: [0, 16, 8, 8].map((counts, k) => ({ id: 's' + k, name: String(k + 1), counts, pos: {} })) }; // lands on 0, 16, 24, 32

it('moves a set to land on a typed count, shifting the later sets', () => {
  expect(setStarts(landOn(show, 2, 28, true))).toEqual([0, 16, 28, 36]);
});

it('or keeps the later sets where they are, taking the counts from the next move', () => {
  expect(setStarts(landOn(show, 2, 28, false))).toEqual([0, 16, 28, 32]);
  expect(setStarts(landOn(show, 3, 40, false))).toEqual([0, 16, 24, 40]); // the last set has nothing after it to keep
});

it('keeps every move at least one count, and leaves the opening set at 0', () => {
  expect(setStarts(landOn(show, 2, 10, true))).toEqual([0, 16, 17, 25]);
  expect(setStarts(landOn(show, 2, 40, false))).toEqual([0, 16, 31, 32]);
  expect(landOn(show, 0, 5, true)).toBe(show);
});
