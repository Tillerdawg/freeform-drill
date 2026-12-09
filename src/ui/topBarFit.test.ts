import { describe, expect, it } from 'vitest';
import { nextTucked, tuckedItems } from './topBarFit';

const m = { overflow: false, room: 0, gap: 12, more: 60, widths: { theme: 40, view: 100, support: 70 } };

describe('the top bar tucks buttons into More', () => {
  it('tucks one more while the bar overflows, up to all seven', () => {
    expect(nextTucked(0, { ...m, overflow: true })).toBe(1);
    expect(nextTucked(7, { ...m, overflow: true })).toBe(7);
  });
  it('brings the next one back only when it fits', () => {
    expect(nextTucked(2, { ...m, room: 111 })).toBe(2); // View needs 100 + 12
    expect(nextTucked(2, { ...m, room: 112 })).toBe(1);
  });
  it('counts the More button it frees when the last one comes back', () => {
    expect(nextTucked(1, { ...m, room: 0, more: 39 })).toBe(1); // the sun/moon needs 40 + 12; More frees 39 + 12
    expect(nextTucked(1, { ...m, room: 0, more: 40 })).toBe(0);
  });
  it('waits when a width was never measured', () => {
    expect(nextTucked(3, { ...m, room: 999, widths: {} })).toBe(3);
  });
  it('lists the tucked items left to right', () => {
    expect(tuckedItems(0)).toEqual([]);
    expect(tuckedItems(3)).toEqual(['help', 'view', 'theme']);
    expect(tuckedItems(6)).not.toContain('support'); // Support is the last to go
    expect(tuckedItems(7)).toContain('support');
  });
});
