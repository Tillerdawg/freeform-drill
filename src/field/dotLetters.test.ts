import { describe, expect, it } from 'vitest';
import { dotLayout } from './dotLetters';

describe('dotLayout', () => {
  it('has a drawing for every capital letter and digit, and takes lowercase', () => {
    for (const c of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789') expect(dotLayout(c)).toEqual([{ ch: c, dx: 0 }]);
    expect(dotLayout(' h ')).toEqual([{ ch: 'H', dx: 0 }]);
  });

  it('puts the dot between two letters and inside the middle one of three', () => {
    expect(dotLayout('TP')).toEqual([{ ch: 'T', dx: -4.7 }, { ch: 'P', dx: 4.7 }]); // 6-wide letters leave a 3.4 gap for the dot
    expect(dotLayout('SN1')?.map((g) => g.dx)).toEqual([-8, 0, 8]);
  });

  it("returns null for what it can't draw, so the old letters are used", () => {
    for (const t of ['', 'H&', 'É', 'ABCD']) expect(dotLayout(t)).toBeNull();
  });
});
