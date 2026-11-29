import { describe, expect, it } from 'vitest';
import { practiceShow } from './sample';
import { addPerformer, growSection, label, waitingSpots } from './show';

describe('changing a section size (Sections list count)', () => {
  const show = practiceShow();
  const sec = show.sections[0].id;
  const have = show.performers.filter((p) => p.section === sec).length;

  it('more players: the next numbers, waiting on the front sideline in every set', () => {
    const r = growSection(show, sec, have + 3);
    expect(r.ids.length).toBe(3);
    const fresh = r.show.performers.filter((p) => r.ids.includes(p.id));
    const top = Math.max(...show.performers.filter((p) => p.section === sec).map((p) => p.number));
    expect(fresh.map((p) => p.number)).toEqual([top + 1, top + 2, top + 3]);
    for (const s of r.show.sets) for (const id of r.ids) expect(s.pos[id].y).toBe(2);
    const xs = r.ids.map((id) => r.show.sets[0].pos[id].x);
    expect(xs).toEqual([...xs].sort((a, b) => a - b)); // numbered left to right
    expect(new Set(xs.map(String)).size).toBe(3);
    expect(label(r.show, fresh[0])).toMatch(/\d+$/);
  });

  it('the same count or fewer adds no one (removing is done by picking who goes)', () => {
    expect(growSection(show, sec, have).ids).toEqual([]);
    expect(growSection(show, sec, 0).show).toBe(show);
  });

  it('waiting spots skip anyone already there, in any set', () => {
    const first = waitingSpots(show, 1)[0];
    const taken = addPerformer(show, sec, first).show;
    const next = waitingSpots(taken, 1)[0];
    expect(next).not.toEqual(first);
    expect(Math.abs(next.x - first.x) >= 1 || Math.abs(next.y - first.y) >= 1).toBe(true);
  });

  it('a long row spills onto a second row 2 steps back', () => {
    const spots = waitingSpots({ ...show, sets: show.sets.map((s) => ({ ...s, pos: {} })), performers: [] }, 90);
    expect(spots.filter((p) => p.y === 2).length).toBe(81); // -80 to 80, 2 steps apart
    expect(spots.filter((p) => p.y === 4).length).toBe(9);
  });
});
