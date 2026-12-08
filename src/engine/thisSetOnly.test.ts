import { describe, expect, it } from 'vitest';
import { addPerformer, addSetAfter, carriesInto, newShow, onlyThisSet, placeInSet, setNote, type Show } from './show';

/** A trumpet and a flute holding the same spots through sets 1 to 4. */
function holding() {
  let show: Show = newShow();
  const a = addPerformer(show, show.sections[0].id, { x: 0, y: 28 }); show = a.show;
  const b = addPerformer(show, show.sections[1].id, { x: 8, y: 28 }); show = b.show;
  for (let i = 0; i < 3; i++) show = addSetAfter(show, i);
  return { show, a: a.id, b: b.id };
}

describe('this set only', () => {
  it('a push forward in set 2 settles back into set 3: the later sets keep their spots', () => {
    const { show, a, b } = holding();
    const pushed = placeInSet(show, 1, { [a]: { x: 0, y: 30 } }); // carries into sets 3 and 4
    expect(pushed.sets[3].pos[a]).toEqual({ x: 0, y: 30 });
    const only = onlyThisSet(show, pushed, 1);
    expect(only.sets[1].pos[a]).toEqual({ x: 0, y: 30 });
    expect(only.sets[2].pos[a]).toEqual({ x: 0, y: 28 });
    expect(only.sets[3].pos[a]).toEqual({ x: 0, y: 28 });
    expect(only.sets[2].pos[b]).toBe(show.sets[2].pos[b]); // someone not moved is untouched
  });
  it('leaves other edits alone: notes, earlier sets, and edits that add or remove sets', () => {
    const { show } = holding();
    const noted = setNote(show, 2, 'Hit!');
    expect(onlyThisSet(show, noted, 1)).toBe(noted);
    const more = addSetAfter(show, 1);
    expect(onlyThisSet(show, more, 1)).toBe(more);
  });
  it('says which later sets an edit would carry into', () => {
    const { show, a, b } = holding();
    expect(carriesInto(show, 1, [a])).toEqual([2, 3]);
    const moved = placeInSet(show, 3, { [b]: { x: 8, y: 20 } }); // the flute leaves in set 4
    expect(carriesInto(moved, 1, [b])).toEqual([2, 2]);
    expect(carriesInto(moved, 3, [a, b])).toBeNull(); // the last set
  });
});

describe('rank order and swapping', () => {
  it('ranks section by section, then by number', async () => {
    const { inRankOrder, swapSpots } = await import('./show');
    const { show, a, b } = holding(); // a: a trumpet (first section), b: a flute (second section)
    expect(inRankOrder(show, [b, a])).toEqual([a, b]);
    const swapped = swapSpots(show, 1, a, b);
    expect(swapped.sets[1].pos[a]).toEqual(show.sets[1].pos[b]);
    expect(swapped.sets[3].pos[b]).toEqual(show.sets[1].pos[a]); // carried forward through the holds, like any move
  });
});
