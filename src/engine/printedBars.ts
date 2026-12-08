// Printed and played measures through repeats (2026-12-08, from the 2026-12-07 review). A set's Measures count bars in the
// order they're heard (repeats.ts), but students read the printed part: m. 13 might be printed m. 5, second time. When the
// score is added, the show keeps each heard bar's printed number (show.printedBars) so the sheets can say both.

export const MAX_PRINTED_BARS = 5000; // as many bars as a score's repeats can play out to (repeats.ts)
const TIMES = ['first', 'second', 'third', 'fourth', 'fifth'];
const time = (n: number) => (TIMES[n - 1] ? `${TIMES[n - 1]} time` : `time ${n}`);

/** From a score's bars in the order heard: each one's printed number, or nothing when every bar is heard where it's printed. */
export function printedBarsOf(measures: { written?: number }[]): number[] | undefined {
  return measures.some((m, k) => m.written !== undefined && m.written !== k + 1) ? measures.map((m, k) => m.written ?? k + 1) : undefined;
}

/**
 * "printed m. 5–8, second time" for a set's Measures (heard bars, as typed: "9–12", "m. 13", "1–4, 9"), or '' when the
 * printed bars are the same or unknown. A stretch that jumps back is split: "printed m. 7–8, then m. 5–6 (second time)".
 */
export function printedMeasures(bars: number[] | undefined, measures = ''): string {
  if (!bars?.length) return '';
  const heard: number[] = [];
  for (const part of measures.split(/[,;]/)) {
    const m = /^\s*(?:m\.?\s*)?(\d+)(?:\s*[-–—]\s*(\d+))?\s*$/i.exec(part);
    if (!m) return '';
    const a = Number(m[1]), b = Number(m[2] ?? m[1]);
    if (b < a || b - a > 500) return '';
    for (let k = a; k <= b; k++) heard.push(k);
  }
  if (!heard.length || heard.some((k) => k > bars.length) || heard.every((k) => bars[k - 1] === k)) return '';
  // Runs of printed bars that follow on from each other, each with how many times its first bar has been heard by then.
  const runs: { from: number; to: number; pass: number }[] = [];
  for (const k of heard) {
    const p = bars[k - 1], last = runs.at(-1);
    if (last && p === last.to + 1) last.to = p;
    else runs.push({ from: p, to: p, pass: bars.slice(0, k).filter((x) => x === p).length });
  }
  const span = (r: { from: number; to: number }) => (r.from === r.to ? `m. ${r.from}` : `m. ${r.from}–${r.to}`);
  if (runs.length === 1) return `printed ${span(runs[0])}${runs[0].pass > 1 ? `, ${time(runs[0].pass)}` : ''}`;
  return `printed ${runs.map((r, i) => `${i ? 'then ' : ''}${span(r)}${r.pass > 1 ? ` (${time(r.pass)})` : ''}`).join(', ')}`;
}
