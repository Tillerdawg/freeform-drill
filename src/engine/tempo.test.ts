import { describe, expect, it } from 'vitest';
import { practiceShow } from './sample';
import { countAt, timeAt } from './music';
import { nextRevision, revisionLabel, type Show } from './show';
import { parseShow } from './showFile';
import { DEFAULT_TEMPO, openingTempo, setTempo, tempoFrom, tempoInto, tempoMap } from './tempo';

describe('tempo changes', () => {
  const show = practiceShow(); // sets at counts 0, 16, 32, 40

  it('with no changes, every count is one beat at the opening tempo', () => {
    expect(openingTempo(show)).toBe(DEFAULT_TEMPO);
    const map = tempoMap(show, 120);
    expect(map[0]).toBe(0);
    expect(map[16]).toBeCloseTo(8);
    expect(timeAt(map, 40)).toBeCloseTo(20);
    expect(countAt(map, 10)).toBeCloseTo(20);
    expect(tempoMap({ ...show, tempo: 60 })[1]).toBeCloseTo(1); // the show's own opening tempo
  });

  it("a set's tempo starts at the set, like a marking at a rehearsal letter, and holds until another set changes it", () => {
    const fast = setTempo(show, 1, 240); // from set 2 (count 16) on
    const map = tempoMap(fast, 120);
    expect(map[16]).toBeCloseTo(8); // the move into set 2 is still at 120
    expect(map[17] - map[16]).toBeCloseTo(0.25); // and the first count out of it is at 240
    expect(map[40] - map[32]).toBeCloseTo(2); // later moves carry it on
    const back = setTempo(fast, 2, 60); // from set 3 (count 32) on: slow
    expect(tempoMap(back, 120)[32] - tempoMap(back, 120)[31]).toBeCloseTo(0.25);
    expect(tempoMap(back, 120)[33] - tempoMap(back, 120)[32]).toBeCloseTo(1);
    expect([0, 1, 2, 3].map((i) => tempoFrom(back, i, 120))).toEqual([120, 240, 60, 60]);
    expect([0, 1, 2, 3].map((i) => tempoInto(back, i, 120))).toEqual([120, 120, 240, 60]);
  });

  it("set 1 takes no tempo of its own: it's the opening tempo", () => {
    expect(setTempo(show, 0, 90)).toBe(show);
    const odd = { ...show, sets: show.sets.map((s, i) => (i === 0 ? { ...s, tempoFrom: 90 } : s)) }; // from a file
    expect(tempoMap(odd, 120)[1]).toBeCloseTo(0.5);
  });

  describe('shows saved when a tempo was for the move into its set (2026-11-29 to 2026-12-29)', () => {
    const old = (tempos: (number | undefined)[], extra: object = {}) => ({ ...show, ...extra, sets: show.sets.map((s, i) => (tempos[i] ? { ...s, tempo: tempos[i] } : s)) });
    const open = (s: object) => parseShow(JSON.stringify(s));

    it('play just as they did: each tempo moves back to the set its move leaves', () => {
      const now = open(old([undefined, undefined, 132, 60], { tempo: 100 }));
      expect(now.sets.map((s) => s.tempoFrom)).toEqual([undefined, 132, 60, undefined]);
      expect([1, 2, 3].map((i) => tempoInto(now, i))).toEqual([100, 132, 60]);
      expect(now.sets.some((s) => 'tempo' in s)).toBe(false);
    });
    it("set 2's becomes the opening tempo, and set 1's, which never played, goes away", () => {
      const now = open(old([90, 144], { tempo: 100 }));
      expect(now.tempo).toBe(144);
      expect(now.sets.some((s) => s.tempoFrom)).toBe(false);
    });
    it('shift once: opening the converted show again changes nothing', () => {
      const now = open(old([undefined, undefined, 132]));
      expect(open(now)).toEqual(now);
    });
    it("still match what was published, or still don't: the conversion isn't an edit", () => {
      const sent = nextRevision(old([undefined, undefined, 132]) as Show);
      expect(revisionLabel(open(sent))).toBe('rev 1');
      expect(revisionLabel(open({ ...sent, title: 'Edited' }))).toBe('rev 1 + changes');
    });
    it('are still checked', () => {
      expect(() => open(old([undefined, undefined, 1e9]))).toThrow(/tempo in set/);
    });
  });

  it('past the last set (a movement not written yet), the last tempo carries on', () => {
    const long = { ...setTempo(show, 2, 180), movements: [{ id: 'm', name: 'Opener', counts: 60 }] };
    const map = tempoMap(long, 120);
    expect(map.length).toBeGreaterThanOrEqual(62);
    expect(map[39] - map[38]).toBeCloseTo(60 / 180); // the move into set 4
    expect(map[50] - map[49]).toBeCloseTo(60 / 180);
  });

  it('setTempo rounds and keeps a tempo in range, and undefined takes it away', () => {
    expect(setTempo(show, 1, 400).sets[1].tempoFrom).toBe(300);
    expect(setTempo(show, 1, 96.4).sets[1].tempoFrom).toBe(96);
    expect('tempoFrom' in setTempo(setTempo(show, 1, 96), 1, undefined).sets[1]).toBe(false);
  });

  it('show files: tempos are checked like everything else from outside', () => {
    const ok = { ...setTempo(show, 1, 144), tempo: 100 };
    const back = parseShow(JSON.stringify(ok));
    expect(back.tempo).toBe(100);
    expect(back.sets[1].tempoFrom).toBe(144);
    expect(() => parseShow(JSON.stringify({ ...show, tempo: 0 }))).toThrow(/tempo/);
    expect(() => parseShow(JSON.stringify({ ...show, tempo: '120' }))).toThrow(/tempo/);
    const bad = { ...show, sets: show.sets.map((s, i) => (i === 2 ? { ...s, tempoFrom: 1e9 } : s)) };
    expect(() => parseShow(JSON.stringify(bad))).toThrow(/tempo in set/);
  });
});
