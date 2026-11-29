import { describe, expect, it } from 'vitest';
import { practiceShow } from './sample';
import { countAt, timeAt } from './music';
import { parseShow } from './showFile';
import { DEFAULT_TEMPO, openingTempo, setTempo, tempoFrom, tempoMap } from './tempo';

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

  it("a set's tempo starts with the move out of it and holds until another set changes it", () => {
    const fast = setTempo(show, 1, 240); // set 2 (count 16) on: twice as fast
    const map = tempoMap(fast, 120);
    expect(map[16]).toBeCloseTo(8); // the move into set 2 is still at 120
    expect(map[17] - map[16]).toBeCloseTo(0.25); // the move out of set 2 is at 240
    expect(map[40] - map[32]).toBeCloseTo(2); // and set 3 carries it on
    const back = setTempo(fast, 2, 60); // set 3 (count 32) on: slow
    expect(tempoMap(back, 120)[33] - tempoMap(back, 120)[32]).toBeCloseTo(1);
    expect(tempoFrom(back, 0, 120)).toBe(120);
    expect(tempoFrom(back, 1, 120)).toBe(240);
    expect(tempoFrom(back, 3, 120)).toBe(60); // a later set with no change keeps the last one
  });

  it('a tempo on set 1 is the first move, and the opening tempo box no longer decides it', () => {
    const map = tempoMap(setTempo(show, 0, 90), 120);
    expect(map[1]).toBeCloseTo(60 / 90);
  });

  it('past the last set (a movement not written yet), the last tempo carries on', () => {
    const long = { ...setTempo(show, 3, 180), movements: [{ id: 'm', name: 'Opener', counts: 60 }] };
    const map = tempoMap(long, 120);
    expect(map.length).toBeGreaterThanOrEqual(62);
    expect(map[50] - map[49]).toBeCloseTo(60 / 180);
  });

  it('setTempo rounds and keeps a tempo in range, and undefined takes it away', () => {
    expect(setTempo(show, 1, 400).sets[1].tempo).toBe(300);
    expect(setTempo(show, 1, 96.4).sets[1].tempo).toBe(96);
    expect('tempo' in setTempo(setTempo(show, 1, 96), 1, undefined).sets[1]).toBe(false);
  });

  it('show files: tempos are checked like everything else from outside', () => {
    const ok = { ...setTempo(show, 1, 144), tempo: 100 };
    const back = parseShow(JSON.stringify(ok));
    expect(back.tempo).toBe(100);
    expect(back.sets[1].tempo).toBe(144);
    expect(() => parseShow(JSON.stringify({ ...show, tempo: 0 }))).toThrow(/tempo/);
    expect(() => parseShow(JSON.stringify({ ...show, tempo: '120' }))).toThrow(/tempo/);
    const bad = { ...show, sets: show.sets.map((s, i) => (i === 2 ? { ...s, tempo: 1e9 } : s)) };
    expect(() => parseShow(JSON.stringify(bad))).toThrow(/tempo in set/);
  });
});
