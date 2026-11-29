import { describe, expect, it } from 'vitest';
import { importSummary } from './importSummary';
import { practiceShow, sampleShow } from './sample';

describe('the summary after an import', () => {
  it('says what came in: performers, sets, measures, routes, and the recording', () => {
    const show = sampleShow();
    const s = importSummary({ ...show, music: { name: 'Opener.mp3', audioId: 'a1', taps: [] } }, { audio: true, notes: [] });
    expect(s.came[0]).toMatch(/^47 performers in \d+ sections/);
    expect(s.came[1]).toMatch(new RegExp(`^${show.sets.length} sets \\(1 to ${show.sets.at(-1)!.name}\\), \\d+ counts\\.$`));
    expect(s.came).toContain('The recording ("Opener.mp3"), timed to the counts.');
  });

  it('lists the tempos, and that the recording sets the pace when there is one', () => {
    const show = { ...sampleShow(), tempo: 96 }; // the sample show changes to 132 at set 3
    expect(importSummary(show, { audio: false, notes: [] }).came).toContain('Tempos, opening at 96, with a change at set 3 (132).');
    const withMusic = importSummary({ ...show, music: { name: 'Opener.mp3', audioId: 'a1', taps: [] } }, { audio: true, notes: [] });
    expect(withMusic.came.some((l) => l.startsWith('Tempos,') && l.endsWith('Playing with the recording, the music sets the pace.'))).toBe(true);
  });

  it('says when only the timing came, not the recording', () => {
    const s = importSummary({ ...sampleShow(), music: { name: 'Opener.mp3', audioId: 'a1', taps: [] } }, { audio: false, notes: [] });
    expect(s.came.some((l) => l.includes('but not the recording itself'))).toBe(true);
  });

  it("lists the importer's notes first, then what Review finds, with the problems to go to", () => {
    const s = importSummary(practiceShow(), { audio: false, notes: ['Not brought in: midsets.'] });
    expect(s.check[0]).toBe('Not brought in: midsets.');
    expect(s.check.slice(1).every((l) => l.startsWith('Review finds '))).toBe(true);
    expect(s.check.length).toBeGreaterThan(1);
    expect(s.issues.length).toBeGreaterThan(0);
  });

  it('names the step limit: over 4-to-5, or the show\'s own', () => {
    expect(importSummary(practiceShow(), { audio: false, notes: [] }).check.some((l) => /steps over 4-to-5\.$/.test(l))).toBe(true);
    expect(importSummary({ ...practiceShow(), stepLimit: 3 }, { audio: false, notes: [] }).check.some((l) => /steps over 3-to-5\.$/.test(l))).toBe(true);
  });

  it('has nothing to check for a clean show', () => {
    expect(importSummary(sampleShow(), { audio: false, notes: [] }).check).toEqual([]);
  });
});
