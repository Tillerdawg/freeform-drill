// Share links: the whole show packed into the link itself (compressed), so there's no server to run or pay for.
import { parseShow, withoutNames, type Show } from './show';

export const SHARE_PREFIX = '#show=';
const MAX_BYTES = 40_000_000; // a show with its recording (a 4-minute mp3 is ~6 MB, ~8 MB as text)

const tidy = (_k: string, v: unknown) => (typeof v === 'number' && !Number.isInteger(v) ? Math.round(v * 1000) / 1000 : v);

/**
 * Run bytes through a compression stream. Unpacking stops past `limit` bytes: a tiny link or file can unpack into
 * gigabytes (a "zip bomb"), and the phone's tab would run out of memory before parseShow ever saw it.
 */
export async function pipe(bytes: Uint8Array<ArrayBuffer>, stream: CompressionStream | DecompressionStream, limit = MAX_BYTES): Promise<Uint8Array<ArrayBuffer>> {
  const reader = new Blob([bytes]).stream().pipeThrough(stream).getReader();
  const parts: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.length;
    if (total > limit) { await reader.cancel(); throw new Error('That file is too big to be a show.'); }
    parts.push(value);
  }
  const out = new Uint8Array(total);
  let at = 0;
  for (const p of parts) { out.set(p, at); at += p.length; }
  return out;
}

export const toB64url = (b: Uint8Array) => {
  let s = '';
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
export const fromB64url = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

/** The part after "#show=": the show as compressed, URL-safe text. Positions keep 3 decimals (1/1000 step). */
export async function encodeShow(show: Show): Promise<string> {
  // Names stay out of plain links (anyone with the link can read it); the encrypted hosted file keeps them.
  return toB64url(await pipe(new TextEncoder().encode(JSON.stringify(withoutNames(show), tidy)), new CompressionStream('deflate-raw')));
}

/** Unpack a share link's payload. Links come from anywhere, so the result goes through the same checks as a file. */
export async function decodeShow(payload: string): Promise<Show> {
  let text: string;
  try {
    text = new TextDecoder().decode(await pipe(fromB64url(payload), new DecompressionStream('deflate-raw')));
  } catch {
    throw new Error('This share link is damaged or incomplete. Ask for the link again.');
  }
  return parseShow(text);
}

// ---- Hosted links: for shows too big for a link or a QR code, the link points at a show file stored online.

export const LOAD_PREFIX = '#load=';
const MAX_AUDIO = 25_000_000;

// Locked files: the show is encrypted in the browser (AES-GCM) before it's uploaded, and the key travels only in the
// link's "#" part, which browsers never send to any server. The host stores ciphertext; the link is the password.
const LOCKED = 'freeform-locked';
const KEY_RE = /^[A-Za-z0-9_-]{43}$/; // 32 random bytes, base64url

const importKey = (key: string) => crypto.subtle.importKey('raw', fromB64url(key), 'AES-GCM', false, ['encrypt', 'decrypt']);

export const newKey = () => toB64url(crypto.getRandomValues(new Uint8Array(32)));

async function seal(bytes: Uint8Array<ArrayBuffer>, key: CryptoKey) {
  const iv = crypto.getRandomValues(new Uint8Array(12)); // a fresh nonce for each part
  return { iv: toB64url(iv), data: toB64url(new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, bytes))) };
}

/**
 * The file to upload: the show compressed, then encrypted with `key`. Same key = same link, so phones pick up updates.
 * `audio`: the show's recording, encrypted with the same key, so phones can play along (the show's taps place the counts).
 * `separate`: the recording isn't in the file but stored beside it (FreeFORM's service, `lockAudio`), and the file says so,
 * so a phone that already has this recording (the show's audioId) doesn't download it again with every update.
 */
export async function lockShow(show: Show, key: string, audio?: Blob, separate = false): Promise<string> {
  const k = await importKey(key);
  const packed = await pipe(new TextEncoder().encode(JSON.stringify(show, tidy)), new CompressionStream('deflate-raw'));
  const with_ = !!audio && !!show.music;
  const music = with_ && !separate ? { ...(await seal(new Uint8Array(await audio.arrayBuffer()), k)), type: audio.type } : undefined;
  return JSON.stringify({ format: LOCKED, version: 1, ...(await seal(packed, k)), ...(music ? { audio: music } : {}), ...(with_ && separate ? { audioSeparate: true } : {}) });
}

/** A show's recording on its own, encrypted with the show's key: what's stored beside the show (`lockShow`'s `separate`). */
export async function lockAudio(audio: Blob, key: string): Promise<string> {
  return JSON.stringify({ ...(await seal(new Uint8Array(await audio.arrayBuffer()), await importKey(key))), type: audio.type });
}

const AUDIO_TYPE = /^audio\/[\w.+-]{1,40}$/;

/** Where to get a recording stored beside its show, and whether this device already has it (the show's audioId). */
interface Beside { url: string; fetcher: typeof fetch; has?: (audioId: string) => Promise<boolean> }

async function unlockShow(text: string, key: string | null, beside?: Beside): Promise<Hosted> {
  let f: { format?: unknown; iv?: unknown; data?: unknown; audio?: { iv?: unknown; data?: unknown; type?: unknown }; audioSeparate?: unknown };
  try { f = JSON.parse(text); } catch { return { show: parseShow(text) }; } // parseShow gives the usual "not a show file" message
  if (f?.format !== LOCKED) return { show: parseShow(text) }; // an unlocked show file still works
  if (!key) throw new Error('This link is missing its key. Ask for the link again.');
  if (typeof f.iv !== 'string' || typeof f.data !== 'string') throw new Error('That show file is damaged.');
  const k = await importKey(key);
  const open = async (iv: string, data: string) => {
    try { return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB64url(iv) }, k, fromB64url(data))); } catch {
      throw new Error("This link's key doesn't open the show file. Ask for the link again.");
    }
  };
  const show = parseShow(new TextDecoder().decode(await pipe(await open(f.iv, f.data), new DecompressionStream('deflate-raw'))));
  if (f.audioSeparate === true && show.music && beside && f.audio === undefined) {
    if (await beside.has?.(show.music.audioId)) return { show }; // already on this device: not downloaded again
    // The music is a bonus: if it can't be had right now, the drill still opens, and the next check tries again.
    try {
      const r = await beside.fetcher(beside.url + '/audio', { cache: 'no-cache' });
      if (!r.ok || Number(r.headers.get('Content-Length') ?? 0) > MAX_BYTES) return { show };
      const raw = await r.text();
      if (raw.length > MAX_BYTES) return { show };
      f.audio = JSON.parse(raw);
    } catch { return { show }; }
  }
  const a = f.audio;
  if (a === undefined || !show.music) return { show };
  if (!a || typeof a.iv !== 'string' || typeof a.data !== 'string' || typeof a.type !== 'string' || !AUDIO_TYPE.test(a.type)) throw new Error('That show file is damaged.');
  const bytes = await open(a.iv, a.data);
  if (bytes.length > MAX_AUDIO) throw new Error('The recording in that file is too big.');
  return { show, audio: new Blob([bytes], { type: a.type }) };
}

/** A hosted show and, if the director included it, its recording. */
export interface Hosted { show: Show; audio?: Blob }

/** A short link that makes the performer view download the show file at `fileUrl` (https) and unlock it with `key`. */
export function hostedLink(base: string, fileUrl: string, key: string): string {
  const u = new URL(fileUrl.trim()); // throws on garbage
  if (u.protocol !== 'https:') throw new Error('The show file address must start with https://');
  if (!KEY_RE.test(key)) throw new Error('Bad key.');
  return base + LOAD_PREFIX + encodeURIComponent(u.href) + '&key=' + key;
}

/** The file address and key in a "#load=…" hash (key null for an unlocked file), or null if it isn't one. */
export function parseHosted(hash: string): { url: string; key: string | null } | null {
  if (!hash.startsWith(LOAD_PREFIX)) return null;
  const [enc, ...rest] = hash.slice(LOAD_PREFIX.length).split('&'); // encodeURIComponent leaves no raw "&" in the address
  const key = rest.find((x) => x.startsWith('key='))?.slice(4) ?? null;
  if (key !== null && !KEY_RE.test(key)) return null;
  try {
    const u = new URL(decodeURIComponent(enc));
    return u.protocol === 'https:' ? { url: u.href, key } : null;
  } catch { return null; }
}

/**
 * Download and unlock a hosted show (and its recording, if included). It comes from anywhere, so it's size-capped and
 * checked like any file. `has`: whether this device already has a recording, so one stored beside the show isn't
 * downloaded again (without it, the recording is always fetched: the Share dialog's check).
 */
export async function fetchHosted(hash: string, fetcher: typeof fetch = fetch, has?: (audioId: string) => Promise<boolean>): Promise<Hosted> {
  const h = parseHosted(hash);
  if (!h) throw new Error('This link is damaged or incomplete. Ask for the link again.');
  let res: Response;
  try { res = await fetcher(h.url, { cache: 'no-cache' }); } catch {
    throw new Error("Couldn't download the show. Check your connection, or that the file allows other sites to read it.");
  }
  if (res.status === 404) throw new Error("This show isn't online anymore. Ask your director for a new link.");
  if (!res.ok) throw new Error(`Couldn't download the show (the server said ${res.status}).`);
  if (Number(res.headers.get('Content-Length') ?? 0) > MAX_BYTES) throw new Error('That file is too big to be a show.'); // don't download it first
  const text = await res.text();
  if (text.length > MAX_BYTES) throw new Error('That file is too big to be a show.');
  return unlockShow(text, h.key, { url: h.url, fetcher, has });
}

export const fetchShow = (hash: string, fetcher: typeof fetch = fetch) => fetchHosted(hash, fetcher).then((r) => r.show);

/** The FreeFORM part ("#show=…" or "#load=…") of a pasted message or scanned QR code, or null. */
export function linkHash(text: string): string | null {
  const m = text.match(/#(show|load)=\S+/);
  return m ? m[0] : null;
}
