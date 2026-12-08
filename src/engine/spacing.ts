// Adjust spacing (Jason, 2026-12-08): close the hole a deleted performer leaves in a line, curve, or closed form.
// The director selects the form; this reads it in order along its path, finds the hole, and slides or spreads.
import { distance, type Point } from './coords';
import { carriesInto, inRankOrder, label, onlyThisSet, placeInSet, type Show } from './show';

export type SpacingMode = 'spread' | 'slide-start' | 'slide-end'; // start/end: the side holding order[0] / order.at(-1)
/** hole k: the gap between order[k] and order[k + 1] (a closed form is turned so its hole is the last gap, back to order[0]). */
export interface SpacingForm { order: string[]; closed: boolean; hole: number | null; missing: number; usual: number }
/** An open Adjust spacing in the editor: base is the show from before it began, so every mode starts over from there. */
export interface SpacingSession { set: number; ids: string[]; base: Show; mode: SpacingMode; form: SpacingForm }

const median = (xs: number[]) => { const s = [...xs].sort((a, b) => a - b); return s.length ? (s[(s.length - 1) >> 1] + s[s.length >> 1]) / 2 : 0; };

/** The selected spots in order along the form, and its hole (the widest space, at least 1.5 times the usual one). */
export function readForm(pos: Record<string, Point>, ids: string[]): SpacingForm {
  const live = ids.filter((id) => pos[id]);
  if (live.length < 3) return { order: live, closed: false, hole: null, missing: 0, usual: 0 };
  const c = { x: live.reduce((s, id) => s + pos[id].x, 0) / live.length, y: live.reduce((s, id) => s + pos[id].y, 0) / live.length };
  let order = [live.reduce((a, b) => (distance(pos[b], c) > distance(pos[a], c) ? b : a))]; // an end of a line or curve
  const left = new Set(live.filter((id) => id !== order[0]));
  while (left.size) {
    const at = pos[order.at(-1)!];
    const next = [...left].reduce((a, b) => (distance(at, pos[b]) < distance(at, pos[a]) ? b : a));
    order.push(next); left.delete(next);
  }
  const n = order.length, gap = (k: number) => distance(pos[order[k]], pos[order[(k + 1) % n]]);
  const open = Array.from({ length: n - 1 }, (_, k) => gap(k));
  // Closed (a ring missing up to two spots) when there are 6 or more, the chain's ends are within 3 usual spaces of each
  // other, and it turns most of the way around (more than 200°): a short line or a half circle turns less.
  const turnAt = (k: number) => {
    const a = pos[order[k - 1]], b = pos[order[k]], c = pos[order[k + 1]];
    return Math.atan2((b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x), (b.x - a.x) * (c.x - b.x) + (b.y - a.y) * (c.y - b.y));
  };
  const turning = Math.abs(Array.from({ length: n - 2 }, (_, k) => turnAt(k + 1)).reduce((x, y) => x + y, 0));
  const closed = n >= 6 && gap(n - 1) < 3 * median(open) - 1e-6 && turning > (200 * Math.PI) / 180;
  const gaps = closed ? [...open, gap(n - 1)] : open;
  const k = gaps.reduce((a, _, j) => (gaps[j] > gaps[a] ? j : a), 0);
  const usual = median(gaps.filter((_, j) => j !== k));
  if (closed) order = [...order.slice(k + 1), ...order.slice(0, k + 1)]; // the hole becomes the last gap
  if (!(usual > 0) || gaps[k] < 1.5 * usual) return { order, closed, hole: null, missing: 0, usual };
  return { order, closed, hole: closed ? n - 1 : k, missing: Math.max(1, Math.round(gaps[k] / usual) - 1), usual };
}

/** Slide the shorter side when that moves no more than a third of the form; otherwise spread. Closed forms only spread. */
export function suggestMode(f: SpacingForm): SpacingMode {
  if (f.hole === null || f.closed) return 'spread';
  const start = f.hole + 1, end = f.order.length - start, n = f.order.length;
  if (Math.min(start, end) > n / 3) return 'spread';
  return start <= end ? 'slide-start' : 'slide-end';
}

// The path through the spots: each stretch blends the two circles through its neighbors (the one through the spot before
// and the one through the spot after), so a circle or arc stays exactly on its circle and a straight line stays straight.
// Spots placed along it stay on the form.
function arcPoint(p: Point, q: Point, r: Point, u: number): Point | null { // u along the arc p→q of the circle through p, q, r, not passing r
  const d = 2 * (p.x * (q.y - r.y) + q.x * (r.y - p.y) + r.x * (p.y - q.y));
  if (Math.abs(d) < 1e-9) return null; // in a line
  const sq = (a: Point) => a.x * a.x + a.y * a.y;
  const c = { x: (sq(p) * (q.y - r.y) + sq(q) * (r.y - p.y) + sq(r) * (p.y - q.y)) / d, y: (sq(p) * (r.x - q.x) + sq(q) * (p.x - r.x) + sq(r) * (q.x - p.x)) / d };
  const rad = distance(c, p);
  if (rad > 1e4) return null; // as good as straight
  const ang = (a: Point) => Math.atan2(a.y - c.y, a.x - c.x), turn = (x: number) => ((x % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  const a0 = ang(p), ccw = turn(ang(q) - a0), sweep = turn(ang(r) - a0) < ccw ? ccw - 2 * Math.PI : ccw;
  return { x: c.x + rad * Math.cos(a0 + sweep * u), y: c.y + rad * Math.sin(a0 + sweep * u) };
}
function between(prev: Point | null, p: Point, q: Point, next: Point | null, u: number): Point {
  const line = { x: p.x + (q.x - p.x) * u, y: p.y + (q.y - p.y) * u };
  const a = prev ? arcPoint(p, q, prev, u) ?? line : null, b = next ? arcPoint(p, q, next, u) ?? line : null;
  if (a && b) return { x: a.x * (1 - u) + b.x * u, y: a.y * (1 - u) + b.y * u };
  return a ?? b ?? line;
}

const STEPS = 48;
function pathOf(pts: Point[], closed: boolean) {
  const n = pts.length, at = (k: number): Point | null => closed ? pts[(k + n) % n] : pts[k] ?? null;
  const line: Point[] = [pts[0]], len = [0], knots = [0];
  for (let k = 0; k < (closed ? n : n - 1); k++) {
    for (let j = 1; j <= STEPS; j++) {
      const p = j === STEPS ? at(k + 1)! : between(at(k - 1), at(k)!, at(k + 1)!, at(k + 2), j / STEPS);
      len.push(len.at(-1)! + distance(line.at(-1)!, p)); line.push(p);
    }
    knots.push(len.at(-1)!);
  }
  const total = len.at(-1)!;
  const point = (s: number): Point => {
    if (closed) s = ((s % total) + total) % total;
    let lo = 0, hi = len.length - 1;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (len[mid] <= s) lo = mid; else hi = mid; }
    const f = len[hi] > len[lo] ? (s - len[lo]) / (len[hi] - len[lo]) : 0;
    return { x: line[lo].x + (line[hi].x - line[lo].x) * f, y: line[lo].y + (line[hi].y - line[lo].y) * f };
  };
  return { knots, total, point }; // knots[k]: how far along the path spot k is
}

const tidy = (p: Point): Point => ({ x: Math.round(p.x * 1e4) / 1e4, y: Math.round(p.y * 1e4) / 1e4 });

/** New spots for the performers who move (nobody else), closing the form's hole by sliding one side or spreading. */
export function spacedSpots(pos: Record<string, Point>, f: SpacingForm, mode: SpacingMode): Record<string, Point> {
  if (f.hole === null) return {};
  const { order, hole: k, missing: m } = f, n = order.length;
  const path = pathOf(order.map((id) => pos[id]), f.closed);
  const out: Record<string, Point> = {};
  if (mode !== 'spread' && !f.closed) {
    const gapSpots = Array.from({ length: m }, (_, j) => path.point(path.knots[k] + ((path.knots[k + 1] - path.knots[k]) * (j + 1)) / (m + 1)));
    if (mode === 'slide-start') {
      const seq = [...order.slice(0, k + 1).map((id) => pos[id]), ...gapSpots];
      order.slice(0, k + 1).forEach((id, i) => { out[id] = seq[i + m]; });
    } else {
      const seq = [...gapSpots, ...order.slice(k + 1).map((id) => pos[id])];
      order.slice(k + 1).forEach((id, i) => { out[id] = seq[i]; });
    }
  } else if (f.closed) {
    const keep = (n - 1) >> 1, from = path.knots[keep]; // the performer farthest around from the hole stays
    order.forEach((id, i) => { out[id] = path.point(from + (path.total * (i - keep)) / n); });
  } else {
    order.forEach((id, i) => { out[id] = path.point((path.total * i) / (n - 1)); });
  }
  for (const id of Object.keys(out)) { out[id] = tidy(out[id]); if (distance(out[id], pos[id]) <= 0.001) delete out[id]; }
  return out;
}

const quarter = (v: number) => Math.round(Math.abs(v) * 4) / 4;

/**
 * One line per performer whose spot in `set` differs from `before`, in rank order, to read at rehearsal: "B5: 1.5 steps toward
 * Side 1, sets 8–11", each with the sets they hold the new spot through. Read from the show itself, so anyone moved along
 * with the form (a follow-the-leader follower) is listed too, and nothing that didn't happen is.
 */
export function whoMoves(show: Show, set: number, before: Record<string, Point>): string[] {
  const now = show.sets[set]?.pos ?? {}, name = (k: number) => show.sets[k].name;
  return inRankOrder(show, Object.keys(before)).flatMap((id) => {
    const a = before[id], b = now[id];
    if (!a || !b) return [];
    const parts = [
      { n: quarter(b.y - a.y), dir: b.y > a.y ? 'toward the back' : 'toward the front' },
      { n: quarter(b.x - a.x), dir: b.x < a.x ? 'toward Side 1' : 'toward Side 2' },
    ].filter((x) => x.n > 0).sort((x, y) => y.n - x.n);
    if (!parts.length) return [];
    const [big, small] = parts, p = show.performers.find((x) => x.id === id)!, into = carriesInto(show, set, [id]);
    const sets = into ? `sets ${name(set)}–${name(into[1])}` : `set ${name(set)}`;
    return [`${label(show, p)}: ${big.n} step${big.n === 1 ? '' : 's'} ${big.dir}${small ? ` and ${small.n} ${small.dir}` : ''}, ${sets}`];
  });
}

/**
 * The show with Adjust spacing's `mode` applied: from `cur`, so other edits made while it was open stay, with the form's
 * performers placed fresh from where they stood before it began (holds judged from then too). With This set only, later sets
 * go back to how they were before it began, not to an earlier mode's spots.
 */
export function spacingStep(cur: Show, s: SpacingSession, mode: SpacingMode, onlyThis: boolean): Show {
  const was = s.base.sets[s.set].pos;
  const moves = { ...Object.fromEntries(s.form.order.map((id) => [id, was[id]])), ...spacedSpots(was, s.form, mode) };
  const next = placeInSet(cur, s.set, moves, s.base);
  return onlyThis ? onlyThisSet(s.base, next, s.set) : next;
}
