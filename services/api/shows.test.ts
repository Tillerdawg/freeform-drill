import { describe, expect, it } from 'vitest';
import { checkLocked, checkLockedAudio, day, hashToken, ID_RE, KEEP_DAYS, MAX_BYTES, newId, newToken, sameHash, seenDue, stale } from './src/shows';

const locked = (extra: Record<string, unknown> = {}) => JSON.stringify({ format: 'freeform-locked', version: 1, iv: 'abc_-1', data: 'QUJD', ...extra });

describe('the upload service', () => {
  it('stores only locked FreeFORM show files', () => {
    expect(checkLocked(locked())).toBeNull();
    expect(checkLocked(locked({ audio: { iv: 'x', data: 'y', type: 'audio/mpeg' } }))).toBeNull();
    for (const bad of ['not json', '{}', JSON.stringify({ title: 'Opener', sets: [] }), locked({ version: 2 }), locked({ iv: 'has spaces' }),
      locked({ audio: { iv: 'x', data: 'y', type: 'text/html' } }), locked({ note: 'anything else' }), JSON.stringify({ format: 'freeform-locked', version: 1, iv: 'a' })])
      expect(checkLocked(bad), bad.slice(0, 40)).toMatch(/locked FreeFORM show file/);
    expect(checkLocked('x'.repeat(MAX_BYTES + 1))).toMatch(/too big/);
  });
  it('stores only locked recordings beside a show, and lets a show say its recording is stored there', () => {
    const rec = { iv: 'abc_-1', data: 'QUJD', type: 'audio/mpeg' };
    expect(checkLockedAudio(JSON.stringify(rec))).toBeNull();
    expect(checkLockedAudio(JSON.stringify({ ...rec, type: 'text/html' }))).not.toBeNull();
    expect(checkLockedAudio(JSON.stringify({ ...rec, extra: 1 }))).not.toBeNull();
    expect(checkLockedAudio(JSON.stringify({ ...rec, data: 'not base64!' }))).not.toBeNull();
    expect(checkLockedAudio('nope')).not.toBeNull();
    const show = { format: 'freeform-locked', version: 1, iv: 'abc', data: 'QUJD' };
    expect(checkLocked(JSON.stringify({ ...show, audioSeparate: true }))).toBeNull();
    expect(checkLocked(JSON.stringify({ ...show, audioSeparate: 'yes' }))).not.toBeNull();
  });
  it('makes ids that can’t be guessed and tokens it keeps only a hash of', async () => {
    const a = newId(), b = newId();
    expect(a).toMatch(ID_RE); expect(a).not.toBe(b);
    const t = newToken(), h = await hashToken(t);
    expect(h).toMatch(/^[0-9a-f]{64}$/);
    expect(sameHash(await hashToken(t), h)).toBe(true);
    expect(sameHash(await hashToken(newToken()), h)).toBe(false);
    expect(sameHash('abc', 'abcd')).toBe(false);
  });
  it('cleans up a show only after six months with no opens or updates', () => {
    const now = Date.UTC(2027, 10, 10), keep = KEEP_DAYS * 86_400_000;
    expect(KEEP_DAYS).toBeGreaterThanOrEqual(182); // a marching season fits
    expect(stale(now, now - keep - 1)).toBe(true);
    expect(stale(now, now - keep - 1, now - 5 * 86_400_000)).toBe(false); // opened last week
    expect(stale(now, now - 1000)).toBe(false);
    expect(day(Date.UTC(2026, 10, 10, 23))).toBe('2026-11-10');
  });
  it('notes "last opened" at most once a week, to save KV writes', () => {
    const now = Date.UTC(2026, 10, 16, 12);
    expect(seenDue(now, null)).toBe(true);
    expect(seenDue(now, '2026-11-16')).toBe(false);
    expect(seenDue(now, '2026-11-10')).toBe(false); // 6.5 days ago
    expect(seenDue(now, '2026-11-09')).toBe(true); // 7.5 days ago
    expect(seenDue(now, 'garbage')).toBe(true);
  });
});
