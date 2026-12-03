import { describe, expect, it } from 'vitest';
import { fitClearOfBox, fitView, toScreen, toWorld } from './drawField';

it('screen <-> world round-trips, front sideline at the bottom', () => {
  const v = fitView(1000, 500);
  const p = { x: -20, y: 30 };
  const s = toScreen(v, p);
  const back = toWorld(v, s.x, s.y);
  expect(back.x).toBeCloseTo(p.x);
  expect(back.y).toBeCloseTo(p.y);
  expect(toScreen(v, { x: 0, y: 0 }).y).toBeGreaterThan(toScreen(v, { x: 0, y: 50 }).y);
  expect(toScreen(v, { x: -10, y: 0 }).x).toBeLessThan(toScreen(v, { x: 10, y: 0 }).x); // Side 1 on the left
});

describe('fitClearOfBox', () => {
  const below = (v: { scale: number; oy: number }) => v.oy - (84 / 2 + 8) * v.scale; // the top of the drawn field (yard numbers included)
  it('changes nothing when the box sits beside the numbers (a wide window)', () => {
    expect(fitClearOfBox(2000, 600, 'highSchool', 64, 240)).toEqual(fitView(2000, 600));
  });
  it('slides the field down when there is room above and below', () => {
    const v = fitClearOfBox(1000, 900, 'highSchool', 64, 240);
    expect(v.scale).toBe(fitView(1000, 900).scale);
    expect(below(v)).toBeGreaterThanOrEqual(64 - 1e-9);
  });
  it('fits the field under the box when there is no room to slide and the box covers the far 10', () => {
    const v = fitClearOfBox(1100, 560, 'highSchool', 64, 240);
    expect(v.scale).toBeLessThan(fitView(1100, 560).scale);
    expect(below(v)).toBeGreaterThanOrEqual(64 - 1e-9);
  });
});
