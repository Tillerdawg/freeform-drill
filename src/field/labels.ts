// Readable dot labels: each label takes the first side (above, below, right, left, then the diagonals) where it covers no other dot
// and no label already placed; if every side is taken it's hidden (zooming in spreads the dots and brings it back).
// A dot on a curve (an arc, a circle, the bend of an S) tries only the outer half: the side facing out of the curve,
// then the sides nearest it. So a whole arc's numbers sit on its outside instead of scattering between neighbors. A
// number that doesn't fit right beside its dot moves further out, still outside, with a leader line back to it (Jason,
// 2026-12-02), rather than landing inside the arc by someone else's dot.
// A side pinned by the drill writer is the only side that label tries; it may cover a dot (a deliberate choice), but
// never another label, so text stays readable: if it would, it's hidden like any other.
// With `always` (printed charts, where you can't zoom), nobody's label is dropped: a label that doesn't fit beside its
// dot moves out, one label-height at a time (its own side first), and gets a leader line back to the dot, as in Pyware.

import type { Point } from '../engine/coords';
import type { LabelSide } from '../engine/show';

export interface LabelItem {
  x: number; y: number; // dot center, in the same units as w, h, r
  w: number; h: number; // label box
  r: number; // dot radius
  pin?: LabelSide;
  first?: boolean; // placed before the others (e.g. selected performers)
}

type Side = Exclude<LabelSide, 'hidden'>;
const AUTO: Side[] = ['above', 'below', 'right', 'left', 'above-right', 'above-left', 'below-right', 'below-left'];
/** Screen direction of each side (y down). */
const DIR: Record<Side, [number, number]> = {
  above: [0, -1], 'above-right': [1, -1], right: [1, 0], 'below-right': [1, 1],
  below: [0, 1], 'below-left': [-1, 1], left: [-1, 0], 'above-left': [-1, -1],
};
const TURNED: Record<Side, Side> = {
  above: 'below', 'above-right': 'below-left', right: 'left', 'below-right': 'above-left',
  below: 'above', 'below-left': 'above-right', left: 'right', 'above-left': 'below-right',
};
/** A side as it appears on a field turned around (Facing front): above becomes below, left becomes right. */
export const turned = (s: LabelSide): LabelSide => (s === 'hidden' ? s : TURNED[s]);

export type LabelSpot = { x: number; y: number; leader?: true };
const REACH = 8; // in always mode, how many label-heights out a label may move before it's drawn where it overlaps

/** Center of each label's box (leader: moved out, so draw a line to the dot), or null when it's hidden. Same order as `items`. */
export function placeLabels(items: LabelItem[], gap = 2, always = false): (LabelSpot | null)[] {
  const spot = (it: LabelItem, side: Side, out = 0) => {
    const [sx, sy] = DIR[side], d = (it.r + gap + out) * (sx && sy ? Math.SQRT1_2 : 1);
    return { x: it.x + sx * (d + it.w / 2), y: it.y + sy * (d + it.h / 2) };
  };
  let placed: { x: number; y: number; w: number; h: number }[] = [];
  // shortcut: checks every dot and label (n² per frame); fine for a few hundred performers, add a grid beyond that.
  const clearOfLabels = (c: { x: number; y: number }, it: LabelItem) =>
    placed.every((p) => Math.abs(p.x - c.x) >= (p.w + it.w) / 2 || Math.abs(p.y - c.y) >= (p.h + it.h) / 2);
  const clear = (c: { x: number; y: number }, it: LabelItem, self: number) =>
    items.every((o, j) => j === self || Math.abs(o.x - c.x) >= o.r + it.w / 2 || Math.abs(o.y - c.y) >= o.r + it.h / 2) &&
    placed.every((p) => Math.abs(p.x - c.x) >= (p.w + it.w) / 2 || Math.abs(p.y - c.y) >= (p.h + it.h) / 2);

  const order = items.map((_, i) => i).sort((a, b) => rank(items[a]) - rank(items[b]) || a - b);
  const sidesFor = (i: number): Side[] => { const o = outward(items, i); return o ? byNearness(o) : AUTO; };
  // Crowded curve dots (a neighbor closer than a label is wide), in order around the curve. If any of their numbers
  // would be hidden (no room beside its dot or one row out), every other one goes a row further out with a leader line,
  // so the numbers make two staggered rows outside the curve and more of them show (Jason, 2026-12-02). If they all
  // show, nothing moves: a few leader lines beat one for every other dot.
  const crowded = items.map((it, i) => ({ i, a: curveAngle(items, i), close: items.some((o, j) => j !== i && Math.hypot(o.x - it.x, o.y - it.y) < it.w + 2 * it.r) }))
    .filter((x) => x.a !== null && x.close).sort((p, q) => p.a! - q.a!);
  const plain = place(new Set());
  if (crowded.every(({ i }) => plain[i])) return plain;
  // shortcut: one decision for the whole field, so a roomy arc staggers too when another arc is crowded; per curve if that shows.
  return place(new Set(crowded.filter((_, k) => k % 2).map((x) => x.i)));

  function place(outer: Set<number>): (LabelSpot | null)[] {
    placed = [];
    const out: (LabelSpot | null)[] = items.map(() => null);
    for (const i of order) {
      const it = items[i];
      if (it.pin === 'hidden') continue;
      const auto = it.pin ? AUTO : sidesFor(i);
      // Beside the dot, or (on a curve) one label-height further out, still outside, with a leader line. Any further
      // crowds out the next form's labels.
      const beside = () => auto.map((s) => spot(it, s)).find((q) => clear(q, it, i));
      const further = (): LabelSpot | undefined => { const f = auto.map((s) => spot(it, s, it.h)).find((q) => clear(q, it, i)); return f && { ...f, leader: true }; };
      const curve = !it.pin && auto !== AUTO;
      let c: LabelSpot | undefined = it.pin ? [spot(it, it.pin)].find((q) => clearOfLabels(q, it))
        : outer.has(i) ? further() ?? beside() : beside() ?? (curve ? further() : undefined);
      if (!c && always) {
        const sides = it.pin ? [it.pin, ...AUTO.filter((s) => s !== it.pin)] : [...auto, ...AUTO.filter((s) => !auto.includes(s))]; // paper: every side, outside first
        c = sides.map((s) => spot(it, s)).find((q) => clear(q, it, i)); // another side, right beside the dot
        for (let k = 1; !c && k <= REACH; k++) {
          const far = sides.map((s) => spot(it, s, k * it.h)).find((q) => clear(q, it, i));
          if (far) c = { ...far, leader: true };
        }
        c ??= spot(it, it.pin ?? 'above'); // nowhere free: still shown, overlapping
      }
      if (!c) continue;
      out[i] = c;
      placed.push({ ...c, w: it.w, h: it.h });
    }
    return out;
  }
}

const rank = (it: LabelItem) => (it.first ? 0 : it.pin ? 1 : 2);

/** The 8 sides going around, on screen (y down): a side's neighbors in this ring are the sides nearest it. */
const RING: Side[] = ['right', 'below-right', 'below', 'below-left', 'left', 'above-left', 'above', 'above-right'];
/** The outer half of the sides around `s`: it first, then the ones nearest it, out to 90° (ties: AUTO's order). */
const byNearness = (s: Side): Side[] => {
  const at = RING.indexOf(s), far = (x: Side) => { const d = Math.abs(RING.indexOf(x) - at); return Math.min(d, 8 - d); };
  return AUTO.filter((x) => far(x) <= 2).sort((a, b) => far(a) - far(b));
};
/**
 * The side facing out of the curve a dot sits on, or null. Its two nearest neighbors (close: within a few label heights)
 * must run along a line through it: one on each side (the middle of an arc), or both the same way (an arc's end), not
 * off at an angle like a corner. Then a circle is fitted to it and its nearest few neighbors (one small triple is too
 * bumpy: spots are rounded to quarter steps), and the label goes away from the center. If those dots don't actually lie
 * on the circle (two rows, a block), or it's a straight line, a corner, or a dot on its own: null, the usual order.
 */
function curveAngle(items: LabelItem[], i: number): number | null {
  const c = curveCenter(items, i);
  return c && Math.atan2(items[i].y - c.y, items[i].x - c.x);
}
function outward(items: LabelItem[], i: number): Side | null {
  const p = items[i], c = curveCenter(items, i);
  return c && RING[(Math.round(Math.atan2(p.y - c.y, p.x - c.x) / (Math.PI / 4)) + 8) % 8];
}
function curveCenter(items: LabelItem[], i: number): Point | null {
  const p = items[i], reach = 4 * Math.max(p.w, p.h) + 2 * p.r;
  const near = items.map((q, j) => ({ q, d: Math.hypot(q.x - p.x, q.y - p.y), j })).filter((n) => n.j !== i && n.d > 0 && n.d <= reach)
    .sort((a, b) => a.d - b.d).slice(0, 6);
  if (near.length < 2) return null;
  const [a, b] = [near[0].q, near[1].q];
  const cos = ((a.x - p.x) * (b.x - p.x) + (a.y - p.y) * (b.y - p.y)) / (near[0].d * near[1].d);
  if (cos > -0.5 && cos < 0.85) return null; // off at an angle (a corner, a cluster), not along a curve
  const pts = [p, ...near.map((n) => n.q)], c = fitCircle(pts);
  if (!c) return null; // straight
  const R = pts.reduce((s, q) => s + Math.hypot(q.x - c.x, q.y - c.y), 0) / pts.length;
  if (pts.some((q) => Math.abs(Math.hypot(q.x - c.x, q.y - c.y) - R) > 0.35 * near[0].d)) return null; // not one curve
  return c;
}

/**
 * Label sides pointing into (or out of) the curve each dot sits on: the circle through the dot and its two nearest
 * neighbors in the group gives the local center, so arcs, circles and S-curves all work. A dot whose neighbors are in a
 * straight line uses the circle that best fits the whole group. null = no curve there (a straight line).
 */
export function curveSides(pts: Point[], outside: boolean): (LabelSide | null)[] {
  const all = fitCircle(pts);
  return pts.map((p, i) => {
    const near = pts.map((q, j) => ({ j, d: Math.hypot(q.x - p.x, q.y - p.y) })).filter((n) => n.j !== i).sort((a, b) => a.d - b.d);
    const c = (near.length >= 2 && circleThrough(p, pts[near[0].j], pts[near[1].j])) || all;
    if (!c) return null;
    const vx = (c.x - p.x) * (outside ? -1 : 1), vy = (c.y - p.y) * (outside ? -1 : 1);
    if (!vx && !vy) return null;
    // Field y points to the back sideline (screen up), so "above" is +y. Snap to the nearest of 8 sides.
    const sides: Side[] = ['right', 'above-right', 'above', 'above-left', 'left', 'below-left', 'below', 'below-right'];
    return sides[(Math.round(Math.atan2(vy, vx) / (Math.PI / 4)) + 8) % 8];
  });
}

const STRAIGHT = 40; // a circle more than 40× wider than the dots it was fitted to is really a straight line

function circleThrough(a: Point, b: Point, c: Point): Point | null {
  const d = 2 * (a.x * (b.y - c.y) + b.x * (c.y - a.y) + c.x * (a.y - b.y));
  if (!d) return null;
  const a2 = a.x ** 2 + a.y ** 2, b2 = b.x ** 2 + b.y ** 2, c2 = c.x ** 2 + c.y ** 2;
  const o = { x: (a2 * (b.y - c.y) + b2 * (c.y - a.y) + c2 * (a.y - b.y)) / d, y: (a2 * (c.x - b.x) + b2 * (a.x - c.x) + c2 * (b.x - a.x)) / d };
  const span = Math.max(Math.hypot(a.x - b.x, a.y - b.y), Math.hypot(a.x - c.x, a.y - c.y), Math.hypot(b.x - c.x, b.y - c.y));
  return Math.hypot(o.x - a.x, o.y - a.y) > STRAIGHT * span ? null : o;
}

/** Least-squares circle center (Kåsa fit), or null for too few points or a straight line. */
function fitCircle(pts: Point[]): Point | null {
  if (pts.length < 3) return null;
  const mx = pts.reduce((s, p) => s + p.x, 0) / pts.length, my = pts.reduce((s, p) => s + p.y, 0) / pts.length;
  let suu = 0, svv = 0, suv = 0, suuu = 0, svvv = 0, suvv = 0, svuu = 0;
  for (const p of pts) {
    const u = p.x - mx, v = p.y - my;
    suu += u * u; svv += v * v; suv += u * v; suuu += u ** 3; svvv += v ** 3; suvv += u * v * v; svuu += v * u * u;
  }
  const det = suu * svv - suv * suv;
  if (Math.abs(det) < 1e-9) return null;
  const r1 = (suuu + suvv) / 2, r2 = (svvv + svuu) / 2;
  const o = { x: mx + (r1 * svv - r2 * suv) / det, y: my + (r2 * suu - r1 * suv) / det };
  const span = Math.max(...pts.map((p) => Math.hypot(p.x - mx, p.y - my))) * 2;
  return Math.hypot(o.x - pts[0].x, o.y - pts[0].y) > STRAIGHT * span ? null : o;
}
