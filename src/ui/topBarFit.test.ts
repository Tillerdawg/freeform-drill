import { describe, expect, it } from 'vitest';
import { nextTucked, tuckedItems } from './topBarFit';

const m = { overflow: false, room: 0, gap: 12, more: 60, widths: { labels: 150, theme: 40, view: 100, support: 70 } };

describe('the top bar makes room step by step', () => {
  it('takes one more step while the bar overflows, up to all eight', () => {
    expect(nextTucked(0, { ...m, overflow: true })).toBe(1);
    expect(nextTucked(8, { ...m, overflow: true })).toBe(8);
  });
  it('shortens the labels before any button moves into More', () => {
    expect(tuckedItems(1)).toEqual([]);
    expect(tuckedItems(2)).toEqual(['theme']);
  });
  it('brings the long labels back only when their extra width fits (no gap: nothing new in the row)', () => {
    expect(nextTucked(1, { ...m, room: 149 })).toBe(1);
    expect(nextTucked(1, { ...m, room: 150 })).toBe(0);
  });
  it('brings a button back only when it fits', () => {
    expect(nextTucked(3, { ...m, room: 111 })).toBe(3); // View needs 100 + 12
    expect(nextTucked(3, { ...m, room: 112 })).toBe(2);
  });
  it('counts the More button it frees when the first button comes back', () => {
    expect(nextTucked(2, { ...m, room: 0, more: 39 })).toBe(2); // the sun/moon needs 40 + 12; More frees 39 + 12
    expect(nextTucked(2, { ...m, room: 0, more: 40 })).toBe(1);
  });
  it('waits when a width was never measured', () => {
    expect(nextTucked(4, { ...m, room: 999, widths: {} })).toBe(4);
  });
  it('lists the tucked buttons in the bar order, Support last to go', () => {
    expect(tuckedItems(0)).toEqual([]);
    expect(tuckedItems(4)).toEqual(['help', 'view', 'theme']);
    expect(tuckedItems(7)).not.toContain('support');
    expect(tuckedItems(8)).toContain('support');
  });
});
