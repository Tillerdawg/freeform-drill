import { expect, it } from 'vitest';
import { printedMeasures, printedBarsOf } from './printedBars';

// 8 written bars, bars 5–8 repeated: played 1–12 = printed 1–8, then 5–8 again.
const bars = [1, 2, 3, 4, 5, 6, 7, 8, 5, 6, 7, 8];

it('says the printed bars and which time through, where they differ from the played ones', () => {
  expect(printedMeasures(bars, '9–12')).toBe('printed m. 5–8, second time');
  expect(printedMeasures(bars, '13')).toBe(''); // past the score: nothing to say
  expect(printedMeasures(bars, '1–4')).toBe(''); // the same bars
  expect(printedMeasures(bars, '7–10')).toBe('printed m. 7–8, then m. 5–6 (second time)');
  expect(printedMeasures(bars, '10')).toBe('printed m. 6, second time');
  expect(printedMeasures(undefined, '9–12')).toBe('');
  expect(printedMeasures(bars, 'm. 9–12')).toBe('printed m. 5–8, second time');
});

it('keeps the map only when repeats moved some bars', () => {
  expect(printedBarsOf([{ written: undefined }, { written: undefined }])).toBeUndefined();
  expect(printedBarsOf([{}, {}, { written: 1 }, { written: 2 }])).toEqual([1, 2, 1, 2]);
});

it('is checked when a show file is opened', async () => {
  const { parseShow } = await import('./showFile');
  const { newShow } = await import('./show');
  const ok = { ...newShow(), printedBars: bars };
  expect(parseShow(JSON.stringify(ok)).printedBars).toEqual(bars);
  expect(() => parseShow(JSON.stringify({ ...ok, printedBars: [1, 'x'] }))).toThrow(/printed bars/);
  expect(() => parseShow(JSON.stringify({ ...ok, printedBars: [0] }))).toThrow(/printed bars/);
});
