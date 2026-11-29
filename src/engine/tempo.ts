// Tempo changes (Dale Hallerberg asked, 2026-11-28): a set can give the move into it a new tempo, which holds until a
// later set changes it, the way Pyware keeps them (Jason, 2026-11-29); the show's opening tempo is the Tempo box. Playback at a tempo works like playback with the music: a list of the second
// each count falls on (the same shape as the tapped counts, so timeAt and countAt from music.ts read it).
import { setStarts, showLength, type Show } from './show';

export const MIN_TEMPO = 20, MAX_TEMPO = 300, DEFAULT_TEMPO = 120;

/** A tempo a show file may hold: a whole number of beats a minute, MIN_TEMPO to MAX_TEMPO. */
export const validTempo = (n: unknown): n is number => Number.isInteger(n) && (n as number) >= MIN_TEMPO && (n as number) <= MAX_TEMPO;

/** The show's opening tempo (the Tempo box). */
export const openingTempo = (show: Show): number => show.tempo ?? DEFAULT_TEMPO;

/** The tempo of the move into set `i`: its own tempo, or the latest one before it, or the opening tempo. Set 1 has no move into it. */
export function tempoInto(show: Show, i: number, opening = openingTempo(show)): number {
  for (let k = Math.min(i, show.sets.length - 1); k >= 1; k--) if (show.sets[k].tempo) return show.sets[k].tempo!;
  return opening;
}

/** Give the move into set `i` a new tempo, or (undefined) take it away. Set 1 has no move into it, so it takes none. */
export function setTempo(show: Show, i: number, tempo: number | undefined): Show {
  if (i < 1) return show;
  return {
    ...show,
    sets: show.sets.map((s, k) => {
      if (k !== i) return s;
      const { tempo: _, ...rest } = s;
      return tempo === undefined ? rest : { ...rest, tempo: Math.min(MAX_TEMPO, Math.max(MIN_TEMPO, Math.round(tempo))) };
    }),
  };
}

/**
 * The second each whole count falls on, from count 0 (set 1) through one past the show's end, playing at `opening`
 * until a set changes the tempo of the move into it. Read it with timeAt and countAt (music.ts), like tapped counts.
 * Past the last set (a movement not written yet), the last tempo carries on.
 */
export function tempoMap(show: Show, opening = openingTempo(show)): number[] {
  const starts = setStarts(show), last = show.sets.length - 1, end = Math.max(1, Math.ceil(showLength(show))) + 1;
  const map = [0];
  let into = Math.min(1, last), bpm = tempoInto(show, into, opening); // count c to c + 1 is part of the move into set `into`
  for (let c = 0; c < end; c++) {
    while (into < last && starts[into] <= c) { into++; bpm = show.sets[into].tempo ?? bpm; }
    map.push(map[c] + 60 / bpm);
  }
  return map;
}
