import { describe, expect, it } from 'vitest';
import type { Point } from './coords';
import { newShow, type Show } from './show';
import { readForm, spacedSpots, suggestMode, whoMoves } from './spacing';

const line = (xs: number[], y = 20): Record<string, Point> => Object.fromEntries(xs.map((x, k) => [String.fromCharCode(97 + k), { x, y }]));
const shuffled = (pos: Record<string, Point>) => Object.keys(pos).reverse().sort((a, b) => (a.charCodeAt(0) * 7) % 5 - (b.charCodeAt(0) * 7) % 5);
const near = (a: number, b: number, tol = 0.01) => expect(Math.abs(a - b)).toBeLessThanOrEqual(tol);
const ring = (n: number, r: number, skip: number[] = [], arc = 2 * Math.PI) => {
  const out: Record<string, Point> = {};
  for (let k = 0; k < n; k++) if (!skip.includes(k)) out[`r${k}`] = { x: r * Math.cos((arc * k) / (arc === 2 * Math.PI ? n : n - 1)), y: 40 + r * Math.sin((arc * k) / (arc === 2 * Math.PI ? n : n - 1)) };
  return out;
};

describe('readForm', () => {
  it('orders a line and finds its hole', () => {
    const pos = line([0, 2, 4, 6, 10, 12]);
    const f = readForm(pos, shuffled(pos));
    const xs = f.order.map((id) => pos[id].x);
    expect(xs[0] < xs[5] ? xs : [...xs].reverse()).toEqual([0, 2, 4, 6, 10, 12]);
    expect(f.closed).toBe(false);
    expect(f.hole).not.toBeNull();
    expect([pos[f.order[f.hole!]].x, pos[f.order[f.hole! + 1]].x].sort((a, b) => a - b)).toEqual([6, 10]);
    expect(f.missing).toBe(1);
    near(f.usual, 2);
  });

  it('no hole', () => {
    const pos = line([0, 2, 4, 6]);
    const f = readForm(pos, Object.keys(pos));
    expect(f.hole).toBeNull();
    expect(spacedSpots(pos, f, 'spread')).toEqual({});
  });

  it('two missing', () => {
    const pos = line([0, 2, 4, 10, 12]);
    expect(readForm(pos, Object.keys(pos)).missing).toBe(2);
  });

  it('closed form', () => {
    const pos = ring(12, 16, [3]);
    const f = readForm(pos, Object.keys(pos));
    expect(f.closed).toBe(true);
    expect(f.hole).not.toBeNull();
    expect(suggestMode(f)).toBe('spread');
  });
});

describe('spacedSpots', () => {
  const pos = line([0, 2, 4, 6, 10, 12]);
  const f = readForm(pos, Object.keys(pos)); // a..f in x order: order runs a→f or f→a
  const endAt = (x: number) => (pos[f.order[0]].x === x ? 'slide-start' : 'slide-end');

  it('slide moves only the picked side, one spot over', () => {
    const right = spacedSpots(pos, f, endAt(12));
    expect(Object.keys(right).sort()).toEqual(['e', 'f']);
    expect([right.e.x, right.f.x]).toEqual([8, 10]);
    const left = spacedSpots(pos, f, endAt(0));
    expect(Object.keys(left).sort()).toEqual(['a', 'b', 'c', 'd']);
    expect(['a', 'b', 'c', 'd'].map((id) => left[id].x)).toEqual([2, 4, 6, 8]);
    for (const id of Object.keys(left)) near(left[id].y, 20);
  });

  it('slide closes a two-spot hole by two', () => {
    const p2 = line([0, 2, 4, 10, 12]);
    const f2 = readForm(p2, Object.keys(p2));
    const right = spacedSpots(p2, f2, p2[f2.order[0]].x === 12 ? 'slide-start' : 'slide-end');
    expect([right.d.x, right.e.x]).toEqual([6, 8]);
  });

  it('spread keeps the ends and evens the rest', () => {
    const s = spacedSpots(pos, f, 'spread');
    expect(s.a).toBeUndefined();
    expect(s.f).toBeUndefined();
    ['b', 'c', 'd', 'e'].forEach((id, k) => near(s[id].x, (12 / 5) * (k + 1)));
  });

  it('spread follows a curve', () => {
    const half = ring(9, 16, [4], Math.PI);
    const fh = readForm(half, Object.keys(half));
    const s = { ...half, ...spacedSpots(half, fh, 'spread') };
    for (const p of Object.values(s)) near(Math.hypot(p.x, p.y - 40), 16, 0.15);
  });

  it('spread evens a closed form around, keeping the one opposite the hole', () => {
    const pos = ring(12, 16, [3]);
    const fc = readForm(pos, Object.keys(pos));
    const moved = spacedSpots(pos, fc, 'spread'), s = { ...pos, ...moved };
    expect(moved.r9).toBeUndefined(); // opposite the missing r3
    const pts = fc.order.map((id) => s[id]);
    const gaps = pts.map((p, k) => Math.hypot(pts[(k + 1) % pts.length].x - p.x, pts[(k + 1) % pts.length].y - p.y));
    for (const g of gaps) near(g, gaps[0], 0.15);
  });
});

describe('suggestMode', () => {
  it('slides the short side when the hole is near an end, spreads in the middle', () => {
    const nearEnd = line([0, 2, 4, 6, 8, 10, 12, 16, 18]);
    const f = readForm(nearEnd, Object.keys(nearEnd));
    expect(suggestMode(f)).toBe(nearEnd[f.order[0]].x === 18 ? 'slide-start' : 'slide-end');
    const mid = line([0, 2, 4, 8, 10, 12]);
    expect(suggestMode(readForm(mid, Object.keys(mid)))).toBe('spread');
  });
});

describe('whoMoves', () => {
  const show: Show = (() => {
    const s = newShow();
    const sec = s.sections[1];
    return { ...s, performers: [{ id: 'b5', section: sec.id, number: 5 }, { id: 'b2', section: sec.id, number: 2 }, { id: 'b3', section: sec.id, number: 3 }] };
  })();
  const L = show.sections[1].letter;

  it('says how far and which way, in rank order', () => {
    const before = { b5: { x: 0, y: 20 }, b2: { x: 0, y: 20 }, b3: { x: 4, y: 20 } };
    const after = { b5: { x: -1.5, y: 20 }, b2: { x: 0, y: 22 }, b3: { x: 5, y: 22 } };
    expect(whoMoves(show, 1, before, after, 'sets 8–11')).toEqual([
      `${L}2: 2 steps toward the back, sets 8–11`,
      `${L}3: 2 steps toward the back and 1 toward Side 2, sets 8–11`,
      `${L}5: 1.5 steps toward Side 1, sets 8–11`,
    ]);
  });

  it('leaves out anyone who stays', () => {
    expect(whoMoves(show, 1, { b5: { x: 0, y: 20 } }, { b5: { x: 0, y: 20 } }, 'set 3')).toEqual([]);
  });
});
