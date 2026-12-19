import { useEffect, useState } from 'react';
import { askConfirm } from '../ui/ConfirmDialog';
import { encodeShow, fetchHosted, hostedLink, linkHash, lockAudio, lockShow, newKey, parseHosted, SHARE_PREFIX } from '../engine/share';
import { qrSvg } from '../engine/qr';
import { QrExport } from './QrExport';
import { forPhones, namesInNotes, nextRevision, revisionLabel, type Show } from '../engine/show';
import { FIELD, QR_LOGO } from '../ui/palette'; // the QR code's white: scanners need it
import { synced } from '../engine/music';
import { getAudio } from '../ui/audioStore';
import { useDialog } from '../ui/useDialog';
import { cloudUrl, publishCloud, publishingMessage, readPublishingCode, unpublishCloud, type CloudShow } from '../engine/cloud';
import { getPublishing, loadCloud, loadLinks, saveCloud, saveLink, setPublishing } from '../ui/publishing';
import { personCheck } from '../ui/turnstile';

// Publishing to a director's own GitHub repository was removed (2026-12-02): clear any token it left in this browser.
try { localStorage.removeItem('freeform:github'); } catch { /* storage blocked */ }

// The key of a locked file downloaded but not yet linked: kept from the moment it's made, so closing the dialog to upload
// the file doesn't lose it (a lost key leaves the uploaded file unopenable).
const KEYS = 'freeform:pending-keys';
const loadKeys = (): Record<string, string> => { try { return JSON.parse(localStorage.getItem(KEYS) ?? '{}') ?? {}; } catch { return {}; } };
const saveKeyFor = (id: string, key: string | null) => {
  try { const k = loadKeys(); if (key) k[id] = key; else delete k[id]; localStorage.setItem(KEYS, JSON.stringify(k)); } catch { /* not remembered */ }
};

/** Make a link that opens this show in the performer view. The show travels inside the link. */
export function ShareDialog({ show, setShow, onClose, published }: { show: Show; setShow: (f: (s: Show) => Show) => void; onClose: () => void; published: (s: Show) => void }) {
  // A file headed for phones gets the next revision number, kept in the show once it's out (charts print it too).
  const next = (): Show => nextRevision(show);
  const [url, setUrl] = useState('');
  const [note, setNote] = useState('');
  useEffect(() => { encodeShow(show).then((code) => setUrl(location.origin + location.pathname + SHARE_PREFIX + code)); }, [show]);
  const dialog = useDialog(onClose);
  const failed = (m: string) => m.startsWith('✗'); // busy, check, and note start with ✗ when something went wrong. key= on each: a new element, so a screen reader announces the alert
  const kb = Math.ceil(url.length / 1024);
  const qr = url ? qrSvg(url, QR_LOGO) : null; // the logo goes in when the link is short enough
  // Hosted link. The field takes a file address, or an existing hosted link (whose key then locks the updated file).
  const sid = show.id ?? show.title, saveKey = (k: string | null) => saveKeyFor(sid, k);
  const [field, setField] = useState(() => loadLinks()[sid] ?? loadLinks()[show.title] ?? '');
  const [madeKey, setMadeKey] = useState<string | null>(() => loadKeys()[sid] ?? loadKeys()[show.title] ?? null);
  const [cloud, setCloud] = useState<CloudShow | null>(() => loadCloud()[sid] ?? null);
  const [mode, setMode] = useState<'send' | 'live'>(field || cloud ? 'live' : 'send'); // starts on Keep phones up to date once it's in use
  const named = namesInNotes(show); // roster names typed into notes, which a plain link carries
  const pasted = (() => { const h = linkHash(field); return h ? parseHosted(h) : null; })();
  const fileUrl = pasted ? pasted.url : field.trim();
  const key = pasted ? pasted.key : madeKey;
  const base = location.origin + location.pathname;
  const hosted = (() => { try { return fileUrl && key ? hostedLink(base, fileUrl, key) : ''; } catch { return ''; } })();
  const badUrl = !!fileUrl && (() => { try { return new URL(fileUrl).protocol !== 'https:'; } catch { return true; } })();
  const hostedQr = hosted ? qrSvg(hosted, QR_LOGO) : null;
  // The recording can ride along in the locked file, so phones play the drill with the music (share links can't carry it).
  const [audio, setAudio] = useState<Blob | null>(null);
  const [withMusic, setWithMusic] = useState(true);
  useEffect(() => { if (synced(show.music)) getAudio(show.music.audioId).then((b) => setAudio(b ?? null)); }, [show.music]);
  const [check, setCheck] = useState('');
  useEffect(() => {
    setCheck('');
    if (!hosted) return;
    saveLink(sid, hosted);
    const t = setTimeout(() => {
      setCheck('Checking the link…');
      fetchHosted(hosted.slice(hosted.indexOf('#')))
        .then((r) => setCheck(`✓ Checked: this link opens “${r.show.title}”${r.audio ? ' with its music' : ''}.`))
        .catch((e: Error) => setCheck(`✗ ${e.message}`));
    }, 600);
    return () => clearTimeout(t);
  }, [hosted, sid]);
  const download = async () => {
    const k = key ?? newKey();
    if (!pasted) { setMadeKey(k); saveKey(k); }
    const s = next();
    const blob = new Blob([await lockShow(forPhones(s), k, withMusic && audio ? audio : undefined)], { type: 'application/octet-stream' });
    published(s);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${show.title.replace(/[^\w\- ]+/g, '').trim() || 'show'}.freeform-locked`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const [busy, setBusy] = useState('');
  // One click with FreeFORM's own service: lock (with this link's key), upload, show the link. No account or setup.
  const onService = !!cloud && fileUrl === cloudUrl(cloud.id);
  const publishFF = async () => {
    setBusy('Publishing…');
    try {
      const k = key ?? newKey();
      const s = next();
      // The recording is stored beside the show, and sent only when it's new, so a drill update doesn't send the music again.
      const music = withMusic && audio && s.music ? { id: s.music.audioId, file: () => lockAudio(audio, k) } : undefined;
      const r = await publishCloud(await lockShow(forPhones(s), k, music ? audio! : undefined, true), cloud, fetch, music, () => personCheck());
      const replaced = r.fresh && !!hosted; // a new address: the link they had stops updating
      saveCloud(sid, r); setCloud(r); setField(hostedLink(base, cloudUrl(r.id), k)); saveKey(null); published(s);
      const at = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
      setBusy((r.fresh
        ? `Published revision ${s.revision}, ${at}. Send this link to your band.${replaced ? ' It’s a new link: phones with the old one keep their copy but won’t get updates.' : ''}`
        : `Published revision ${s.revision}, ${at}. Phones that already have the show get this version the next time they open it (within a minute or so).`)
        + (r.audioFailed ? ` The music didn't go up (${r.audioFailed}), so phones get the drill without it for now. Publish again to try the music again.` : ''));
    } catch (e) { setBusy(`✗ ${e instanceof Error ? e.message : String(e)}`); }
  };
  // Moving to another device: the recovery code carries the link and the edit token (Full backup carries them too).
  const [code, setCode] = useState('');
  const takeCode = async () => {
    const p = readPublishingCode(code);
    if (!p) { setBusy("✗ That isn't a FreeFORM recovery code. Copy the whole code from the other device."); return; }
    if (p.show?.id && p.show.id !== show.id && !await askConfirm({ title: 'Use a code for another show?', ok: 'Use it anyway', danger: true,
      text: `This code is for "${p.show.title || 'another show'}", and the show open here is "${show.title}". Publishing here would replace that show on phones with this one.` })) return;
    setPublishing(sid, p); setCloud(p.cloud ?? null); setField(p.link); setMadeKey(null); saveKey(null); setCode('');
    setBusy(p.cloud ? 'Done: this browser can now update that link. Click Publish update after your edits.' : 'Done: this browser has the link. To update it, publish the file where it was hosted before.');
  };
  const codeMessage = onService && cloud && hosted ? publishingMessage(getPublishing(sid, show.title) ?? { link: hosted, cloud }, show.title) : '';
  const stopSharing = async () => {
    if (!cloud || !await askConfirm({ title: 'Take this show off FreeFORM\'s service?', ok: 'Take it offline', danger: true,
      text: 'The link stops working. Phones that already have the show keep the copy they have, but get no more updates.' })) return;
    setBusy('Taking it offline…');
    try {
      await unpublishCloud(cloud);
      saveCloud(sid, null); saveLink(sid, null); setCloud(null); setField(''); setMadeKey(null); saveKey(null);
      setBusy('Taken offline. Publish again for a new link.');
    } catch (e) { setBusy(`✗ ${e instanceof Error ? e.message : String(e)}`); }
  };
  const copy = async (text: string) => {
    try { await navigator.clipboard.writeText(text); setNote('Link copied.'); } catch { setNote('✗ Copy failed: select the link and copy it.'); }
  };
  const small: React.CSSProperties = { fontSize: 12, margin: '6px 0' };
  return (
    <div ref={dialog} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Share with performers" style={{ position: 'fixed', inset: 0, background: 'var(--backdrop)', display: 'grid', placeItems: 'center', zIndex: 10 }}>
      <div style={{ background: 'var(--bg)', border: '1px solid var(--muted)', padding: 20, width: 460, maxWidth: 'calc(100vw - 32px)', boxShadow: 'var(--lift)', maxHeight: 'calc(100dvh - 32px)', overflowY: 'auto', fontSize: 14 }}>
        <h2 style={{ margin: '0 0 8px', fontSize: 18 }}>Share with performers</h2>
        <p style={{ margin: '0 0 8px' }}>Two ways to get <strong>{show.title}</strong> onto performers' and staff members' phones, where they pick who they are:</p>
        <div role="group" aria-label="How to share" style={{ display: 'flex', gap: 8, margin: '0 0 12px' }}>
          <button aria-pressed={mode === 'send'} onClick={() => setMode('send')} style={{ flex: 1 }}>Send this version</button>
          <button aria-pressed={mode === 'live'} onClick={() => setMode('live')} style={{ flex: 1 }}>Keep phones up to date</button>
        </div>
        {revisionLabel(show).endsWith('+ changes') && (
          <p role="status" style={{ margin: '0 0 12px' }}>
            <strong>Changed since revision {show.revision}.</strong> Published phones still have revision {show.revision}, and paper you print now says "rev {show.revision} + changes." Publish again (under <strong>Keep phones up to date</strong>) to send the changes.
          </p>
        )}
        {mode === 'send' ? <>
          <p style={{ margin: '0 0 6px' }}>
            A link (and QR code) with this version of the show inside it. Send it by text, email, or a team app. Phones save it, and it works offline.
            No account or server is involved. Edits you make later aren't sent: send a new link.
          </p>
          <p style={{ margin: '0 0 8px' }}>
            <strong>Included:</strong> the drill, sets, counts, and notes. <strong>Not included:</strong> the roster's names (anyone with the link can read it, so keep names out of notes too) and the music (a link can't carry audio).
          </p>
          {named.length > 0 && <p role="alert" style={{ margin: '0 0 8px', padding: '6px 8px', border: '2px solid var(--danger)' }}>
            <strong>⚠ Names in the notes:</strong> {named.length > 5 ? `${named.slice(0, 5).join(', ')}, and ${named.length - 5} more` : named.join(', ')}.
            {' '}This link carries the notes, so anyone with it can read them. Take the names out of the notes, or use <strong>Keep phones up to date</strong>, which locks the show.
          </p>}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input aria-label="Share link" readOnly value={url || 'Making the link…'} onFocus={(e) => e.currentTarget.select()}
              style={{ flex: 1, minWidth: 0 }} />
            <button className="primary" disabled={!url} onClick={() => copy(url)}>Copy link</button>
          </div>
          <p style={{ margin: '6px 0 12px', fontSize: 12, opacity: 0.75 }}>
            {url && `${kb} KB link. `}Anyone with the link can view the show.
          </p>
          {url && (!qr || url.length > 1200) && <div style={{ display: 'grid', gap: 6, justifyItems: 'start', margin: '0 0 12px' }}>
            <strong>{qr ? 'QR code is hard to scan from a distance' : 'Link is too long for a QR code'}</strong>
            <span style={{ fontSize: 12 }}>{qr ? 'For a slide or handout, publish a shorter link with a simpler code.' : 'Copy the link to share this version, or publish a shorter link for a QR code.'}</span>
            <button onClick={() => setMode('live')}>Use Keep phones up to date</button>
          </div>}
          {qr && <div role="img" aria-label="QR code for the share link" style={{ background: FIELD.white, width: 200, margin: '0 auto 12px' }} dangerouslySetInnerHTML={{ __html: qr }} />}
          {qr && <QrExport text={url} title={show.title} />}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end', margin: '0 0 12px' }}>
            <button disabled={!url} onClick={() => { location.hash = url.slice(url.indexOf('#')); }}
              title="Switch this app to the performer view of this show (← Editor comes back)">Open performer view here</button>
            {'share' in navigator && <button disabled={!url} onClick={() => navigator.share({ title: show.title, url }).catch(() => {})}>Share…</button>}
          </div>
        </> : <>
          <p style={{ margin: '0 0 8px' }}>
            One short link that stays the same. When you publish an update, phones get it the next time they open the show with a connection.
          </p>
          {/* Jason: make sure directors know the file is encrypted and unreadable without their key. */}
          <div role="note" aria-label="Your show is encrypted" style={{ border: '1px solid var(--green-line)', borderRadius: 8, padding: '8px 12px', margin: '0 0 12px' }}>
            <strong>Your show is encrypted before it leaves this computer.</strong>
            <p style={{ margin: '6px 0 0' }}>
              FreeFORM locks the show in this browser with a secret key, and that key is only in your link (the part after the #, which
              browsers never send to any server). The file that goes online is unreadable without it: no one can open your show, not even
              FreeFORM, unless they have your link.
            </p>
            <p style={{ margin: '6px 0 0' }}>
              So the link is the password. Share it only with your band. This browser remembers it, but keep a copy too: without the link,
              no one can recover the key.
            </p>
          </div>
          <p style={{ margin: '0 0 8px' }}>
            <strong>Included:</strong> the drill, sets, counts, notes{show.hideNames ? '' : ", and performers' names"}{synced(show.music) ? ', and the music if you include it below' : ''}.
            {show.hideNames && <> <strong>Not included:</strong> the roster's names. Phones show drill numbers (B5, P1).</>}
          </p>
          {show.performers.some((p) => p.name) && <label style={{ display: 'block', fontSize: 12, margin: '0 0 6px' }}><input type="checkbox" checked={!!show.hideNames}
            onChange={(e) => { const on = e.target.checked; setShow((s) => { const { hideNames: _, ...rest } = s; return on ? { ...rest, hideNames: true } : rest; }); }} />{' '}
            Leave names out: phones show drill numbers only (saved with the show; takes effect when you publish)</label>}
          {show.hideNames && named.length > 0 && <p role="note" style={{ ...small, margin: '0 0 6px', color: 'var(--warn)' }}>⚠ Names also appear in the notes or field text ({named.slice(0, 3).join(', ')}{named.length > 3 ? '…' : ''}), and those still go.</p>}
          {audio && <label style={{ display: 'block', fontSize: 12, margin: '0 0 6px' }}><input type="checkbox" checked={withMusic} onChange={(e) => setWithMusic(e.target.checked)} />{' '}
            Include the music ({show.music!.name}, {(audio.size / 1e6).toFixed(1)} MB), so phones play the drill with it</label>}
          {!audio && synced(show.music) && <p style={{ ...small, margin: '0 0 6px' }}>To include the music, load {show.music!.name} in Music ▾ first.</p>}
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <button className={hosted ? undefined : 'primary'} disabled={busy === 'Publishing…'} onClick={publishFF}>{onService ? 'Publish update' : 'Publish to phones'}</button>
            <span style={{ fontSize: 12, opacity: 0.8 }}>Free, with no account. Shows nobody opens for six months are deleted.</span>
          </div>
          {busy && <p key={failed(busy) ? 'alert' : 'status'} role={failed(busy) ? 'alert' : 'status'} style={{ fontSize: 12, margin: '6px 0 0', color: failed(busy) ? 'var(--danger)' : undefined }}>{busy}</p>}
          {hosted && <>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 }}>
              <input aria-label="Published link" readOnly value={hosted} onFocus={(e) => e.currentTarget.select()} style={{ flex: 1, minWidth: 0 }} />
              <button className="primary" onClick={() => copy(hosted)}>Copy link</button>
            </div>
            {hostedQr && <div role="img" aria-label="QR code for the hosted link" style={{ background: FIELD.white, width: 200, margin: '8px auto' }} dangerouslySetInnerHTML={{ __html: hostedQr }} />}
            {hostedQr && <QrExport text={hosted} title={show.title} />}
            <p key={failed(check) ? 'alert' : 'status'} role={failed(check) ? 'alert' : 'status'} style={{ fontSize: 12, margin: '4px 0', color: failed(check) ? 'var(--danger)' : undefined }}>{check}</p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, flexWrap: 'wrap' }}>
              {onService && <button onClick={stopSharing} title="Take the show off FreeFORM's service: the link stops working">Stop sharing</button>}
            </div>
            <p style={{ fontSize: 12, opacity: 0.75, margin: '6px 0 0' }}>
              <strong>To update</strong> after edits, publish again: the link stays the same, and phones pick up the new version. <strong>To cut off a
              link</strong> (say, a student leaves the program), click <strong>Stop sharing</strong>, then publish again for a new link.
            </p>
          </>}
          {onService && cloud && hosted && (
            <details style={{ margin: '12px 0 0' }}>
              <summary>Use on another device</summary>
              <p style={small}>
                Got a new computer or iPad? This code lets it keep updating this same link, so students don't need a new one. Email it to
                yourself, or copy it somewhere safe: the instructions travel with it. On the new device, click <strong>Open from a link or recovery code…</strong>
                (click the show's name, then <strong>My shows…</strong>) and paste the whole message. <strong>Keep it private:</strong> like the link, it's a
                password, and it can also change the show. A <strong>Full backup</strong> file carries it too.
              </p>
              <textarea aria-label="Recovery code" readOnly rows={5} value={codeMessage} onFocus={(e) => e.currentTarget.select()}
                style={{ width: '100%', boxSizing: 'border-box', font: 'inherit', fontSize: 11 }} />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, flexWrap: 'wrap' }}>
                <a className="button-link" href={`mailto:?subject=${encodeURIComponent(`FreeFORM Drill recovery code: ${show.title || 'Untitled show'}`)}&body=${encodeURIComponent(codeMessage)}`}>Email it to yourself</a>
                <button onClick={() => copy(codeMessage)}>Copy recovery code</button>
              </div>
            </details>
          )}
          {!onService && (
            <details style={{ margin: '12px 0 0' }}>
              <summary>Published this show from another device?</summary>
              <p style={small}>Paste the recovery code from that device (under <strong>Use on another device</strong> there), and this browser can update the same link.</p>
              <div style={{ display: 'flex', gap: 6 }}>
                <input aria-label="Paste a recovery code" placeholder="FREEFORM-PUBLISHING-1.…" value={code} onChange={(e) => setCode(e.target.value)} style={{ flex: 1, font: 'inherit', fontSize: 12 }} />
                <button disabled={!code.trim()} onClick={takeCode}>Use code</button>
              </div>
            </details>
          )}
          <details style={{ margin: '12px 0' }}>
            <summary>Other ways to host it</summary>
            <p style={small}>The same locked file, kept somewhere of your own instead of FreeFORM's service.</p>
            <ol style={{ margin: '6px 0', paddingLeft: 20, fontSize: 12 }}>
              <li><button onClick={download}>Download locked show file</button></li>
              <li>Put it online. On GitHub: in a repository (public is fine: the file is encrypted), <em>Add file → Upload files</em>,
                then open the file and copy its <em>Raw</em> link. Uploading again with the same name updates it at the same address.
                (Gists work for files without music, but fail on big files.)</li>
              <li>Paste that address here.</li>
            </ol>
            <input aria-label="Show file address" placeholder="https://raw.githubusercontent.com/…/main/show.freeform-locked" value={field}
              onChange={(e) => { setField(e.target.value); if (!e.target.value.trim()) { setMadeKey(null); saveKey(null); } /* cleared = start over with a new key */ }} style={{ width: '100%', boxSizing: 'border-box', font: 'inherit', fontSize: 12 }} />
            {badUrl && <p role="alert" style={{ fontSize: 12, color: 'var(--danger)' }}>That isn't a web address starting with https://</p>}
            {!badUrl && fileUrl && !key && <p role="alert" style={{ fontSize: 12, color: 'var(--danger)' }}>
              {pasted ? "That link isn't locked. Download a locked file (step 1), upload it, and paste its address." : 'Download the locked file first (step 1), then upload that file and paste its address.'}</p>}
          </details>
        </>}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          {note && <span key={failed(note) ? 'alert' : 'status'} role={failed(note) ? 'alert' : 'status'} style={{ marginRight: 'auto', alignSelf: 'center', color: failed(note) ? 'var(--danger)' : undefined }}>{note}</span>}
          <button onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}
