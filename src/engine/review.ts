// Review: every problem in the whole show, in show order, each pointing at a count and the performers to select.
import { brokenPaths, closeCalls, closeCallsMemo, duplicateLetters, fieldOf, label, moveSteps, overLimit, positionsAt, setStarts, showLength, totalCounts, type Show } from './show';
import { STEP_LIMIT, YELLOW_PER5, surfaceBounds } from './coords';

export type IssueKind = 'steps' | 'close' | 'straight' | 'missing' | 'off' | 'offway' | 'unwritten' | 'letters';
/**
 * `set`: the set it's in (for a move, the set the move goes into). `t`: the count to go to. `ids`: the performers to select.
 * `m`: how bad it is, where smaller is worse (the biggest step as N-to-5, the closest distance in steps), so a dismissed
 * warning comes back if it gets worse.
 */
export interface Issue { kind: IssueKind; set: number; t: number; ids: string[]; text: string; m?: number }

const MAX_NAMES = 6;

export function reviewShow(show: Show): Issue[] {
  const starts = setStarts(show), out: Issue[] = [];
  const byId = new Map(show.performers.map((p) => [p.id, p]));
  const names = (ids: string[]) => {
    const l = ids.map((id) => label(show, byId.get(id)!));
    return l.length > MAX_NAMES ? `${l.slice(0, MAX_NAMES).join(', ')}, and ${l.length - MAX_NAMES} more` : l.join(', ');
  };
  const people = (n: number) => `${n} ${n === 1 ? 'performer' : 'performers'}`;
  // Two sections with one letter (from an older file; FreeFORM no longer lets you make them): their labels clash.
  for (const k of duplicateLetters(show)) {
    const secs = show.sections.filter((x) => x.letter.trim().toUpperCase() === k), ids = new Set(secs.map((x) => x.id));
    const list = secs.map((x) => x.name).join(secs.length === 2 ? ' and ' : ', ');
    out.push({ kind: 'letters', set: 0, t: 0, ids: show.performers.filter((p) => ids.has(p.section)).map((p) => p.id),
      text: `${list} share the letter ${k}, so their labels clash. Give one its own letter under Sections.` });
  }
  const edge = surfaceBounds(fieldOf(show)), surface = typeof fieldOf(show) === 'string' ? 'field' : 'floor';
  const outside = (q: { x: number; y: number }) => Math.abs(q.x) > edge.x + 0.01 || q.y < -0.01 || q.y > edge.d + 0.01; // on the line is in
  show.sets.forEach((set, i) => {
    const missing = show.performers.filter((p) => !set.pos[p.id]).map((p) => p.id);
    if (missing.length) out.push({ kind: 'missing', set: i, t: starts[i], ids: missing, text: `${people(missing.length)} with no spot: ${names(missing)}` });
    // Off the field (past the sidelines or end lines) or floor: often a mistake; an entrance or exit is dismissed once.
    const off = show.performers.filter((p) => set.pos[p.id] && outside(set.pos[p.id])).map((p) => p.id);
    if (off.length) out.push({ kind: 'off', set: i, t: starts[i], ids: off, text: `${people(off.length)} off the ${surface}: ${names(off)}. An entrance or exit? Dismiss it.` });
    for (const c of i ? closeCallsMemo(show, i) : closeCalls(show, 0))
      out.push({ kind: 'close', set: i, t: (i ? starts[i - 1] : 0) + c.count, ids: [c.a, c.b], m: Math.round(c.d * 10) / 10, text: `${names([c.a, c.b]).replace(', ', ' and ')} ${Math.round(c.d * 10) / 10} ${Math.round(c.d * 10) === 10 ? 'step' : 'steps'} apart${i ? ` on count ${c.count}` : ''}` });
    if (!i) return;
    // A straight move between two spots on the field stays on it; a curved route (a turn, follow the leader, a custom or
    // imported path) can swing off and back. Sampled every eighth of a count, like the too-close check on curves.
    const was = show.sets[i - 1].pos, inside = (id: string) => !!was[id] && !outside(was[id]) && !!set.pos[id] && !outside(set.pos[id]);
    const curved = [...new Set([...(set.turning ?? []).flat(), ...(set.ftl ?? []).flatMap((g) => g.order), ...Object.keys(set.paths ?? {})])].filter(inside);
    if (curved.length) {
      const first = new Map<string, number>();
      for (let h = 1; h < 8 * set.counts && first.size < curved.length; h++) {
        const pos = positionsAt(show, starts[i - 1] + h / 8);
        for (const id of curved) if (!first.has(id) && pos[id] && outside(pos[id])) first.set(id, h / 8);
      }
      if (first.size) {
        const away = [...first.keys()], c = Math.round(Math.min(...first.values()) * 4) / 4;
        out.push({ kind: 'offway', set: i, t: starts[i - 1] + c, ids: away,
          text: `${people(away.length)} ${away.length === 1 ? 'leaves' : 'leave'} the ${surface} partway through the move (first on count ${c}) and come back: ${names(away)}. Check the route, or dismiss it if they're meant to.` });
      }
    }
    const over = overLimit(show, i);
    if (over.length) {
      const steps = moveSteps(show, i), big = Math.min(...over.map((id) => steps[id].per5));
      out.push({ kind: 'steps', set: i, t: starts[i], ids: over, m: Math.round(big * 10) / 10, text: `${people(over.length)} taking steps bigger than ${show.stepLimit ?? STEP_LIMIT}-to-5 (biggest ${Math.round(big * 10) / 10}-to-5): ${names(over)}` });
    }
    const broken = brokenPaths(show, i);
    if (broken.length) out.push({ kind: 'straight', set: i, t: starts[i], ids: broken, text: `${broken.length} imported ${broken.length === 1 ? 'path is' : 'paths are'} straight lines now: ${names(broken)}` });
  });
  const written = totalCounts(show), length = showLength(show);
  if (length > written) out.push({ kind: 'unwritten', set: show.sets.length - 1, t: written, ids: [], m: written - length, text: `Counts ${written + 1} to ${length} aren't written yet` });
  return out;
}

/**
 * Which warning this is, for Dismiss: the kind, the set (by id, so adding a set doesn't move it), who, and how bad it was
 * (after the @). If the problem changes (someone else joins it, or it moves to another set), it's a new warning and shows
 * again. If it gets worse than when it was dismissed (a 2-to-5 becomes a 1-to-5), it shows again too.
 */
export const issueKey = (show: Show, x: Issue) => `${issueBase(show, x)}${x.m === undefined ? '' : `@${x.m}`}`;
const issueBase = (show: Show, x: Issue) => `${x.kind}:${show.sets[x.set]?.id}:${[...x.ids].sort().join(',')}`;
const baseOf = (key: string) => key.split('@')[0];

/** Whether this warning is dismissed: a saved key for the same problem, dismissed when it was this bad or worse. Keys saved before 2026-11-11 have no @ and match at any severity. */
function isDismissed(show: Show, x: Issue, saved: Map<string, number>): boolean {
  const m = saved.get(issueBase(show, x));
  return m !== undefined && (x.m === undefined || x.m >= m);
}
function savedKeys(show: Show): Map<string, number> {
  const out = new Map<string, number>();
  for (const k of show.dismissed ?? []) {
    const at = k.indexOf('@'), m = at < 0 ? -Infinity : Number(k.slice(at + 1));
    out.set(baseOf(k), Math.min(out.get(baseOf(k)) ?? Infinity, Number.isFinite(m) ? m : -Infinity));
  }
  return out;
}

/** Review's warnings split into the ones to check and the ones the director dismissed. */
export function splitDismissed(show: Show, all: Issue[]): { open: Issue[]; dismissed: Issue[] } {
  const saved = savedKeys(show);
  return { open: all.filter((x) => !isDismissed(show, x, saved)), dismissed: all.filter((x) => isDismissed(show, x, saved)) };
}

/** Dismiss these warnings (by issueKey). Keys for problems that are gone are dropped, so the saved list doesn't grow. */
export function dismissIssues(show: Show, all: Issue[], keys: string[]): Show {
  const live = new Set(all.map((x) => issueBase(show, x))), fresh = new Set(keys.map(baseOf));
  const kept = (show.dismissed ?? []).filter((k) => live.has(baseOf(k)) && !fresh.has(baseOf(k)));
  return { ...show, dismissed: [...new Set([...kept, ...keys])] };
}

/** Bring dismissed warnings back to the list. */
export function restoreIssues(show: Show, keys: string[]): Show {
  const drop = new Set(keys.map(baseOf)), { dismissed: _, ...rest } = show;
  const left = (show.dismissed ?? []).filter((k) => !drop.has(baseOf(k)));
  return left.length ? { ...rest, dismissed: left } : rest;
}

/** Imported paths an edit just made fall back to straight lines: per move (by the set it goes into, in `after`), who. */
export function newlyStraight(before: Show, after: Show): { set: number; ids: string[] }[] {
  return after.sets.flatMap((set, i) => {
    const j = before.sets.findIndex((s) => s.id === set.id);
    if (!i || !set.paths || j < 1 || (before.sets[j] === set && before.sets[j - 1] === after.sets[i - 1])) return [];
    const was = new Set(brokenPaths(before, j));
    const ids = brokenPaths(after, i).filter((id) => before.sets[j].paths?.[id] && !was.has(id));
    return ids.length ? [{ set: i, ids }] : [];
  });
}

/**
 * The timeline's "Max N-to-5" for a move, as somewhere to go: everyone in the move into set i taking a big step (bigger than
 * a 6-to-5, the timeline's caution sign) or a very big one, to select. Not a Review warning: big steps are fine (Jason), but
 * the writer may want to see who takes them. Null when no one does.
 */
export function bigStepTarget(show: Show, i: number): Issue | null {
  if (i < 1 || !show.sets[i]) return null;
  const steps = moveSteps(show, i), ids = Object.keys(steps).filter((id) => steps[id].tier !== 'ok' && show.performers.some((p) => p.id === id));
  if (!ids.length) return null;
  const big = Math.round(Math.min(...ids.map((id) => steps[id].per5)) * 10) / 10, n = ids.length;
  const byId = new Map(show.performers.map((p) => [p.id, p]));
  const l = ids.map((id) => label(show, byId.get(id)!)).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  const names = l.length > MAX_NAMES ? `${l.slice(0, MAX_NAMES).join(', ')}, and ${l.length - MAX_NAMES} more` : l.join(', ');
  return { kind: 'steps', set: i, t: setStarts(show)[i], ids, m: big,
    text: `${n} ${n === 1 ? 'performer takes' : 'performers take'} steps bigger than a ${YELLOW_PER5}-to-5 into set ${show.sets[i].name} (biggest ${big}-to-5): ${names}` };
}

/**
 * The biggest step anyone takes in the whole show, for Review's all-clear: where it is and who takes it, as somewhere to
 * go. The first move with it wins a tie between moves; everyone tied for it in that move is selected. Holds don't count.
 * Null when no one moves (one set, or only holds).
 */
export function biggestStep(show: Show): Issue | null {
  const round = (n: number) => Math.round(n * 10) / 10;
  let best: { i: number; m: number } | null = null;
  for (let i = 1; i < show.sets.length; i++) {
    const steps = moveSteps(show, i);
    for (const p of show.performers) {
      const st = steps[p.id];
      if (st && Number.isFinite(st.per5) && (!best || round(st.per5) < best.m)) best = { i, m: round(st.per5) };
    }
  }
  if (!best) return null;
  const { i, m } = best, steps = moveSteps(show, i);
  const who = show.performers.filter((p) => steps[p.id] && round(steps[p.id].per5) === m);
  const l = who.map((p) => label(show, p)).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  const names = l.length > MAX_NAMES ? `${l.slice(0, MAX_NAMES).join(', ')}, and ${l.length - MAX_NAMES} more` : l.join(', ');
  return { kind: 'steps', set: i, t: setStarts(show)[i], ids: who.map((p) => p.id), m, text: `Biggest step: ${m}-to-5 into set ${show.sets[i].name} (${names})` };
}
