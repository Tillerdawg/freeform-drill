// Tempo changes (Dale Hallerberg asked, 2026-11-28): a set can start a new tempo, which holds until a later set changes it,
// like a tempo marking at a rehearsal letter: 132 on set 5 is for the move from 5 to 6 on (Jason, 2026-12-29, after asking
// Dale; it was the move into the set for a month). The show's opening tempo is the tempo box beside Play. Playback at a tempo
// works like playback with the music: a list of the second each count falls on (the same shape as the tapped counts, so
// timeAt and countAt from music.ts read it).
import { setStarts, showLength, type DrillSet, type Show } from './show';

export const MIN_TEMPO = 20, MAX_TEMPO = 300, DEFAULT_TEMPO = 120;

/** A tempo a show file may hold: a whole number of beats a minute, MIN_TEMPO to MAX_TEMPO. */
export const validTempo = (n: unknown): n is number => Number.isInteger(n) && (n as number) >= MIN_TEMPO && (n as number) <= MAX_TEMPO;

/** The show's opening tempo (the Tempo box). */
export const openingTempo = (show: Show): number => show.tempo ?? DEFAULT_TEMPO;

/** The tempo from set `i` on: its own, or the latest one before it, or the opening tempo (which is set 1's). */
export function tempoFrom(show: Show, i: number, opening = openingTempo(show)): number {
  for (let k = Math.min(i, show.sets.length - 1); k >= 1; k--) if (show.sets[k].tempoFrom) return show.sets[k].tempoFrom!;
  return opening;
}

/** The tempo of the move into set `i`: the one in force from the set before it. */
export const tempoInto = (show: Show, i: number, opening = openingTempo(show)): number => tempoFrom(show, i - 1, opening);

/** Start a new tempo at set `i`, or (undefined) take it away. Set 1 takes none: its tempo is the opening tempo. */
export function setTempo(show: Show, i: number, tempo: number | undefined): Show {
  if (i < 1) return show;
  return {
    ...show,
    sets: show.sets.map((s, k) => {
      if (k !== i) return s;
      const { tempoFrom: _, ...rest } = s;
      return tempo === undefined ? rest : { ...rest, tempoFrom: Math.min(MAX_TEMPO, Math.max(MIN_TEMPO, Math.round(tempo))) };
    }),
  };
}

/** A set as saved from 2026-11-29 to 2026-12-29, when its `tempo` was for the move into it. */
type OldSet = DrillSet & { tempo?: number };

/**
 * A show saved with those tempos, playing just as it did: each one moves back to the set its move leaves, and set 2's
 * becomes the opening tempo. The new field has its own name, so a show is never shifted twice.
 */
export function moveOldTempos(show: Show): Show {
  const old = show.sets as OldSet[];
  if (!old.some((s) => s.tempo !== undefined)) return show;
  const opening = old[1]?.tempo ?? show.tempo;
  return {
    ...show, ...(opening ? { tempo: opening } : {}),
    sets: old.map(({ tempo: _, ...s }, i) => (i && old[i + 1]?.tempo ? { ...s, tempoFrom: old[i + 1].tempo } : s)),
  };
}

/**
 * The second each whole count falls on, from count 0 (set 1) through one past the show's end, playing at `opening`
 * until a set starts a new tempo. Read it with timeAt and countAt (music.ts), like tapped counts.
 * Past the last set (a movement not written yet), the last tempo carries on.
 */
export function tempoMap(show: Show, opening = openingTempo(show)): number[] {
  const starts = setStarts(show), last = show.sets.length - 1, end = Math.max(1, Math.ceil(showLength(show))) + 1;
  const map = [0];
  let at = 0, bpm = opening; // `at`: the set that count c is on or after
  for (let c = 0; c < end; c++) {
    while (at < last && starts[at + 1] <= c) { at++; bpm = show.sets[at].tempoFrom ?? bpm; }
    map.push(map[c] + 60 / bpm);
  }
  return map;
}
