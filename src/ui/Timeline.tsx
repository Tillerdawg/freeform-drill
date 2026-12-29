import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { printedMeasures } from '../engine/printedBars';
import { wakeClick } from './click';
import { peakBetween, timeAt } from '../engine/music';
import { chrome, SET_COLORS, setColorShade, useTheme } from './palette';
import { addSetHere, biggestStep, landOn, closeCallsMemo, locate, MAX_MOVEMENT, MAX_NAME, movementAt, movementOfSet, movementStarts, moveSetTo, newId, numberSetsInOrder, renameSet, MAX_SET_NAME, SET_COLOR_NAMES, setAt, setColor, setCounts, setMeasures, playPlan, setStarts, showLength, totalCounts, type SetColor, type Show } from '../engine/show';
import { Menu } from './Toolbar';
import { STEP_TEXT } from '../field/drawField';
import { countShown, fmtStep } from './format';
import { IconAdd, IconMetronome, IconNext, IconPause, IconPlay, IconPlayRange, IconPrev, IconQuarter, IconStart, IconStop, IconWarning, IconZoomIn, IconZoomOut } from './icons';
import { coarse } from '../perform/device';
import { big } from './layout';
import { NumberField } from './NumberField';
import { MAX_TEMPO, MIN_TEMPO, openingTempo, setTempo, tempoInto } from '../engine/tempo';

const TOUCH = coarse(); // the words: tap or click
// Short touch screens (an open iPhone Duo on its side, 585 px tall): one row of set buttons, a one-line move track and a
// snug controls row, so the field gets about 70 px more. Buttons stay 44 px; close sets' buttons overlap (zoom spreads them).
const SHORT = '(pointer: coarse) and (max-height: 650px)';
const HOLD_MS = 400; // finger or Pencil: hold a set button this long to pick it up; a swipe before then scrolls the timeline

interface Props {
  show: Show;
  /** The show as Review last checked it (held back during a drag): the close-call warnings come from this. None: not checked yet. */
  checked?: Show;
  setShow: (f: (s: Show) => Show) => void;
  t: number;
  setT: (t: number) => void;
  playing: boolean;
  setPlaying: (p: boolean) => void;
  bpm: number;
  setBpm: (n: number) => void;
  range: { from: string | null; to: string | null; loop: boolean };
  setRange: (r: { from: string | null; to: string | null; loop: boolean }) => void;
  span: [number, number];
  music?: React.ReactNode; // the Music menu, beside Tempo
  wave?: { peaks: Float32Array; taps: number[] }; // the recording's loudness (100 slices a second) and its tapped counts
  click: { on: boolean; set: (on: boolean) => void }; // the metronome click while playing at a tempo
  onCloseCall?: (i: number) => void; // a move's "too close" warning was clicked: show the closest pair
  onOverLimit?: (i: number) => void; // a move's red "max" step was clicked: show who takes steps over the limit
  onBigSteps?: (i: number) => void; // a move's yellow "max" step was clicked: show who takes big steps
  firstSetTip?: { onGuide: () => void; onDismiss: () => void };
}

/** One segment per move, width proportional to its counts; click or drag to scrub by whole counts. */

export function Timeline({ show, checked, setShow, t, setT, playing, setPlaying, bpm, setBpm, range, setRange, span, music, wave, click, onCloseCall, onOverLimit, onBigSteps, firstSetTip }: Props) {
  const total = showLength(show); // the timeline runs through any part not written yet (count-first)
  const written = totalCounts(show);
  const starts = setStarts(show);
  const theme = useTheme();
  const BIG = big(), ROW = BIG ? 46 : 26; // set-button rows: 44 px buttons on a touch screen or with Large buttons
  // A set's color (the writer's own grouping): a stripe on its button and its move, with the color's name in words too.
  const stripe = (i: number) => { const c = show.sets[i].color; return c ? setColorShade(c, theme) : null; };
  const colorWord = (i: number) => { const c = show.sets[i].color; return c ? ` (${SET_COLORS[c].name})` : ''; };
  // ...and its own shape before the name, so a colored set stands out without seeing color (Jason).
  const mark = (i: number) => { const c = show.sets[i].color; return c ? <span aria-hidden style={{ color: setColorShade(c, theme), marginRight: 3 }}>{SET_COLORS[c].mark}</span> : null; };
  // Pairs under a step apart, per move, from the settled show (so not on every step of a drag); only moves whose sets changed are checked again.
  const close = useMemo(() => (checked ? checked.sets.map((_, i) => (i ? closeCallsMemo(checked, i).length : 0)) : []), [checked]);
  const { to, count } = locate(show, t);
  const onSet = setAt(show, t);
  // A move's close-call warning: click it to go to the closest pair (it sits on the scrub strip, so it keeps the press to itself).
  const tooClose = (i: number) => (
    <span role="button" tabIndex={0} style={{ color: STEP_TEXT.red, textDecoration: 'underline', cursor: 'pointer' }}
      title="Performers who come within a step of each other: click to go to the closest pair (Move lists them all)"
      onPointerDown={(e) => e.stopPropagation()} onClick={() => onCloseCall?.(i)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onCloseCall?.(i); } }}>
      {close[i]} too close
    </span>
  );
  // A move's biggest step; over the show's limit (red), it's a button that goes to the set and picks who takes those steps.
  // Said three ways (color is never the only signal): the color, a caution sign or a stop sign, and "very big" in words.
  const sign = (Icon: () => React.ReactNode) => <span style={{ display: 'inline-block', verticalAlign: '-0.2em', fontSize: '0.85em', marginRight: 3 }}><Icon /></span>;
  // A big (yellow) one is a button too (Jason): it goes to the set and picks who takes steps bigger than a 6-to-5.
  const maxStep = (i: number, per5: number, tier: keyof typeof STEP_TEXT) => tier === 'ok' ? <span style={{ color: STEP_TEXT[tier] }}>Max {fmtStep(per5)}</span> : tier === 'yellow' ? (
    <span role="button" tabIndex={0} style={{ color: STEP_TEXT.yellow, textDecoration: 'underline', cursor: 'pointer' }}
      title="Big steps: click to go to the set and select who takes them"
      onPointerDown={(e) => e.stopPropagation()} onClick={() => onBigSteps?.(i)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onBigSteps?.(i); } }}>
      {sign(IconWarning)}Max {fmtStep(per5)}
    </span>
  ) : (
    <span role="button" tabIndex={0} style={{ color: STEP_TEXT.red, textDecoration: 'underline', cursor: 'pointer' }}
      title="Very big steps: click to go to the set and select who takes them"
      onPointerDown={(e) => e.stopPropagation()} onClick={() => onOverLimit?.(i)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOverLimit?.(i); } }}>
      {sign(IconStop)}Max {fmtStep(per5)}, very big
    </span>
  );
  const past = t > written; // in the part not written yet: performers hold on the last set

  const scrub = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!total) return;
    const r = e.currentTarget.getBoundingClientRect();
    setT(Math.round(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * total));
  };

  const mv = onSet >= 0 ? movementOfSet(show, onSet) : movementAt(show, t);
  const status = (mv ? `${mv.name}, ` : '') + (onSet >= 0 ? `Set ${show.sets[onSet].name}`
    : past ? `After set ${show.sets.at(-1)!.name}, not written yet`
    : `Set ${show.sets[to - 1].name} to ${show.sets[to].name}, count ${countShown(count)} of ${show.sets[to].counts}`);

  const strip = useRef<HTMLDivElement>(null);
  // Which edges of the control row have controls scrolled past them (for the fade).
  const ctlRow = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState('');
  const checkMore = () => {
    const e = ctlRow.current;
    if (!e) return;
    const left = e.scrollLeft > 1, right = e.scrollLeft + e.clientWidth < e.scrollWidth - 1;
    setMore(left && right ? 'both' : left ? 'left' : right ? 'right' : '');
  };
  useEffect(() => { const e = ctlRow.current; if (!e) return; const ro = new ResizeObserver(checkMore); ro.observe(e); return () => ro.disconnect(); }, []);
  useEffect(checkMore, [show.sets.length]); // the play-range controls come and go with the second set
  const [short, setShort] = useState(() => matchMedia(SHORT).matches);
  useEffect(() => { const m = matchMedia(SHORT), f = () => setShort(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, []);
  // Set buttons in two fixed rows (the panel never changes height): each starts at its set's line and takes the top
  // row unless it would overlap the button before it there. Widths are measured after drawing (names and bold vary).
  // `pad` keeps room past the timeline's last count, so a button near the end still starts at its line (time order).
  const [rows, setRows] = useState<number[]>([]);
  const [pad, setPad] = useState(0);
  // Zoom: pixels per count, or null to fit the window. A long piece starts zoomed in enough to read, and scrolls.
  const [viewW, setViewW] = useState(0);
  const [ppc, setPpc] = useState<number | null | 'auto'>('auto');
  const outer = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = outer.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setViewW(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const fitPpc = total ? viewW / total : 1;
  const perCount = ppc === 'auto' ? (fitPpc < 4 ? 6 : null) : ppc; // under 4 px a count, start at 6 (sets and ticks readable)
  const fullW = perCount && total ? Math.max(viewW, Math.round(total * perCount)) : viewW;
  const zoom = (k: number) => setPpc(() => { const next = (perCount ?? fitPpc) * k; return next <= fitPpc * 1.01 ? null : Math.min(60, next); });
  // Scroll sideways with the mouse wheel too (trackpads already swipe sideways), and pan with a right-drag, as on the field.
  useEffect(() => {
    const el = outer.current;
    if (!el) return;
    const wheel = (e: WheelEvent) => {
      if (el.scrollWidth <= el.clientWidth || Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return;
      e.preventDefault(); el.scrollLeft += e.deltaY;
    };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => el.removeEventListener('wheel', wheel);
  }, []);
  const panFrom = useRef<{ x: number; left: number } | null>(null);
  // Keep the playhead in view when it moves (playing, or a set picked elsewhere); scrolling by hand doesn't move it.
  useEffect(() => {
    const el = outer.current;
    if (!el || !total || el.scrollWidth <= el.clientWidth) return;
    const x = (t / total) * (fullW - pad);
    if (x < el.scrollLeft + 24 || x > el.scrollLeft + el.clientWidth - 48) el.scrollLeft = x - el.clientWidth * 0.3;
  }, [t, fullW, pad, total]);
  useLayoutEffect(() => {
    const el = strip.current;
    if (!el || !total || !fullW) return;
    const ws = [...el.querySelectorAll('button')].map((b) => b.offsetWidth);
    let p = 0; // the smallest room at the end that fits every button starting at its line
    for (let k = 0; k < 3; k++) p = Math.max(0, ...ws.map((w, i) => (starts[i] / total) * (fullW - p) + w - (fullW - p)));
    p = Math.ceil(p);
    const W = fullW - p, ends = [-Infinity, -Infinity];
    const next = ws.map((w, i) => {
      const x = (starts[i] / total) * W;
      const r = short ? 0 : x >= ends[0] + 2 ? 0 : x >= ends[1] + 2 ? 1 : ends[0] <= ends[1] ? 0 : 1; // three packed together: the emptier row
      ends[r] = x + w;
      return r;
    });
    if (next.join() !== rows.join()) setRows(next);
    if (p !== pad) setPad(p);
  });
  // left: the 2px line centered on the count.
  const box = (from: number, counts: number): React.CSSProperties => ({ position: 'absolute', top: 0, bottom: 0, left: `calc(${(from / total) * 100}% - 1px)`, width: `${(counts / total) * 100}%`,
    boxSizing: 'border-box', borderLeft: '2px solid var(--gold)', overflow: 'hidden', fontSize: 12, whiteSpace: 'nowrap' });
  const setDrag = useRef<{ i: number; x0: number; from: number; perCount: number; moved: boolean; touch?: { left: number; armed: boolean; scrolled: boolean; timer: number } } | null>(null);
  const [held, setHeld] = useState<number | null>(null); // the set button a finger has picked up
  const dropSet = () => { const d = setDrag.current; if (d?.touch) clearTimeout(d.touch.timer); setDrag.current = null; setHeld(null); return d; };
  const fixedRow: React.CSSProperties = { display: 'flex', gap: 12, alignItems: 'center', height: BIG ? (short ? 44 : 48) : 30, whiteSpace: 'nowrap', overflow: 'hidden' };
  const addNext = () => { const r = addSetHere(show, t, null); setShow(() => r.show); setT(r.t); };
  return (
    <div style={{ padding: `${short ? 4 : 8}px 12px 12px` }}>
      {/* Every row has a fixed height: a panel that grows or shrinks would resize (and flash) the field. */}
      <div style={{ ...fixedRow, marginBottom: 4 }}>
        {/* The controls scroll sideways in a narrow window, with the edge faded where more are hidden; the status stays put. */}
        <div ref={ctlRow} className="fade-x" data-more={more} onScroll={checkMore} style={{ ...fixedRow, flex: '1 1 auto', minWidth: 0, overflowX: 'auto', scrollbarWidth: 'none' }}>
        <span style={{ display: 'flex', gap: 4, flex: 'none' }}>{/* Start, back, Play, and forward: one group, close together */}
        <button aria-label="Back to start" title="Back to the start (Home, with the timeline focused)" onClick={() => setT(0)}><IconStart /></button>
        <button aria-label="Previous count" title="Back one count (←, with no one selected)" onClick={() => setT(Math.max(0, Math.ceil(t) - 1))}><IconPrev /></button>
        <button className="primary" aria-label={playing ? 'Pause' : 'Play'} onClick={() => { if (click.on) wakeClick(); setPlaying(!playing); }} disabled={!total || (!playing && !playPlan(t, span, total, range.loop))} style={{ flex: 'none' }} // 44 px min-width would let the row squeeze it
          title={!playing && t >= total ? 'End of the show: pick a set to play from there' : `${playing ? 'Pause' : 'Play'} (Space)`}>{playing ? <IconPause /> : <IconPlay />}
          {/* Both words in one grid cell, one hidden, so the button keeps Pause's width and the row doesn't shift. */}
          <span aria-hidden style={{ display: 'inline-grid' }}><span style={{ gridArea: '1 / 1', visibility: playing ? 'hidden' : undefined }}>Play</span><span style={{ gridArea: '1 / 1', visibility: playing ? undefined : 'hidden' }}>Pause</span></span></button>
        <button aria-label="Next count" title="Forward one count (→, with no one selected)" onClick={() => setT(Math.min(total, Math.floor(t) + 1))}><IconNext /></button>
        </span>
        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }} title="The opening tempo in beats per minute (♩ = 120), kept with the show (phones start there too). A set can start a new one: Tempo from here, in the sidebar.">
          <span aria-hidden style={{ fontSize: 15 }}><IconQuarter /></span><span aria-hidden>=</span>
          <NumberField aria-label="Opening tempo, in beats per minute" min={MIN_TEMPO} max={MAX_TEMPO} integer value={bpm} onValue={setBpm} style={{ width: 56 }} />
        </label>
        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }} title="A click on every count while playing at the tempo, higher where a set lands (with the recording, the music is the click)">
          <input type="checkbox" checked={click.on} onChange={(e) => click.set(e.target.checked)} /> <span aria-hidden style={{ fontSize: 13 }}><IconMetronome /></span><span className="tb-long-md">Metronome</span>
        </label>
        {show.sets.length > 1 && (() => {
          // The range and Loop in one menu, before Music and Movements (set up once): in a narrow window (an iPad) they were
          // the part of this row that scrolled out of sight. Its label says what will play.
          const name = (id: string | null, fallback: string) => show.sets.find((x) => x.id === id)?.name ?? fallback;
          const ranged = !!(range.from || range.to);
          const label = `${ranged ? `Play ${name(range.from, show.sets[0].name)}–${name(range.to, show.sets.at(-1)!.name)}` : 'Play all'}${range.loop ? ', loop' : ''}`;
          return (
            <Menu label={<><IconPlayRange />{label}</>} name={label} title="Play a range of sets, and loop it" pressed={ranged || range.loop}>
              {() => <>
                <label>
                  Play set{' '}
                  <select aria-label="Play from set" value={range.from ?? ''} onChange={(e) => setRange({ ...range, from: e.target.value || null })}>
                    <option value="">{show.sets[0].name} (start)</option>
                    {show.sets.slice(1).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </label>
                <label>
                  to{' '}
                  <select aria-label="Play to set" value={range.to ?? ''} onChange={(e) => setRange({ ...range, to: e.target.value || null })}>
                    <option value="">{show.sets.at(-1)!.name} (end)</option>
                    {show.sets.slice(0, -1).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </label>
                <label><input type="checkbox" checked={range.loop} onChange={(e) => setRange({ ...range, loop: e.target.checked })} /> Loop</label>
                <button disabled={!ranged && !range.loop} onClick={() => setRange({ from: null, to: null, loop: false })}>Whole show</button>
              </>}
            </Menu>
          );
        })()}
        {music}
        </div>
        {/* Just the count: which set you're on shows on the timeline itself. The full position is in the tooltip. */}
        <span title={`${status}. Count ${Math.floor(t)} of ${total}`} style={{ flex: 'none', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }} aria-label={`Count ${Math.floor(t)} of ${total}`}>Count {Math.floor(t)} / {total}</span>
        <button onClick={addNext} title="Add a set after this one (or at this count, between sets or past the last one)" style={{ flex: 'none' }} aria-label="+ Set"><IconAdd />Set</button>
      </div>
      {/* Set buttons sit above the line where each set lands. */}
      {/* Click a set to go to it; drag it (not set 1) to land it on a different count. Its neighbors stay put. */}
      <div style={{ display: 'flex', gap: 6 }}>
      <div ref={outer} style={{ overflowX: 'scroll', overflowY: 'hidden', flex: 1, minWidth: 0 }} // always a scroll bar, so the height never changes
        onContextMenu={(e) => e.preventDefault()}
        onPointerDown={(e) => { if (e.button === 2) { e.currentTarget.setPointerCapture(e.pointerId); panFrom.current = { x: e.clientX, left: e.currentTarget.scrollLeft }; } }}
        onPointerMove={(e) => { if (panFrom.current) e.currentTarget.scrollLeft = panFrom.current.left - (e.clientX - panFrom.current.x); }}
        onPointerUp={() => { panFrom.current = null; }}>
      <div style={{ width: fullW || undefined }}>
      <div ref={strip} style={{ position: 'relative', height: (short ? 1 : 2) * ROW, marginRight: pad }}>
        {/* Each set's line runs up to its button. Behind the buttons. */}
        {total > 0 && show.sets.map((s, i) => (
          <div key={s.id} style={{ position: 'absolute', left: `calc(${(starts[i] / total) * 100}% - 1px)`, top: (rows[i] ?? 0) * ROW + ROW - 2, bottom: 0, width: 2, background: 'var(--gold)', pointerEvents: 'none' }} />
        ))}
        {show.sets.map((s, i) => (
          <button key={s.id} aria-label={`Go to set ${s.name}${colorWord(i)}`} title={i ? `Set ${s.name}${colorWord(i)}. ${TOUCH ? 'Tap to go here; touch and hold, then drag, to change which count this set lands on' : 'Click to go here; drag to change which count this set lands on'}` : s.color ? `Set ${s.name}${colorWord(i)}` : undefined}
            aria-current={i === onSet ? 'step' : undefined}
            // Keyboard and assistive technology click without a pointer gesture. Pointer-up below distinguishes taps from drags.
            onClick={(e) => { if (e.detail === 0) setT(starts[i]); }}
            onPointerDown={(e) => {
              if (e.button !== 0) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              // Fix the scale at the start: dragging the last set changes the show's length.
              const d: NonNullable<typeof setDrag.current> = { i, x0: e.clientX, from: starts[i], perCount: (strip.current?.clientWidth ?? 1) / Math.max(1, total), moved: false };
              // A finger or an Apple Pencil picks a set up only after a hold, so a tap can't nudge it and a swipe scrolls.
              // (A Pencil tip drifts a few pixels on a tap, which was enough to move a set a count.)
              if (e.pointerType === 'touch' || e.pointerType === 'pen')
                d.touch = { left: outer.current?.scrollLeft ?? 0, armed: false, scrolled: false,
                  timer: window.setTimeout(() => { if (i && !d.touch!.scrolled) { d.touch!.armed = true; setHeld(i); } }, HOLD_MS) };
              setDrag.current = d;
            }}
            onPointerMove={(e) => {
              const d = setDrag.current;
              if (d?.touch && !d.touch.armed) {
                if (!d.touch.scrolled && Math.abs(e.clientX - d.x0) < 8) return;
                d.touch.scrolled = true;
                clearTimeout(d.touch.timer);
                if (outer.current) outer.current.scrollLeft = d.touch.left - (e.clientX - d.x0);
                return;
              }
              if (!d || d.i === 0) return;
              if (!d.moved && Math.abs(e.clientX - d.x0) < 4) return;
              d.moved = true;
              const next = moveSetTo(show, d.i, d.from + (e.clientX - d.x0) / d.perCount);
              setShow(() => next);
              setT(setStarts(next)[d.i]); // the playhead stays on the set, wherever it was allowed to land
            }}
            onPointerUp={() => {
              const d = dropSet();
              if (d && !d.moved && !d.touch?.scrolled) setT(starts[i]);
            }}
            onPointerCancel={dropSet}
            // The button starts at its set's line (its left edge on the line).
            style={{ position: 'absolute', zIndex: i === onSet ? 2 : 1, top: (rows[i] ?? 0) * ROW, height: ROW - 2, minHeight: 0, left: total ? `calc(${(starts[i] / total) * 100}% - 1px)` : 0,
              fontWeight: i === onSet ? 700 : 400, // inside the edge: the scroll strip clips anything outside it; a set color is a stripe along the bottom
              boxShadow: [stripe(i) && `inset 0 -4px 0 ${stripe(i)}`, i === onSet && 'inset 0 0 0 2px var(--gold)'].filter(Boolean).join(', ') || undefined,
              ...(held === i ? { background: 'var(--gold-fill)', color: 'var(--on-gold)', transform: 'scale(1.1)', zIndex: 2 } : {}), padding: '0 6px', minWidth: BIG ? 44 : 24, lineHeight: '18px',
              cursor: i ? 'ew-resize' : 'pointer', touchAction: 'none' }}>
            {mark(i)}{s.name}
          </button>
        ))}
      </div>
      {total === 0 ? firstSetTip ? (
        <div style={{ ...fixedRow, height: short ? 44 : 56, overflowX: 'auto' }}>
          <button className="primary" onClick={addNext}>Add your next set</button>
          <button className="link" onClick={firstSetTip.onGuide}>Getting started</button>
          <button className="link" aria-label="Dismiss first set tip" onClick={firstSetTip.onDismiss}>Dismiss</button>
        </div>
      ) : (
        <div style={{ opacity: 0.7, fontSize: 14, height: short ? 44 : 56, display: 'flex', alignItems: 'center' }}>Only one set so far. Add a set to create a move, or set the show's length in Movements.</div>
      ) : (
        <>
        {/* For the keyboard and screen readers: the strip below has buttons inside it (a slider can't), so the count is this. */}
        <input type="range" className="sr-only" aria-label="Count in the show" min={0} max={total} step={1} value={Math.round(t)} onChange={(e) => setT(Number(e.target.value))} />
        <div
          onPointerDown={(e) => { if (e.button !== 0) return; e.currentTarget.setPointerCapture(e.pointerId); scrub(e); }}
          onPointerMove={(e) => e.buttons === 1 && scrub(e)}
          style={{ position: 'relative', height: short ? 40 : 56, cursor: 'pointer', userSelect: 'none', marginRight: pad }}
        >
          {/* Each move's box is placed at its counts exactly, like the set buttons above, so its yellow line (the set it starts
              from) sits under that set's button. Padding goes inside: a box narrower than its padding (a 1-count move) would
              otherwise grow and push every later box off its count. */}
          {show.sets.slice(1).map((s, k) => {
            const i = k + 1;
            const big = biggestStep(show, i);
            const fresh = i > 1 && show.sets[i - 1].tempoFrom; // a tempo that starts at the set this move leaves
            return (
              <div key={s.id} style={{ ...box(starts[i - 1], s.counts), background: i === to && onSet < 0 && !past ? 'var(--surface-2)' : 'var(--surface)',
                boxShadow: [stripe(i) && `inset 0 3px 0 ${stripe(i)}`, i === to && onSet < 0 && !past && 'inset 0 -3px 0 var(--gold)'].filter(Boolean).join(', ') || undefined }}>
                <div style={{ padding: '2px 6px' }}>
                  {/* Which set the move goes to (the box starts at the set it leaves, so it says), counts, measures, and a tempo
                      change where this move starts one (Tempo from here, on the set it leaves); then the biggest step, on every move, with ⚠ only when it's
                      too big. */}
                  <div title={`Set ${show.sets[i - 1].name} to set ${s.name}${colorWord(i)}${fresh ? `. New tempo: ${fresh} bpm` : ''}`}>{mark(i)}<strong>{show.sets[i - 1].name} → {s.name} · {s.counts} counts</strong>{s.measures ? ` · m. ${s.measures}` : ''}{fresh ? ` · ${fresh} bpm` : ''}{s.ftl?.some((g) => g.order.length > 1) ? ' · FTL' : s.ftl?.length ? ' · custom path' : ''}
                    {big && short && <>, {maxStep(i, big.per5, big.tier)}</>}
                    {!!close[i] && short && <>, {tooClose(i)}</>}</div>
                  {big && !short && <div>{maxStep(i, big.per5, big.tier)}{!!close[i] && <>, {tooClose(i)}</>}</div>}
                </div>
              </div>
            );
          })}
          {written < total && (
            <div title="Not written yet: click a count, then Add, Set" style={{ ...box(written, total - written), color: 'var(--text)',
              background: 'repeating-linear-gradient(135deg, var(--bg-deep) 0 6px, var(--bg) 6px 12px)', boxShadow: past ? 'inset 0 -3px 0 var(--gold)' : undefined }}>
              <div style={{ padding: '2px 6px' }}>Not written yet: counts {written + 1}–{total}</div>
            </div>
          )}
          {wave && <Wave wave={wave} total={total} />}
          {/* Where each movement starts: a dashed line (after the first) and its name, below the moves' own text. After the
              waveform, so the recording never covers the names (Shubreet Kaur, 2026-11-21). */}
          {movementStarts(show).map((c, k) => {
            const m = show.movements![k], end = (k + 1 < show.movements!.length ? movementStarts(show)[k + 1] : total);
            return (
              <div key={m.id} title={m.name} style={{ position: 'absolute', top: 0, bottom: 0, left: `${(c / total) * 100}%`, width: `${((end - c) / total) * 100}%`, borderLeft: k ? '2px dashed var(--blue)' : undefined, pointerEvents: 'none' }}>
                <span style={{ position: 'absolute', top: short ? 22 : 35, left: 4, maxWidth: 'calc(100% - 8px)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 11, fontWeight: 700, color: 'var(--blue)', background: 'var(--bg-deep)', padding: '0 3px' }}>{m.name}</span>
              </div>
            );
          })}
          {/* One tick per count; taller every 4 counts within a move. Clicking snaps to the nearest count. */}
          {Array.from({ length: total - 1 }, (_, k) => k + 1).filter((c) => !starts.includes(c)).map((c) => {
            const intoMove = c > written ? c - written : c - starts[locate(show, c).to - 1];
            const here = Math.abs(t - c) < 1e-9;
            return (
              <div key={c} style={{
                position: 'absolute', bottom: 0, left: `${(c / total) * 100}%`, width: here ? 2 : 1, marginLeft: here ? -1 : 0,
                height: here ? 16 : intoMove % 4 === 0 ? 10 : 6, background: here ? 'var(--text)' : 'color-mix(in srgb, var(--text) 50%, transparent)', pointerEvents: 'none',
                boxShadow: wave ? '0 0 0 1px var(--bg-deep)' : undefined, // a dark edge keeps ticks readable over the waveform
              }} />
            );
          })}
          {/* Dim what's outside the play range. */}
          {span[0] > 0 && <div style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: `${(span[0] / total) * 100}%`, background: 'var(--dim)', pointerEvents: 'none' }} />}
          {span[1] < total && <div style={{ position: 'absolute', top: 0, bottom: 0, right: 0, width: `${((total - span[1]) / total) * 100}%`, background: 'var(--dim)', pointerEvents: 'none' }} />}
          <div style={{ position: 'absolute', top: -4, bottom: -4, width: 2, background: 'var(--text)', left: `${(t / total) * 100}%`, pointerEvents: 'none' }} />
        </div>
        </>
      )}
      </div>
      </div>
        {total > 0 && <div style={short ? { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, flex: 'none', alignContent: 'center' } // two across: as tall as the slim track
          : { display: 'flex', flexDirection: 'column', flex: 'none', gap: 2, justifyContent: 'center' }} role="group" aria-label="Timeline zoom">
          <button aria-label="Zoom the timeline out" title="Zoom the timeline out" disabled={!perCount} onClick={() => zoom(1 / 1.5)}><IconZoomOut /></button>
          <button aria-label="Zoom the timeline in" title="Zoom the timeline in (then scroll, or right-drag, to move along)" disabled={(perCount ?? fitPpc) >= 60} onClick={() => zoom(1.5)}><IconZoomIn /></button>
          <button aria-label="Fit the whole show" title="Fit the whole show in the timeline" disabled={!perCount || fullW <= viewW} onClick={() => setPpc(null)} style={short ? { gridColumn: '1 / -1' } : undefined}>Fit</button>
        </div>}
      </div>
    </div>
  );
}

/** The current set's name, counts, and measures (on the toolbar's first row). Mid-move, "current" is the set being moved into. */
export function SetControls({ show, setShow, t, setT }: { show: Show; setShow: (f: (s: Show) => Show) => void; t: number; setT: (t: number) => void }) {
  const onSet = setAt(show, t);
  const { to, count } = locate(show, t), cur = onSet >= 0 ? onSet : to;
  const mid = onSet < 0 && t < totalCounts(show); // between two sets: what's on the field is a preview, and edits go to a set
  const shown = countShown(count);
  const [shiftLater, setShiftLater] = useState(true); // not remembered: moving the later sets along is what changing Counts does too
  const starts = setStarts(show);
  return (
    // A label column and a value column (the move-form class in app/index.html), two pairs a row on an upright iPad.
    <div className="move-form">
      {mid ? <button className="full" onClick={() => setT(setStarts(show)[cur])} title={`The field shows count ${shown} of the move into set ${show.sets[cur].name}. Performers are moved and added on a set: click to go to set ${show.sets[cur].name}.`}
        aria-label={`Previewing count ${shown} of ${show.sets[cur].counts}. Go to set ${show.sets[cur].name}`}>
        Ct {shown} of {show.sets[cur].counts}<span className="tb-long-sm">, go to</span> Set {show.sets[cur].name}</button>
        : <div className="full"><SetNameMenu show={show} setShow={setShow} i={cur} /></div>}
      {cur > 0 && <strong className="full move-head">Move {show.sets[cur - 1].name} → {show.sets[cur].name}</strong>}
      <label className="row" title={cur > 0 ? `Counts in the move into set ${show.sets[cur].name}, from set ${show.sets[cur - 1].name}` : undefined}><span>Counts</span>
        <NumberField min={1} integer whenDone aria-label="Counts" disabled={cur === 0} title={cur === 0 ? 'The opening set has no move into it' : undefined}
          value={cur === 0 ? '' : show.sets[cur].counts}
          onValue={(n) => setShow((s) => setCounts(s, cur, n))} />
      </label>
      {cur > 0 && <>
        <label className="row" title={`The count set ${show.sets[cur].name} lands on, counting from the opening set (count 0), as in the Sets list`}><span>Lands on count</span>
          <NumberField min={starts[cur - 1] + 1} max={!shiftLater && cur + 1 < show.sets.length ? starts[cur + 1] - 1 : undefined} integer whenDone aria-label="Lands on count"
            value={starts[cur]} onValue={(n) => setShow((s) => landOn(s, cur, n, shiftLater))} />
        </label>
        <label className="full" title="On: the later sets move by the same number of counts. Off: they stay where they land, and the next move takes the difference.">
          <input type="checkbox" checked={shiftLater} onChange={(e) => setShiftLater(e.target.checked)} /> Later sets move too
        </label>
      </>}
      <label className="row"><span>Measures</span>
        <input aria-label="Measures" placeholder={cur > 0 ? 'e.g. 9–12' : 'e.g. 1–4'} value={show.sets[cur].measures ?? ''}
          onChange={(e) => setShow((s) => setMeasures(s, cur, e.target.value))} />
      </label>
      {printedMeasures(show.printedBars, show.sets[cur].measures) && <span className="full" style={{ fontSize: 12 }}>In the printed music: {printedMeasures(show.printedBars, show.sets[cur].measures).replace(/^printed /, '')}</span>}
      <SetTempo show={show} setShow={setShow} i={cur} />
    </div>
  );
}

/**
 * Tempo from here: a new tempo starting at this set, holding until a later set changes it, like a tempo marking at a
 * rehearsal letter (Dale Hallerberg asked, 2026-11-28; "from", Jason, 2026-12-29). Counts and Measures above it are for the
 * move into the set, so the label and the note say where this one starts. Blank shows the tempo carried on from before,
 * faintly; the × takes a change away. Set 1's is the opening tempo (♩ =), beside Play.
 */
function SetTempo({ show, setShow, i }: { show: Show; setShow: (f: (s: Show) => Show) => void; i: number }) {
  const own = show.sets[i].tempoFrom, before = tempoInto(show, i), name = show.sets[i].name, next = show.sets[i + 1];
  if (i === 0) return <div className="full">Opening tempo · {before} bpm <small style={{ color: 'var(--hint)' }}>Edit beside Play</small></div>;
  return (
    <div className="row">
      <label htmlFor={`tempo-${i}`} title={`A new tempo starting at set ${name}, until a later set changes it.`}>Tempo from here</label>
      {/* The × sits beside the box, not over the number. */}
      <span className="with-x">
        <NumberField id={`tempo-${i}`} min={MIN_TEMPO} max={MAX_TEMPO} integer whenDone aria-label={`Tempo from set ${name}`} placeholder={String(before)}
          value={own ?? ''} onValue={(n) => setShow((s) => setTempo(s, i, n))} />
        {own !== undefined && <button className="icon" aria-label={`No tempo change at set ${name}`} title={`Take away the tempo change: from set ${name} on, back to ${before} bpm`}
          onClick={() => setShow((s) => setTempo(s, i, undefined))}>×</button>}
      </span>
      <small className="note">{own === undefined ? `Inherited · ${before} bpm` : next ? `Starts with ${name} → ${next.name}` : 'Starts with the next set you add'}</small>
      {show.music && show.music.taps.length >= 2 && <small className="note">Playback follows the recording when music is on.</small>}
    </div>
  );
}

/**
 * Set N ▾ on the toolbar: type the set's own name, or number every set in order (Eli Williams asked, 2026-11-17).
 * Naming a set by hand stops the automatic renumbering; Renumber sets turns it back on.
 */
function SetNameMenu({ show, setShow, i }: { show: Show; setShow: (f: (s: Show) => Show) => void; i: number }) {
  const name = show.sets[i].name;
  const tidy = show.sets.every((s, j) => s.name === String(j + 1));
  return (
    <Menu label={<strong>Set {name}</strong>} name={`Set ${name}: rename, color, or renumber`} title="Rename this set, give it a color, or renumber every set 1, 2, 3">
      {(close) => <SetNamePanel show={show} setShow={setShow} i={i} tidy={tidy} close={close} />}
    </Menu>
  );
}

function SetNamePanel({ show, setShow, i, tidy, close }: { show: Show; setShow: (f: (s: Show) => Show) => void; i: number; tidy: boolean; close: () => void }) {
  const [draft, setDraft] = useState(show.sets[i].name), [error, setError] = useState('');
  const box = useRef<HTMLInputElement>(null);
  useEffect(() => { const id = setTimeout(() => { box.current?.focus(); box.current?.select(); }); return () => clearTimeout(id); }, []); // after Menu focuses its first button
  const rename = () => {
    const r = renameSet(show, i, draft);
    if ('error' in r) { setError(r.error); return; }
    setShow(() => r.show); close();
  };
  const manual = show.setNaming === 'manual';
  return <>
    <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
      <label>Name <input ref={box} aria-label="Set name" value={draft} maxLength={MAX_SET_NAME} style={{ width: 64 }} aria-invalid={!!error || undefined}
        aria-describedby={error ? 'set-name-error' : undefined}
        onChange={(e) => { setDraft(e.target.value); setError(''); }} onKeyDown={(e) => { if (e.key === 'Enter') rename(); }} /></label>
      <button onClick={rename}>Rename</button>
    </div>
    {error && <p id="set-name-error" role="alert" style={{ margin: '6px 0 0', fontSize: 12, whiteSpace: 'normal', fontWeight: 600 }}>{error}</p>}
    <p style={{ margin: '6px 0 0', opacity: 0.75, fontSize: 12, whiteSpace: 'normal', maxWidth: 280 }}>{manual
      ? 'You name the sets now: adding or deleting a set leaves the other names alone.'
      : 'Once you name a set yourself, adding or deleting a set leaves the other names alone.'}</p>
    <SetColorPicker show={show} setShow={setShow} i={i} />
    <hr style={{ width: '100%', border: 0, borderTop: '1px solid var(--line)', margin: '8px 0 2px' }} />
    <button disabled={tidy && !manual} onClick={() => { setShow((s) => numberSetsInOrder(s)); close(); }}
      title={tidy && !manual ? 'The sets are already numbered 1, 2, 3' : 'Number every set in order, sub-sets included (1, 1A, 2 become 1, 2, 3). Undo reverses it.'}>Renumber sets</button>
    <p style={{ margin: '6px 0 0', opacity: 0.75, fontSize: 12, whiteSpace: 'normal', maxWidth: 280 }}>Numbers every set in order (1, 1A, 2 become 1, 2, 3) and lets FreeFORM number new sets again.</p>
  </>;
}

/** A set's color: none or one of the named few, each a swatch with its name (color is never the only signal). */
function SetColorPicker({ show, setShow, i }: { show: Show; setShow: (f: (s: Show) => Show) => void; i: number }) {
  const theme = useTheme(), cur = show.sets[i].color ?? null;
  const pick = (c: SetColor | null) => setShow((s) => setColor(s, i, c));
  const chip: React.CSSProperties = { display: 'inline-flex', alignItems: 'center', gap: 4, padding: '2px 6px', fontSize: 12 };
  return <>
    <div role="radiogroup" aria-label={`Set ${show.sets[i].name} color`} style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 8, maxWidth: 280 }}>
      <button role="radio" aria-checked={!cur} onClick={() => pick(null)} style={chip}>No color</button>
      {SET_COLOR_NAMES.map((c) => (
        <button key={c} role="radio" aria-checked={cur === c} onClick={() => pick(c)} style={chip}>
          <span aria-hidden style={{ color: setColorShade(c, theme) }}>{SET_COLORS[c].mark}</span>{SET_COLORS[c].name}
        </button>
      ))}
    </div>
    <p style={{ margin: '6px 0 0', opacity: 0.75, fontSize: 12, whiteSpace: 'normal', maxWidth: 280 }}>Group sets your own way (a tune, a phrase, what's finished). The timeline shows the color's shape before the set's name, and a stripe in its color.</p>
  </>;
}

/** The show's music in named stretches, typed up front (count-first). The timeline runs to their total. In the inspector's Show tab. */
export function Movements({ show, setShow, ask }: { show: Show; setShow: (f: (s: Show) => Show) => void; ask?: number }) {
  const list = show.movements ?? [];
  const edit = (f: (m: NonNullable<Show['movements']>) => NonNullable<Show['movements']>) =>
    setShow((s) => { const m = f(s.movements ?? []); if (m.length) return { ...s, movements: m }; const { movements: _, ...rest } = s; return rest; });
  const total = list.reduce((n, m) => n + m.counts, 0), written = totalCounts(show);
  const [open, setOpen] = useState(false), box = useRef<HTMLDetailsElement>(null);
  useEffect(() => { if (ask) { setOpen(true); requestAnimationFrame(() => box.current?.scrollIntoView({ block: 'nearest' })); } }, [ask]); // the Set tab's "In Opener" line
  return (
    <details ref={box} open={open} onToggle={(e) => setOpen(e.currentTarget.open)} style={{ borderTop: '1px solid var(--line)', padding: '10px 0' }}>
      <summary><strong>Movements</strong> <span style={{ fontSize: 12, opacity: 0.7 }}>{list.length ? `(${list.length}, ${total} counts)` : '(none yet)'}</span></summary>
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 6, marginTop: 6 }}>
        <p style={{ margin: 0, fontSize: 12, opacity: 0.75 }}>The show's music, one tune at a time. Type each tune's total counts. The timeline runs to the total, so you can add sets at any count, in any order (Add, then Set, at count).</p>
        {list.map((m, i) => (
          <div key={m.id} style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <input aria-label={`Movement ${i + 1} name`} value={m.name} maxLength={100} style={{ flex: 1, minWidth: 0 }}
              onChange={(e) => edit((l) => l.map((x) => (x.id === m.id ? { ...x, name: e.target.value } : x)))} />
            <NumberField aria-label={`Movement ${i + 1} counts`} min={1} max={MAX_MOVEMENT} integer value={m.counts} style={{ width: 64 }}
              onValue={(n) => edit((l) => l.map((x) => (x.id === m.id ? { ...x, counts: n } : x)))} /> cts
            <button aria-label={`Remove movement ${m.name}`} onClick={() => edit((l) => l.filter((x) => x.id !== m.id))}>×</button>
          </div>
        ))}
        <div><button onClick={() => edit((l) => [...l, { id: newId('mv'), name: l.length ? `Movement ${l.length + 1}` : (show.title || 'Movement 1').slice(0, MAX_NAME), counts: l.length ? 64 : Math.max(written, 64) }])}>+ Add movement</button></div>
        {list.length > 0 && <p style={{ margin: 0, fontSize: 12 }}>Total {total} counts, {written} written{written > total ? ` (the sets run ${written - total} past the total)` : ''}</p>}
      </div>
    </details>
  );
}

/**
 * The recording's waveform along the bottom of the timeline, under the count ticks. Each pixel covers its counts'
 * stretch of the recording (through the tapped counts), so loud and quiet passages line up with the counts.
 */
function Wave({ wave, total }: { wave: NonNullable<Props['wave']>; total: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [w, setW] = useState(0);
  const theme = useTheme();
  useEffect(() => {
    const c = ref.current!;
    const ro = new ResizeObserver(() => setW(c.clientWidth));
    ro.observe(c);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    const c = ref.current!, dpr = window.devicePixelRatio || 1, H = 22;
    c.width = Math.min(16384, Math.round(w * dpr)); c.height = H * dpr; // canvases have a size limit; a zoomed-in timeline is stretched
    const ctx = c.getContext('2d')!;
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.fillStyle = chrome('green-line');
    const mid = c.height / 2;
    for (let x = 0; x < c.width; x++) {
      const c0 = (x / c.width) * total, c1 = ((x + 1) / c.width) * total;
      const v = peakBetween(wave.peaks, 100, timeAt(wave.taps, c0), timeAt(wave.taps, c1));
      const h = Math.max(dpr * 0.5, v * mid);
      ctx.fillRect(x, mid - h, 1, h * 2);
    }
  }, [w, wave, total, theme]);
  return <canvas ref={ref} aria-hidden style={{ position: 'absolute', left: 0, right: 0, bottom: 0, width: '100%', height: 22, pointerEvents: 'none', opacity: 0.75 }} />; // 3.8:1 or more on every timeline background
}
