import { describe, expect, it } from 'vitest';

// Every editor dialog looks the same (DECISIONS 2026-12-05): the dialog shadow, an edge that meets 3:1 (muted), and square
// corners. A new dialog that copies an old habit fails here. The camera (Scanner) fills the screen: another kind.
const files = import.meta.glob(['./*.tsx', '../perform/ShareDialog.tsx', '../perform/Perform.tsx', '../print/Print.tsx'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const dialogs = Object.entries(files).filter(([, src]) => /useDialog\(/.test(src) && /role=["{]/.test(src) && !src.includes('className="find-drill"'));

describe('editor dialogs', () => {
  it('finds them', () => expect(dialogs.length).toBeGreaterThanOrEqual(15));
  it.each(dialogs)('%s: each card has the shadow, the muted edge, and square corners', (_, src) => {
    const cards = src.split('\n').filter((l) => l.includes("boxShadow: 'var(--lift)'"));
    expect(cards.length).toBeGreaterThan(0);
    for (const l of cards) {
      expect(l).toContain("border: '1px solid var(--muted)'");
      expect(l).not.toMatch(/borderRadius/);
    }
  });
  it('Find (styled in app/index.html) matches them', async () => {
    const app = (await import('../../app/index.html?raw')).default;
    const card = app.match(/\.find-drill > section \{[^}]*\}/)![0];
    expect(card).toContain('border: 1px solid var(--muted)');
    expect(card).toContain('box-shadow: var(--lift)');
    expect(card).not.toContain('border-radius');
  });
  it("the phone's Who are you? card and its top panels have the same 3:1 edge", async () => {
    const app = (await import('../../app/index.html?raw')).default;
    const sheet = app.match(/\.who-sheet \{ inset: 5vh[^}]*\}/)![0];
    expect(sheet).toContain('border: 1px solid var(--muted)');
    expect(sheet).not.toContain('border-radius');
    expect(app.match(/\.perform-add \{[^}]*\}/)![0]).toContain('border-bottom: 1px solid var(--muted)');
  });
});
