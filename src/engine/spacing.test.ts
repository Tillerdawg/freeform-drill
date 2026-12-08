import { describe, expect, it } from 'vitest';
import type { Point } from './coords';
import { newShow, type Show } from './show';
import { readForm, spacedSpots, spacingStep, suggestMode, whoMoves, type SpacingSession } from './spacing';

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

  it('small forms are not rings', () => {
    const even3 = line([0, 2, 4]);
    expect(readForm(even3, Object.keys(even3)).hole).toBeNull();
    const gap3 = line([0, 2, 6]), f3 = readForm(gap3, Object.keys(gap3));
    expect(f3.closed).toBe(false);
    for (const mode of ['slide-start', 'slide-end', 'spread'] as const) {
      const after = Object.values({ ...gap3, ...spacedSpots(gap3, f3, mode) });
      expect(new Set(after.map((p) => `${p.x},${p.y}`)).size).toBe(3); // nobody stacked
    }
    for (const n of [4, 5]) {
      const half = ring(n, 16, [], Math.PI), f = readForm(half, Object.keys(half));
      expect(f.closed).toBe(false);
      expect(f.hole).toBeNull();
    }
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
  const base = newShow(), sec = base.sections[1], L = sec.letter;
  const at = (x: number, y: number) => ({ x, y });
  // b5 and b2 hold from set 1 through set 3; b3 only through set 2
  const show: Show = { ...base, performers: [{ id: 'b5', section: sec.id, number: 5 }, { id: 'b2', section: sec.id, number: 2 }, { id: 'b3', section: sec.id, number: 3 }],
    sets: ['0', '1', '2', '3', '4'].map((name, k) => ({ id: 's' + k, name, counts: k ? 8 : 0,
      pos: k === 0 ? { b5: at(0, 20), b2: at(0, 20), b3: at(4, 20) }
        : k <= 2 ? { b5: at(-1.5, 20), b2: at(0, 22), b3: at(5, 22) }
        : k === 3 ? { b5: at(-1.5, 20), b2: at(0, 22), b3: at(9, 9) } : { b5: at(9, 9), b2: at(9, 9), b3: at(7, 7) } })) };
  const before = { b5: at(0, 20), b2: at(0, 20), b3: at(4, 20) };

  it('says how far and which way, in rank order, each with their own sets', () => {
    expect(whoMoves(show, 1, before)).toEqual([
      `${L}2: 2 steps toward the back, sets 1–3`,
      `${L}3: 2 steps toward the back and 1 toward Side 2, sets 1–2`,
      `${L}5: 1.5 steps toward Side 1, sets 1–3`,
    ]);
  });

  it('leaves out anyone who stays, and says one set when nothing carries', () => {
    expect(whoMoves(show, 3, show.sets[3].pos)).toEqual([]);
    expect(whoMoves(show, 3, { ...show.sets[3].pos, b3: at(8, 9) })).toEqual([`${L}3: 1 step toward Side 2, set 3`]);
  });
});

describe('spacingStep', () => {
  const xs = [0, 2, 4, 6, 10, 12], pos = line(xs), ids = Object.keys(pos);
  const base: Show = { ...newShow(), performers: ids.map((id, k) => ({ id, section: newShow().sections[0].id, number: k + 1 })),
    sets: [0, 1, 2].map((k) => ({ id: 's' + k, name: String(k + 1), counts: k ? 8 : 0, pos })) };
  const s: SpacingSession = { set: 1, ids, base, mode: 'spread', form: readForm(pos, ids) };

  it('keeps other edits made while it was open', () => {
    const renamed = { ...base, title: 'Renamed' };
    const next = spacingStep(renamed, s, 'spread', false);
    expect(next.title).toBe('Renamed');
    near(next.sets[1].pos.b.x, 2.4);
  });

  it('starts over from before, carrying into holds unless This set only', () => {
    const slid = spacingStep(base, s, 'slide-end', false);
    const spread = spacingStep(slid, s, 'spread', false);
    near(spread.sets[2].pos.b.x, 2.4); // carried into the hold
    expect(spread.sets[1].pos.e.x).not.toBe(slid.sets[1].pos.e.x);
    const only = spacingStep(slid, s, 'spread', true);
    near(only.sets[1].pos.b.x, 2.4);
    expect(only.sets[2].pos).toEqual(pos); // later sets as before Adjust spacing, not the slide's spots
  });
});
