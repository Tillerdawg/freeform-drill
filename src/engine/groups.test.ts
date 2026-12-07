import { describe, expect, it } from 'vitest';
import { addPerformer, newShow, parseShow, removePerformers, type Show } from './show';
import { DEFAULT_GROUPS, groupFrom, groupMembers, groupsFromStarting, startingGroupOf, validStartingGroups } from './groups';

/** Two trumpets, a flute, and a snare. */
function band() {
  let show: Show = newShow();
  const sec = (l: string) => show.sections.find((s) => s.letter === l)!.id;
  const ids: Record<string, string> = {};
  for (const [name, l] of [['P1', 'P'], ['P2', 'P'], ['F1', 'F'], ['S1', 'S']] as const) { const r = addPerformer(show, sec(l), { x: 0, y: 0 }); show = r.show; ids[name] = r.id; }
  return { show, ids, sec };
}

describe('named groups', () => {
  it('hold whole sections, so overlapping groups (Brass, Winds) both pick up a player added later', () => {
    const { show, sec } = band();
    const brass = { id: 'g1', name: 'Brass', sections: [sec('P')] }, winds = { id: 'g2', name: 'Winds', sections: [sec('P'), sec('F')] };
    const more = addPerformer(show, sec('P'), { x: 4, y: 0 });
    expect(groupMembers(more.show, brass)).toContain(more.id);
    expect(groupMembers(more.show, winds)).toHaveLength(4);
  });

  it('save a selection as whole sections where everyone in one is picked, and as single dots where not', () => {
    const { show, ids, sec } = band();
    const g = groupFrom(show, [ids.P1, ids.P2, ids.F1], 'Front');
    expect(g.sections).toEqual([sec('F'), sec('P')]); // F1 is the only flute: Flutes is whole too (in section order)
    expect(g.performers).toBeUndefined();
  });

  it('keep a lone member of a bigger section as a dot', () => {
    const { show, ids, sec } = band();
    const r = addPerformer(show, sec('F'), { x: 2, y: 0 }); // a second flute, not picked
    const g = groupFrom(r.show, [ids.P1, ids.P2, ids.F1], 'Front');
    expect(g.sections).toEqual([sec('P')]);
    expect(g.performers).toEqual([ids.F1]);
    expect(groupMembers(r.show, g).sort()).toEqual([ids.P1, ids.P2, ids.F1].sort());
  });

  it('skip a performer deleted since, and a file drops the dangling ids instead of being refused', () => {
    const { show, ids, sec } = band();
    const g = { id: 'g1', name: 'Mixed', sections: [sec('P'), 'gone'], performers: [ids.S1] };
    const less = removePerformers({ ...show, groups: [g] }, new Set([ids.S1]));
    expect(groupMembers(less, g)).toEqual([ids.P1, ids.P2]);
    const back = parseShow(JSON.stringify(less));
    expect(back.groups).toEqual([{ id: 'g1', name: 'Mixed', sections: [sec('P')] }]);
  });

  it('are checked in a file like everything else', () => {
    const { show } = band();
    for (const groups of ['x', [{ name: 'No id' }], [{ id: 'g', name: 5 }], [{ id: 'g', name: 'A', sections: 'P' }], [{ id: '__proto__', name: 'A' }],
      [{ id: 'g', name: 'A' }, { id: 'g', name: 'B' }]])
      expect(() => parseShow(JSON.stringify({ ...show, groups }))).toThrow(/groups/);
  });

  it('of whole sections start the next new show, by letter', () => {
    const { show, ids, sec } = band();
    expect(startingGroupOf(show, { id: 'g', name: 'Winds', sections: [sec('P'), sec('F')] })).toEqual({ name: 'Winds', letters: ['P', 'F'] });
    expect(startingGroupOf(show, { id: 'g', name: 'Solo', performers: [ids.P1] })).toBeNull(); // single dots belong to one show
    const next = newShow();
    const [winds] = groupsFromStarting(next, validStartingGroups([{ name: 'Winds', letters: ['P', 'F', 'Z'] }, { name: 7 }]));
    expect(winds.name).toBe('Winds');
    expect(winds.sections).toEqual(['P', 'F'].map((l) => next.sections.find((s) => s.letter === l)!.id)); // Z isn't in this show
  });

  it('start every new show as Woodwinds, Brass, Battery, and Color Guard, and pick up its own letters', () => {
    const show = newShow(), byLetter = (l: string) => show.sections.find((s) => s.letter === l)!.id;
    const groups = groupsFromStarting(show, DEFAULT_GROUPS);
    expect(groups.map((g) => g.name)).toEqual(['Woodwinds', 'Brass', 'Battery', 'Color Guard']);
    expect(groups[1].sections).toEqual(['P', 'H', 'N', 'E', 'T'].map(byLetter));
    expect(validStartingGroups(DEFAULT_GROUPS)).toEqual(DEFAULT_GROUPS);
    // A writer's own list without a battery: that group is left out, the rest come along.
    const indoor = newShow([{ name: 'Trumpet', letter: 'P' }, { name: 'Guard', letter: 'G' }]);
    expect(groupsFromStarting(indoor, DEFAULT_GROUPS).map((g) => g.name)).toEqual(['Brass', 'Color Guard']);
  });
});
