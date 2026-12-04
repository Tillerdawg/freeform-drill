/**
 * FreeFORM's own section letters for the editor's field (Jason's design, 2026-12-04): every letter and digit fills the
 * same 6-by-10 box and is drawn around a dot at the performer's exact spot, so there's no guessing where inside an H or
 * a P the performer stands. Rounded strokes, light weight, and a heavier dot, like a bead on a wire.
 * Paths are on a 10-unit-tall grid, y down, with the spot at (0,0).
 */
const GLYPHS: Record<string, string> = {
  A: 'M-3 5L0 -5L3 5M-2.04 1.8H2.04',
  B: 'M-3 5V-5H0.5A2.5 2.5 0 0 1 0.5 0H-3M0.5 0A2.5 2.5 0 0 1 0.5 5H-3',
  C: 'M1.86 -3.92A3 5 0 1 0 1.86 3.92',
  D: 'M-3 -5V5H0A3 5 0 0 0 0 -5Z',
  E: 'M3 -5H-3V5H3M-3 0H0',
  F: 'M3 -5H-3V5M-3 0H0',
  G: 'M1.86 -3.92A3 5 0 1 0 3 0H0',
  H: 'M-3 -5V5M3 -5V5M-3 0H3',
  I: 'M-3 -5H3M0 -5V5M-3 5H3',
  J: 'M-3 -5H3M0 -5V3A1.5 2 0 0 1 -3 3',
  K: 'M-3 -5V5M3 -5L-3 1M-0.8 -1.2L3 5',
  L: 'M-3 -5V5H3',
  M: 'M-3 5V-5L0 0L3 -5V5',
  N: 'M-3 5V-5L3 5V-5',
  O: 'M0 -5A3 5 0 1 0 0 5A3 5 0 1 0 0 -5Z',
  P: 'M-3 5V-5H0.5A2.5 2.5 0 0 1 0.5 0H-3',
  Q: 'M0 -5A3 5 0 1 0 0 5A3 5 0 1 0 0 -5ZM1 2.2L3.2 5.4',
  R: 'M-3 5V-5H0.5A2.5 2.5 0 0 1 0.5 0H-3M0 0L3 5',
  S: 'M3 -3.8C2 -5.4 -3 -5.6 -3 -2.6C-3 0 3 0 3 2.6C3 5.6 -2 5.4 -3 3.8',
  T: 'M-3 -5H3M0 -5V5',
  U: 'M-3 -5V1.5A3 3.5 0 0 0 3 1.5V-5',
  V: 'M-3 -5L0 5L3 -5',
  W: 'M-3 -5L-1.5 5L0 0L1.5 5L3 -5',
  X: 'M-3 -5L3 5M3 -5L-3 5',
  Y: 'M-3 -5L0 0L3 -5M0 0V5',
  Z: 'M-3 -5H3L-3 5H3',
  '0': 'M0 -5A3 5 0 1 0 0 5A3 5 0 1 0 0 -5ZM2 -3.5L-2 3.5', // slashed, so it isn't an O
  '1': 'M-2.2 -3.4L0 -5V5M-3 5H3',
  '2': 'M-3 -2.6C-3 -6.2 3 -6.2 3 -2.4C3 0 -3 2.2 -3 5H3',
  '3': 'M-3 -4C-1.6 -5.6 3 -5.6 3 -2.6C3 -0.8 1.2 0 0 0C1.2 0 3 0.8 3 2.6C3 5.6 -1.6 5.6 -3 4',
  '4': 'M1.5 5V-5L-3 1.6H3',
  '5': 'M2.8 -5H-2.4L-2.8 -0.4C-0.6 -1.6 3 -1.2 3 2C3 5.6 -1.8 5.6 -3 4',
  '6': 'M2.4 -5C-0.8 -4.4 -3 -1.8 -3 2.2A3 2.8 0 1 0 3 2.2A3 2.8 0 1 0 -3 2.2',
  '7': 'M-3 -5H3L-0.8 5',
  '8': 'M0 0A2.6 2.5 0 1 1 0 -5A2.6 2.5 0 1 1 0 0A3 2.5 0 1 0 0 5A3 2.5 0 1 0 0 0Z',
  '9': 'M-2.4 5C0.8 4.4 3 1.8 3 -2.2A3 2.8 0 1 0 -3 -2.2A3 2.8 0 1 0 3 -2.2',
};

/**
 * Where each character of a section letter sits, in grid units from the spot, or null if one has no drawing here.
 * One letter is centered on the dot; two sit either side of it, with room for the dot between (Jason); three put the
 * dot in the middle letter.
 */
export function dotLayout(text: string): { ch: string; dx: number }[] | null {
  const chars = [...text.trim().toUpperCase()];
  if (!chars.length || chars.length > 3 || chars.some((c) => !GLYPHS[c])) return null;
  const step = chars.length === 2 ? 9.4 : 8; // a letter is 6 wide; two letters leave a wider gap for the dot
  return chars.map((ch, i) => ({ ch, dx: (i - (chars.length - 1) / 2) * step }));
}

const paths = new Map<string, Path2D>();
const path = (ch: string) => paths.get(ch) ?? paths.set(ch, new Path2D(GLYPHS[ch])).get(ch)!;

/**
 * Draws a section letter on its dot, always upright (like drawGlyph, which it stands in for). `size`: the old letter's font
 * size, so the two take the same room. `badge`: a filled pill behind it (selected), with an optional `ring`.
 * Returns false if it has no drawing for the text.
 */
export function drawDotLetters(ctx: CanvasRenderingContext2D, at: { x: number; y: number }, text: string, fontSize: number, color: string, outline: string, badge?: string, ring?: string): boolean {
  const layout = dotLayout(text);
  if (!layout) return false;
  const m = ctx.getTransform(), { x, y } = m.transformPoint(at), size = fontSize * Math.hypot(m.a, m.b);
  const h = size * 0.8, u = h / 10, sw = Math.max(1, h * 0.11), dw = h * 0.15, r = h * 0.2; // the dot a bit heavier than a regular-weight stroke, so it reads as a bead
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (badge) {
    const half = Math.max(size * 0.62, (Math.abs(layout[0].dx) + 3) * u + size * 0.3);
    ctx.fillStyle = badge; ctx.beginPath(); ctx.roundRect(x - half, y - size * 0.62, half * 2, size * 1.24, size * 0.62); ctx.fill();
    if (ring) { ctx.lineWidth = Math.max(1.5, size * 0.1); ctx.strokeStyle = ring; ctx.stroke(); }
  }
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const strokeAll = (w: number, style: string) => {
    ctx.strokeStyle = style; ctx.lineWidth = w / u;
    for (const { ch, dx } of layout) { ctx.setTransform(u, 0, 0, u, x + dx * u, y); ctx.stroke(path(ch)); }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  };
  if (!badge) strokeAll(sw + 2 * size * 0.09, outline); // a dark edge so yard lines don't run through the letter
  strokeAll(sw, color);
  // The dot goes on top with a thin edge of its own, so it stands apart from any stroke it touches.
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = color; ctx.fill();
  ctx.lineWidth = Math.max(0.8, dw * 0.3); ctx.strokeStyle = badge ?? outline; ctx.stroke();
  ctx.restore();
  return true;
}
