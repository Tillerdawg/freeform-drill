import { createPortal } from 'react-dom';
import { askConfirm } from './ConfirmDialog';
import { IconAddPerformer, IconArc, IconArrow, IconBezier, IconBlock, IconCircle, IconCurve, IconDraw, IconLabels, IconLetters, IconLine, IconMirror, IconMove, IconPath, IconPolygon,
  IconRedo, IconRotate, IconSelect, IconShape, IconSidebar, IconSidebarLeft, IconSnap, IconSpiral, IconStar, IconText, IconTimeline, IconTimelineTop, IconTrash, IconUndo } from './icons';
import { useDeferredValue, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { shapingLine } from './selectionLine';
import { addBezierSegment, addCurvePoint, cleanText, coilGap, placeInner, type AssignBy, type Shape, type ShapeKind } from '../engine/shapes';
import { distance } from '../engine/coords';
import {
  addProp, addSetHere, newPropSpot, MAX_PROPS, removeProp, removeSet, setMarks, setStarts, chainOrder, clearFtl, closeCallsMemo, setFtlSmooth, newId, letterProblem, MAX_LETTER, counterMarch, flip, groupTurn, setFtlTurns, setTiming, setTurning, setLongWay, setHalfTime, timingOf, label, mirrorSides, placeInSet, removePerformers, rotateScale, setFtl, setLabelSide, snapSelection,
  closeInSet, moveSteps, carriesInto, type LabelSide, type Show,
} from '../engine/show';
import { fmtStep } from './format';
import { STEP_TEXT } from '../field/drawField';
import { curveSides } from '../field/labels';
import { LabelCompass } from './LabelCompass';
import type { Snap, Tool } from './Sidebar';
import { NumberField } from './NumberField';
import { useSettled } from './useSettled';

export interface ToolbarProps {
  show: Show;
  setShow: (f: (s: Show) => Show) => void;
  onSet: number;
  selected: Set<string>;
  setSelected: (s: Set<string>) => void;
  tool: Tool;
  setTool: (t: Tool) => void;
  section: string;
  setSection: (id: string) => void;
  snap: Snap;
  setSnap: (s: Snap) => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  sidebar?: { open: boolean; toggle: () => void; left?: boolean }; // the sidebar's show/hide button
  timeline?: { open: boolean; toggle: () => void; top?: boolean }; // the timeline's show/hide button
  shape: Shape | null;
  startShape: (k: ShapeKind) => void;
  updateShape: (patch: Partial<Shape>) => void;
  endShape: () => void;
  independentHandles: boolean;
  setIndependentHandles: (on: boolean) => void;
  assignBy: AssignBy; // Shape: how spots are dealt (shortest moves, closest dot, keep order, even steps)
  setAssignBy: (by: AssignBy) => void;
  openAdd?: number; // bumped by New: open the Add menu
  t: number;
  setT: (t: number) => void; // jump to a count (and stop playing)
  selectedProp: string | null;
  setSelectedProp: (id: string | null) => void;
  selectedMark: string | null;
  setSelectedMark: (id: string | null) => void;
  showSidebar: () => void;
  openTrace: () => void; // open the sidebar at Picture to trace
  pivot: string; // Rotate & Scale's Around: '' = the center, or a selected performer's id (the frame on the field uses it too)
  setPivot: (id: string) => void;
}

/** Shape, its name, and its one-letter shortcut (pressed with 2 or more performers selected). */
export const SHAPES: [ShapeKind, string, string][] = [['line', 'Line', 'L'], ['arc', 'Arc', 'R'], ['curve', 'Curve', 'U'], ['bezier', 'Bézier', 'B'],
  ['circle', 'Circle', 'O'], ['polygon', 'Polygon', 'P'], ['star', 'Star', 'X'], ['spiral', 'Spiral', 'S'], ['block', 'Block', 'K'], ['text', 'Letters', 'W']];
const MARKUP: [Tool, string][] = [['text', 'Text (T)'], ['arrow', 'Arrow'], ['draw', 'Draw']];
const MARKUP_ICON: Partial<Record<Tool, () => ReactNode>> = { text: IconText, arrow: IconArrow, draw: IconDraw };
const SHAPE_ICON: Record<ShapeKind, () => ReactNode> = { line: IconLine, arc: IconArc, curve: IconCurve, bezier: IconBezier, circle: IconCircle, polygon: IconPolygon, star: IconStar, spiral: IconSpiral, block: IconBlock, text: IconLetters };
const row: React.CSSProperties = { display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap', marginTop: 6 };
const help: React.CSSProperties = { margin: '6px 0 0', opacity: 0.75, fontSize: 12, whiteSpace: 'normal' };

const COMPACT_TOOLS = '(max-width: 1150px), (pointer: coarse) and (max-width: 1439px)';

export function Toolbar(p: ToolbarProps) {
  const { show, setShow, onSet, selected } = p;
  const ids = [...selected];
  const onASet = onSet >= 0, any = ids.length > 0 && onASet, many = ids.length > 1 && onASet;
  const [note, setNote] = useState(''); // feedback from the last action (mirror refused, stacked dots, straight line…)
  const [snapNote, setSnapNote] = useState('');
  const [compact, setCompact] = useState(() => matchMedia(COMPACT_TOOLS).matches);
  const [more, setMore] = useState(false);
  useEffect(() => {
    const media = matchMedia(COMPACT_TOOLS);
    const change = () => { setCompact(media.matches); setMore(false); };
    media.addEventListener('change', change);
    return () => media.removeEventListener('change', change);
  }, []);
  useEffect(() => { setNote(''); setSnapNote(''); }, [selected]);
  const [deg, setDeg] = useState(15);
  const [pct, setPct] = useState(110);
  const { pivot, setPivot } = p; // '' = the center; or a selected performer the group turns around (a gate turn)
  const turn = (d: number, k: number) => setShow((s) => rotateScale(s, onSet, ids, d, k, k, ids.includes(pivot) ? s.sets[onSet].pos[pivot] : undefined));
  const byName = [...ids].sort((a, b) => label(show, show.performers.find((x) => x.id === a)!).localeCompare(label(show, show.performers.find((x) => x.id === b)!), undefined, { numeric: true }));
  const mirror = (from: 1 | 2) => {
    try { const next = mirrorSides(show, onSet, ids, from); setShow(() => next); setNote(''); } // run here, not in the updater, so a refusal is caught
    catch (e) { setNote(e instanceof Error ? e.message : String(e)); }
  };
  const snapUnit = p.snap || 1; // Free snapping falls back to whole steps
  const snapSel = () => {
    const r = snapSelection(show, onSet, ids, snapUnit);
    setShow(() => r.show);
    setSnapNote(r.stacked.length ? `Now sharing a spot: ${r.stacked.join(', ')}. Move them apart or undo.` : '');
  };
  const pinCurve = (outside: boolean) => {
    const sides = curveSides(ids.map((id) => show.sets[onSet].pos[id]), outside);
    if (sides.every((x) => !x)) { setNote('These dots are in a straight line: pick a direction on the compass.'); return; }
    setShow((s) => ids.reduce((acc, id, k) => (sides[k] ? setLabelSide(acc, onSet, [id], sides[k]) : acc), s));
    setNote(sides.some((x) => !x) ? 'Dots on a straight stretch were left as they were.' : '');
  };
  const sides = any ? new Set(ids.map((id) => show.sets[onSet].labels?.[id] ?? '')) : new Set<string>();
  const markup = MARKUP.find(([t]) => t === p.tool);
  const needs = (ok: boolean, why: string) => (ok ? undefined : why);
  const pick = onASet ? 'Select performers first' : 'Scrub to a set first';
  const letter = show.sections.find((s) => s.id === p.section)?.letter ?? '?';
  const props = show.props ?? [];
  const addSet = (at: number | null) => { const r = addSetHere(show, p.t, at); setShow(() => r.show); p.setT(r.t); p.setTool('select'); }; // one click, not a mode: back to Select
  const addPropNow = () => {
    const r = addProp(show, `Prop ${props.length + 1}`, 8, 8, false, newPropSpot(show)); // an 8 by 8 square in the middle (Jason)
    setShow(() => r.show); p.setSelected(new Set()); p.setSelectedMark(null); p.setSelectedProp(r.id); p.setTool('select'); p.showSidebar();
  };
  const addMain = { label: <><IconAddPerformer />Add<span className="tb-long tb-word-sm"> performer</span> ({letter})</>, name: `Add performer (${letter})`, title: `Place ${show.sections.find((s) => s.id === p.section)?.name ?? 'performers'}: click the field for each one (A). ▾ for another section, a set, or a prop`, onClick: () => p.setTool('add') };
  const panelControls = (
    <span className="tb-pinned">
      <button onClick={p.onUndo} disabled={!p.canUndo} title="Undo (⌘Z / Ctrl+Z)" aria-label="Undo" className="icon"><IconUndo /></button>
      <button onClick={p.onRedo} disabled={!p.canRedo} title="Redo (⇧⌘Z / Ctrl+Y)" aria-label="Redo" className="icon"><IconRedo /></button>
      <span className="tb-panels">{/* the panel switches: a group of their own, apart from Undo and Redo */}
      {p.timeline && <button onClick={p.timeline.toggle} aria-pressed={p.timeline.open} aria-label="Timeline" title={p.timeline.open ? 'Hide the timeline (more room for the field)' : 'Show the timeline (play, tempo, music, sets)'} className="icon">{p.timeline.top ? <IconTimelineTop /> : <IconTimeline />}</button>}
      {p.sidebar && <button onClick={p.sidebar.toggle} aria-pressed={p.sidebar.open} aria-label="Sidebar" title={p.sidebar.open ? 'Hide the sidebar' : 'Show the sidebar (show, set notes, selection, sections, roster)'} className="icon">{p.sidebar.left ? <IconSidebarLeft /> : <IconSidebar />}</button>}
      </span>
    </span>
  );

  // Every tool keeps its spot whatever is selected (Jason): a tool that can't run is greyed out, never hidden, so a button
  // you reach for is where it was a moment ago. Only Delete's words change, and it sits at the end of the row.
  const grid = (
    <label className="tb-field" title="Grid: the steps performers stick to as you drag or add them">Grid
      <select aria-label="Grid" value={p.snap} onChange={(e) => p.setSnap(Number(e.target.value) as Snap)}>
        <option value={1}>Whole step</option>
        <option value={0.5}>Half step</option>
        <option value={0.25}>Quarter step</option>
        <option value={0}>Free</option>
      </select>
    </label>
  );
  return (
    <div className={`toolbar${compact ? ' toolbar-compact' : ''}${compact && more ? ' toolbar-expanded' : ''}`} role="toolbar" aria-label="Drill tools">
      <div className="tb-main">
      <div role="radiogroup" aria-label="Performer tool" style={{ display: 'inline-flex', gap: 4 }}>{/* separate buttons, like Delete (Jason) */}
        <button role="radio" aria-label="Select" aria-checked={p.tool === 'select'} onClick={() => p.setTool('select')} title="Select and move performers, markup, and props (V)"><IconSelect on={p.tool === 'select'} /><span className="tb-main-label">Select</span></button>
        <Menu label={addMain.label} name={addMain.name} openNow={p.openAdd} pressed={p.tool === 'add'} main={addMain}
          title="Choose what Add adds: a set, a section's performers, or a prop">
          {(close) => <AddPanel {...p} close={close} addSet={addSet} addProp={addPropNow} />}
        </Menu>
      </div>
      <span className="tb-sep" />
      <Menu label={<><IconShape /><span className="tb-main-label">Shape</span></>} name="Shape" disabled={needs(many, ids.length === 1 ? 'Select 2 or more performers' : pick)} pressed={!!p.shape}
        title="Shape the selection into a line, arc, curve, Bézier, circle, polygon, star, spiral, block, or letters (L, R, U, B, O, P, X, S, K, W)">
        {(close) => <>{/* Pick one here; its options open in the sidebar's Select tab, off the field. */}
          <div style={{ ...row, marginTop: 0 }} role="radiogroup" aria-label="Shape">
            {SHAPES.map(([k, l, key]) => <button key={k} role="radio" aria-checked={p.shape?.kind === k} onClick={() => { p.startShape(k); close(); }} title={`${l} (${key})`}>{SHAPE_ICON[k]()}{l}</button>)}
          </div>
          <div style={row}><button onClick={() => { p.openTrace(); close(); }} title="Open the sidebar's Picture to trace: a see-through logo or sketch under the field to place performers on">Picture to trace…</button></div>
        </>}
      </Menu>
      {compact && <button onClick={() => setMore(!more)} aria-label="More tools" aria-expanded={more} aria-controls="more-drill-tools">
        More<span className="tb-main-label"> tools</span> <span aria-hidden className="caret">{more ? '▴' : '▾'}</span>
      </button>}
      {compact && panelControls}
      </div>
      <div id="more-drill-tools" className="tb-extra" hidden={compact && !more}>
      {(!compact || more) && <>
      {compact && <DeleteButton {...p} />}
      <Menu label={<><IconMirror /><span className="tb-word-sm">Mirror</span></>} name="Mirror" disabled={needs(any, pick)} title="Flip the selection across the 50 or front to back, or copy one side onto the other">
        {() => <>
          <button onClick={() => { setShow((s) => flip(s, onSet, ids, 'x')); setNote(''); }} title="Swap sides: Side 1 ↔ Side 2">Flip across the 50</button>
          <button onClick={() => { setShow((s) => flip(s, onSet, ids, 'y')); setNote(''); }} title="Swap front and back">Flip front ↔ back</button>
          {ids.length > 1 && <>
            <button onClick={() => { setShow((s) => flip(s, onSet, ids, 'y', true)); setNote(''); }} title="Swap front and back without moving the form: it turns over where it stands">Flip front ↔ back in place</button>
            <button onClick={() => { setShow((s) => flip(s, onSet, ids, 'x', true)); setNote(''); }} title="Swap left and right without moving the form: it turns over where it stands">Flip left ↔ right in place</button>
            <button onClick={() => mirror(1)} title="Side 2 performers take the mirror image of Side 1">Copy Side 1 → 2</button>
            <button onClick={() => mirror(2)} title="Side 1 performers take the mirror image of Side 2">Copy Side 2 → 1</button>
          </>}
          {note && <p role="alert" style={{ ...help, color: 'var(--danger)', opacity: 1 }}>{note}</p>}
        </>}
      </Menu>
      {/* On a narrow iPad the label shortens to "Rotate"; the name stays "Rotate and scale" for screen readers. */}
      <Menu label={<><IconRotate /><span className="tb-word-sm">Rotate</span><span className="tb-long-md tb-long-xl"> and scale</span></>} name="Rotate and scale" disabled={needs(many, ids.length === 1 ? 'Select 2 or more performers' : pick)}
        title="Rotate the selection by a number of degrees, or expand or contract it">
        {() => <>
          <label style={{ fontSize: 12 }}>Around{' '}
            <select aria-label="Rotate around" value={ids.includes(pivot) ? pivot : ''} onChange={(e) => setPivot(e.target.value)}
              title="The point the group turns around, here and with the frame's knob and corners on the field: its center, or one performer's spot (a gate turn on the end of a line)">
              <option value="">The center</option>
              {byName.map((id) => <option key={id} value={id}>{label(show, show.performers.find((x) => x.id === id)!)}</option>)}
            </select>
          </label>
          <div style={{ ...row, marginTop: 0 }}>
            <NumberField aria-label="Rotation in degrees" min={1} max={180} integer value={deg} style={{ width: 52 }} onValue={setDeg} />°
            <button onClick={() => turn(deg, 1)} title="Rotate counterclockwise">↺</button>
            <button onClick={() => turn(-deg, 1)} title="Rotate clockwise">↻</button>
          </div>
          <div style={{ ...row, marginTop: 0 }}>
            <NumberField aria-label="Scale percent" min={101} max={400} integer value={pct} style={{ width: 52 }} onValue={setPct} />%
            <button onClick={() => turn(0, pct / 100)}>Expand</button>
            <button onClick={() => turn(0, 100 / pct)}>Contract</button>
          </div>
          {note && <p role="alert" style={{ ...help, color: 'var(--danger)', opacity: 1 }}>{note}</p>}
        </>}
      </Menu>
      <Menu label={<><IconPath /><span className="tb-word">Path</span></>} name="Path" disabled={needs(any && onSet > 0, onSet === 0 ? 'Set 1 has no move into it' : pick)}
        title="How the selected performers get to their spots in this set: straight, follow the leader, or a custom path">
        {(close) => <FtlPanel {...p} ids={ids} close={close} />}
      </Menu>
      <Menu label={<><IconLabels /><span className="tb-word">Labels</span></>} name="Labels" disabled={needs(any, pick)} title="Where the selected performers' labels sit in this set">
        {() => <>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <LabelCompass value={sides.size === 1 ? ([...sides][0] as LabelSide | '') : 'mixed'} onPick={(side) => { setShow((s) => setLabelSide(s, onSet, ids, side)); setNote(''); }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'stretch' }}>
              {ids.length > 2 && <>
                <button onClick={() => pinCurve(false)} title="Labels on the inside of the curve the dots form">Inside curve</button>
                <button onClick={() => pinCurve(true)} title="Labels on the outside of the curve the dots form">Outside curve</button>
              </>}
              <button aria-pressed={sides.size === 1 && sides.has('hidden')} onClick={() => { setShow((s) => setLabelSide(s, onSet, ids, 'hidden')); setNote(''); }}
                title="No label for these dots in this set">Hide</button>
            </div>
          </div>
          <p style={help}>Set {show.sets[onSet]?.name}. Center <strong>A</strong> = automatic: a free side, hidden when there's no room (zoom in to see it).</p>
          {note && <p role="status" style={help}>{note}</p>}
        </>}
      </Menu>
      <button disabled={!any} onClick={snapSel} aria-label="Snap to grid"
        title={any ? `Snap to grid: round the selected performers onto ${snapUnit === 1 ? 'whole' : snapUnit === 0.5 ? 'half' : 'quarter'} steps${p.snap ? '' : ' (Free has no grid, so whole steps)'}, for dots left off the grid by a rotate, a shape, or an import` : `Snap to grid: rounds selected performers onto the grid (${pick.toLowerCase()})`}><IconSnap />Snap<span className="tb-long-xl"> to grid</span></button>
      {snapNote && <span role="alert" className="tb-note" title={snapNote}>{snapNote}</span>}
      <button disabled={!(any && onSet > 0)} onClick={() => setShow((s) => placeInSet(s, onSet, Object.fromEntries(ids.map((id) => [id, s.sets[onSet - 1].pos[id]]))))}
        title={!any ? `Put the selected performers back where they were in the set before (${pick.toLowerCase()})` : onSet > 0 ? `Put the selected performers back where they were in set ${show.sets[onSet - 1].name} (Undo reverses it)` : onSet === 0 ? 'Set 1 has no set before it' : pick} aria-label={`Reset to set ${onSet > 0 ? show.sets[onSet - 1].name : '…'}`}>
        Reset<span className="tb-long-sm tb-long-xl"> to set {onSet > 0 ? show.sets[onSet - 1].name : '…'}</span>
      </button>
      <span className="tb-sep" />
      {grid}
      <Menu label={<>{markup ? MARKUP_ICON[markup[0]]!() : <IconDraw />}<span className="tb-word">{markup ? markup[1].replace(' (T)', '') : 'Markup'}</span></>} name={markup ? markup[1].replace(' (T)', '') : 'Markup'} pressed={!!markup} title="Notes, arrows, and drawing on this set's page (T for a text note)">
        {(close) => MARKUP.map(([t, l]) => (
          <button key={t} role="menuitemradio" aria-checked={p.tool === t} onClick={() => { p.setTool(t); close(); }}>{MARKUP_ICON[t]!()}{l}</button>
        ))}
      </Menu>
      <Menu label={<><IconMove /><span className="tb-word">Move</span></>} name="Move" disabled={needs(onSet > 0, onSet === 0 ? 'Set 1 has no move into it' : 'Scrub to a set first')}
        title="The move into this set: when the selected performers step off, whether they turn, and anyone who comes too close">
        {() => <MovePanel {...p} ids={ids} />}
      </Menu>
      {!compact && <span className="tb-end"><DeleteButton {...p} /></span>}
      </>}
      </div>
      {!compact && panelControls}
    </div>
  );
}

/** "Are you sure?" before deleting performers (they leave every set), in FreeFORM's own dialog. */
export function confirmDelete(show: Show, ids: string[]): Promise<boolean> {
  const one = ids.length === 1 ? show.performers.find((x) => x.id === ids[0]) : undefined;
  const code = one ? label(show, one) : '';
  return askConfirm({
    title: one ? `Delete ${code}${one.name ? ` (${one.name})` : ''}?` : `Delete ${ids.length} performers?`,
    text: `${one ? 'This performer is' : 'They are'} removed from every set. Undo brings ${one ? 'them' : 'them all'} back.`,
    ok: one ? `Delete ${code}` : `Delete ${ids.length}`, danger: true,
  });
}

/** A toolbar button that opens a small panel below it. Closes on a click elsewhere or Esc. */
export function Menu({ label, name, panelName, title, disabled, pressed, openNow, main, children }: {
  label: ReactNode; name?: string; panelName?: string; title: string; disabled?: string; pressed?: boolean; children: (close: () => void) => ReactNode;
  main?: { onClick: () => void; title: string; disabled?: boolean }; // a split button: the label does this, and only the caret opens the panel
  openNow?: number; // changing it (to more than 0) opens the panel, as if its button were clicked
}) {
  const [open, setOpen] = useState(false);
  useEffect(() => { if (openNow) setOpen(true); }, [openNow]);
  const ref = useRef<HTMLDivElement>(null), panel = useRef<HTMLDivElement>(null);
  const shown = !disabled && open;
  // Placed against the window and rendered into <body>: inside the toolbar's sideways-scrolling row, iPad Safari clipped
  // it out of sight while its buttons still caught taps (a tap on the field picked the hidden first section).
  const [at, setAt] = useState<React.CSSProperties | null>(null);
  useLayoutEffect(() => {
    if (!shown) return;
    // Under its button, starting at the button's left edge. A panel that would run off the right edge lines up with the
    // button's right edge instead, so it still hangs from the button (measured: a short menu like Layout is narrow).
    const r = ref.current!.getBoundingClientRect(), w = panel.current?.offsetWidth ?? 340;
    const left = Math.max(8, r.left + w > innerWidth - 8 ? r.right - w : r.left);
    // Near the bottom of the window (the timeline), open upward.
    setAt(r.bottom > innerHeight * 0.6 ? { left, bottom: innerHeight - r.top + 6 } : { left, top: r.bottom + 6 });
  }, [shown]);
  // The panel isn't next to its button in the page any more, so Tab wouldn't reach it: start in its first button.
  useEffect(() => { if (shown && at) panel.current?.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus({ preventScroll: true }); }, [open, shown, at]); // once placed: hidden buttons can't take focus
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => { const t = e.target as Node; if (!ref.current?.contains(t) && !panel.current?.contains(t)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); setOpen(false); } }; // Esc closes the panel only, not the selection
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', esc); };
  }, [open]);
  return (
    <div ref={ref} className={main ? 'tb-menu tb-split' : 'tb-menu'}>
      {main ? <>
        <button aria-pressed={pressed || undefined} disabled={main.disabled} aria-label={name} title={main.title} onClick={main.onClick}>{label}</button>
        <button className="tb-caret" aria-haspopup="true" aria-expanded={shown} disabled={!!disabled} aria-label={`${name ?? 'More'}: choose`}
          title={title} onClick={() => setOpen(!open)}><span aria-hidden className="caret">▾</span></button>
      </> : <button aria-haspopup="true" aria-expanded={shown} aria-pressed={pressed || undefined} disabled={!!disabled} aria-label={name}
        title={disabled ? `${title} (${disabled})` : title} onClick={() => setOpen(!open)}>
        {label} <span aria-hidden className="caret">▾</span>
      </button>}
      {shown && createPortal(<div ref={panel} className="tb-menu-panel" role="region" aria-label={panelName ?? name ?? (typeof label === 'string' ? label : title)} style={at ?? { visibility: 'hidden' }}>{children(() => setOpen(false))}</div>, document.body)}
    </div>
  );
}

/** The shape being edited: switch shapes, its options, and Done. In the sidebar's Select tab, so it never covers the field. */
/**
 * What the open shape does to the move into this set, live as the handles move (Jason, 2026-12-08): the biggest step, anyone
 * passing closer than a step on the way (the dashed rings only check where they end up), and the later sets it carries into.
 */
/** Pin without dragging (keyboard or touch): pick a performer and a spot number along the shape (1 is where the shape starts). */
function PinBySpot({ show, spots, onPin }: { show: Show; spots: string[]; onPin: (id: string, spot: number) => void }) {
  const ids = spots.filter(Boolean), name = (id: string) => label(show, show.performers.find((p) => p.id === id)!);
  const [who, setWho] = useState(ids[0]);
  const [spot, setSpot] = useState(1);
  const pick = ids.includes(who) ? who : ids[0], k = Math.min(Math.max(1, spot), spots.length);
  return (
    <div style={row}>
      <label>Put <select aria-label="Performer to pin" value={pick} onChange={(e) => setWho(e.target.value)}>
        {ids.map((id) => <option key={id} value={id}>{name(id)} (spot {spots.indexOf(id) + 1})</option>)}
      </select></label>
      <label>on spot <NumberField aria-label="Spot to pin them on" min={1} max={spots.length} integer value={k} style={{ width: 48 }} onValue={setSpot} /></label>
      <button onClick={() => onPin(pick, k - 1)} title={`Put ${name(pick)} on spot ${k} of ${spots.length} and deal everyone else around them`}>Pin there</button>
    </div>
  );
}

export function ShapeInfo({ show: live, onSet, ids }: { show: Show; onSet: number; ids: string[] }) {
  const show = useDeferredValue(live); // the close-pass check runs every count of the move: let a handle drag stay smooth
  if (onSet < 1 || !show.sets[onSet] || !ids.length) return null;
  const mine = new Set(ids), name = (id: string) => { const p = show.performers.find((x) => x.id === id); return p ? label(show, p) : '?'; };
  const steps = moveSteps(show, onSet), moving = ids.filter((id) => steps[id] && steps[id].per5 !== Infinity);
  const worst = moving.length ? moving.reduce((a, b) => (steps[b].per5 < steps[a].per5 ? b : a)) : null;
  const close = closeCallsMemo(show, onSet).filter((c) => mine.has(c.a) || mine.has(c.b)).sort((a, b) => a.d - b.d);
  const into = carriesInto(show, onSet, ids), set = (k: number) => show.sets[k].name;
  const words = { ok: '', yellow: ', big', red: ', very big' } as const;
  return (
    <div role="status" style={{ fontSize: 12, lineHeight: 1.4, marginTop: 6 }}>
      <div>Biggest step into set {set(onSet)}: {worst ? <span style={{ color: STEP_TEXT[steps[worst].tier], fontWeight: steps[worst].tier === 'ok' ? 400 : 700 }}>
        {fmtStep(steps[worst].per5)} ({name(worst)}){words[steps[worst].tier]}</span> : 'everyone holds'}</div>
      <div>{close.length ? <span style={{ color: 'var(--danger)', fontWeight: 700 }}>
        Too close on the way: {name(close[0].a)} and {name(close[0].b)}, {Math.round(close[0].d * 10) / 10} steps apart on count {close[0].count}{close.length > 1 ? ` (and ${close.length - 1} more ${close.length === 2 ? 'pair' : 'pairs'})` : ''}</span>
        : 'No one passes closer than a step on the way.'}</div>
      {into && <div>Also moves them in {into[0] === into[1] ? `set ${set(into[0])}` : `sets ${set(into[0])}–${set(into[1])}`}, where they hold.</div>}
    </div>
  );
}

const ASSIGN_HELP: Record<AssignBy, string> = {
  travel: 'Spots go to whoever has the shortest move from the set before, so their straight paths don\'t cross (unless someone is pinned). Performers keep their spots as you move the handles.',
  closest: 'Each performer takes the spot nearest where they stand in this set, even as you move the handles.',
  order: 'Performers go along the shape in order, section by section and by number (T1, T2, T3…), starting at the first handle.',
  even: 'Spots are dealt so the biggest step anyone takes is as small as it can be, even if the total walking is a little longer.',
};

export function ShapePanel({ shape, startShape, updateShape, endShape, independentHandles, setIndependentHandles, assignBy, setAssignBy, show, onSet, pinned = [], unpinAll, pinMode = false, setPinMode, shapeIds = [], spots = [], onPin }:
  Pick<ToolbarProps, 'shape' | 'startShape' | 'updateShape' | 'endShape' | 'independentHandles' | 'setIndependentHandles' | 'assignBy' | 'setAssignBy' | 'show' | 'onSet'> & { pinned?: string[]; unpinAll?: () => void; pinMode?: boolean; setPinMode?: (on: boolean) => void; shapeIds?: string[]; spots?: string[]; onPin?: (id: string, spot: number) => void }) {
  // Pinning folds away until asked for (Hermes review, 2026-12-09): it opens by itself once someone is pinned or Pin is on.
  const [pinOpen, setPinOpen] = useState(false);
  useEffect(() => { if (pinMode || pinned.length) setPinOpen(true); }, [pinMode, pinned.length]);
  return (
    <>
      {shape && shapeIds.length > 0 && <div style={{ fontSize: 13, fontWeight: 600, margin: '4px 0 6px' }}>{shapingLine(show, shapeIds, onSet)}</div>}
      <div className="inspector-shape-picker" role="radiogroup" aria-label="Shape">
        {SHAPES.map(([k, l, key]) => (
          <button key={k} role="radio" aria-checked={shape?.kind === k} onClick={() => startShape(k)} title={`${l} (${key})`}>{SHAPE_ICON[k]()}{l}</button>
        ))}
      </div>
      {shape && (
        <>
          {shape.kind === 'text' && (
            <div style={row}>
              <label>Spell <input aria-label="Letters to spell" value={shape.text ?? ''} maxLength={40} style={{ width: 140, textTransform: 'uppercase' }}
                onChange={(e) => updateShape({ text: e.target.value })} /></label>
            </div>
          )}
          {shape.kind !== 'text' && <div style={row}>
            <label><input type="radio" name="spacing" checked={shape.interval == null} onChange={() => updateShape({ interval: null })} /> Even</label>
            <label>
              <input type="radio" name="spacing" checked={shape.interval != null} onChange={() => updateShape({ interval: 2 })} /> Every{' '}
              <NumberField aria-label="Interval in steps" min={0.5} step={0.5} value={shape.interval ?? 2} style={{ width: 48 }}
                onValue={(n) => updateShape({ interval: n })} /> steps
            </label>
          </div>}
          {(shape.kind === 'polygon' || shape.kind === 'star') && (
            <div style={row}>
              <label>{shape.kind === 'star' ? 'Points' : 'Sides'} <NumberField aria-label={shape.kind === 'star' ? 'Points' : 'Sides'} min={3} max={12} integer
                value={shape.sides ?? 5} style={{ width: 48 }} onValue={(n) => updateShape(shape.kind === 'star' ? placeInner({ ...shape, sides: n }) : { sides: n })} /></label>
              {shape.kind === 'star' && <label title="How far in the inside corners sit, as a percent of the points' distance from the center">Inner{' '}
                <NumberField aria-label="Inner corners, percent" min={5} max={100} integer style={{ width: 48 }}
                  value={Math.round((distance(shape.handles[0], shape.handles[2]) / (distance(shape.handles[0], shape.handles[1]) || 1)) * 100)}
                  onValue={(n) => updateShape(placeInner(shape, (n / 100) * distance(shape.handles[0], shape.handles[1])))} />%</label>}
            </div>
          )}
          {shape.kind === 'spiral' && (
            <div style={row}>
              <label>Turns <NumberField aria-label="Turns" min={0.5} max={20} step={0.5} value={Math.abs(shape.turns ?? 2)} style={{ width: 48 }}
                onValue={(n) => updateShape({ turns: Math.sign(shape.turns ?? 2) * n })} /></label>
              <button onClick={() => updateShape({ turns: -(shape.turns ?? 2) })} title="Wind the spiral the other way">
                {(shape.turns ?? 2) > 0 ? '↺ Counterclockwise' : '↻ Clockwise'}</button>
            </div>
          )}
          {shape.kind === 'spiral' && coilGap(shape) < 2 && (
            <p role="alert" style={{ ...help, color: 'var(--danger)', opacity: 1 }}>
              The coils are only {Math.round(coilGap(shape) * 10) / 10} steps apart. Performers on neighboring coils will be too close: fewer turns or a bigger spiral.</p>
          )}
          {shape.kind === 'block' && (
            <div style={row}>
              <label>Columns <NumberField aria-label="Columns" min={1} integer value={shape.cols} style={{ width: 48 }}
                onValue={(n) => updateShape({ cols: n })} /></label>
            </div>
          )}
          <div style={row}>
            <label title="Who takes which spot. Change it any time: the shape deals again.">Who goes where{' '}
              <select aria-label="Who goes where" value={assignBy} onChange={(e) => setAssignBy(e.target.value as AssignBy)}>
                <option value="travel">{onSet > 0 ? `Shortest moves from set ${show.sets[onSet - 1].name}` : 'Shortest moves'}</option>
                <option value="closest">Closest dot (from here)</option>
                <option value="order">Keep order (1, 2, 3… along the shape)</option>
                <option value="even">Even steps (no one gets a huge step)</option>
              </select></label>
          </div>
          <p style={{ ...help, marginTop: 2 }}>{ASSIGN_HELP[assignBy]}</p>
          <details open={pinOpen} onToggle={(e) => setPinOpen(e.currentTarget.open)} style={{ marginTop: 4 }}>
            <summary style={{ fontWeight: 600 }}>Pin someone to a spot{pinned.length > 0 && ` (${pinned.length} pinned)`}</summary>
            <div style={row}>
              <button aria-pressed={pinMode} onClick={() => setPinMode?.(!pinMode)}
                title="While on, dragging a performer pins them to the spot you drop them on, even one standing under a handle">Pin</button>
              {pinned.length > 0 && <>
                <span>Pinned: {pinned.join(', ')}</span>
                <button onClick={unpinAll} title="Let the pinned performers be dealt like everyone else">Unpin all</button>
              </>}
            </div>
            {onPin && spots.filter(Boolean).length > 1 && <PinBySpot show={show} spots={spots} onPin={onPin} />}
            <p style={help}>To put someone on a certain spot (a soloist in the center), drag them onto it: they're pinned there, in a square, and everyone else is dealt around them. Tap a pinned performer to unpin them. For someone standing under a handle, turn on Pin first, so the press goes to them and not the handle. Or, without dragging, choose them under <strong>Put</strong>, type the spot (1 is where the shape starts), and click <strong>Pin there</strong>.</p>
          </details>
          <ShapeInfo show={show} onSet={onSet} ids={shapeIds} />
          {(() => { const n = closeInSet(show, onSet).length; return n > 0 && <p role="status" style={{ ...help, color: 'var(--danger)', opacity: 1 }}>
            {n} {n === 1 ? 'pair stands' : 'pairs stand'} less than a step apart, ringed with dashes on the field. Move the shape or its handles until the rings go away.</p>; })()}
          <div style={row}>
            {shape.kind === 'curve' && <button onClick={() => updateShape(addCurvePoint(shape))}>+ Curve point</button>}
            {shape.kind === 'bezier' && <>
              <button onClick={() => updateShape(addBezierSegment(shape))}>+ Segment</button>
              <button aria-pressed={independentHandles} onClick={() => setIndependentHandles(!independentHandles)}
                title="Turn on to move one handle at a time. Turn off to smooth a joint on the next control drag.">Independent handles</button>
            </>}
            <button className="primary" onClick={endShape}>Done (Esc)</button>
          </div>
          <p style={help}>
            Drag the blue handles on the field, or press Tab to step through them and move one with the arrow keys.
            {(shape.kind === 'polygon' || shape.kind === 'star') && ` ${shape.kind === 'star' ? 'The middle handle is the center. Drag the point handle to size and turn the star, and the inside-corner handle to make the points longer or shorter.' : 'The first handle is the center; drag the corner handle to size and turn it.'} Performers go evenly around the outline, starting at the ${shape.kind === 'star' ? 'point' : 'corner'} handle.`}
            {shape.kind === 'spiral' && ' The first handle is the center; the second is the outer end. Intervals are measured performer to performer.'}
            {shape.kind === 'text' && ` The letters fill the box between the two handles. Capitals, numbers, and hyphens. Each letter reads best with about 8 to 12 performers${cleanText(shape.text ?? '').replace(/ /g, '').length ? ` (about ${8 * cleanText(shape.text ?? '').replace(/ /g, '').length} or more for this)` : ''}.`}
            {shape.kind === 'bezier' && ' Squares are points the curve passes through. Circles pull the curve toward them. Turn on Independent handles to make a corner. Turn it off and drag a circle at the joint to smooth it again. Option (Alt) also moves one handle by itself.'}
          </p>
        </>
      )}
    </>
  );
}

/** Follow-the-leader for the move into the current set. */
function FtlPanel({ show, setShow, onSet, ids, setTool, close }: ToolbarProps & { ids: string[]; close: () => void }) {
  const groups = show.sets[onSet].ftl ?? [];
  // The group this selection is exactly, if any; otherwise offer to make one.
  const current = groups.find((g) => g.order.length === ids.length && g.order.every((id) => ids.includes(id)));
  const name = (id: string) => label(show, show.performers.find((x) => x.id === id)!);
  const byLabel = [...ids].sort((a, b) => name(a).localeCompare(name(b), undefined, { numeric: true }));
  const inOther = ids.some((id) => groups.some((g) => g !== current && g.order.includes(id)));
  const kind = current ? (current.order.length > 1 ? 'ftl' : 'custom') : inOther ? 'mixed' : 'straight';
  const make = (leader: string) => setShow((s) => setFtl(s, onSet, chainOrder(s, onSet, leader, ids)));
  const [cmNote, setCmNote] = useState('');
  const cm = (order: string[], side: 'left' | 'right') => {
    try { const next = counterMarch(show, onSet, order, side); setShow(() => next); setCmNote(''); }
    catch (e) { setCmNote(e instanceof Error ? e.message : String(e)); }
  };
  const swap = (k: number, j: number) => {
    if (!current || j < 0 || j >= current.order.length) return;
    const order = [...current.order];
    [order[k], order[j]] = [order[j], order[k]];
    setShow((s) => setFtl(s, onSet, order));
  };
  return (
    <>
      <strong style={{ fontSize: 13 }}>Move into set {show.sets[onSet].name}</strong>
      {/* The selection's path: Straight (the default), Follow the leader (2 or more), or Custom (one performer's own points). */}
      <div style={{ ...row, marginTop: 4 }} role="radiogroup" aria-label="Path">
        <button role="radio" aria-checked={kind === 'straight'} onClick={() => setShow((s) => clearFtl(s, onSet, ids))} title="Each goes straight to their spot">Straight</button>
        <button role="radio" aria-checked={kind === 'ftl'} disabled={ids.length < 2} onClick={() => { if (kind !== 'ftl') make(byLabel[0]); }}
          title={ids.length < 2 ? 'Follow the leader (select 2 or more performers)' : 'The others march the leader\'s path, in order'}>Follow the leader</button>
        <button role="radio" aria-checked={kind === 'custom'} disabled={ids.length !== 1} onClick={() => { if (kind !== 'custom') { make(ids[0]); setTool('turn'); close(); } }}
          title={ids.length !== 1 ? 'A custom path (select one performer)' : 'Click the points they march through'}>Custom</button>
      </div>
      {!current ? (
        <p style={help}>{kind === 'mixed' ? 'Some of these are on a follow-the-leader or custom path. Straight puts them all back on straight lines.' : 'Each goes straight to their spot. Follow the leader: the others march the leader\'s path. Custom: click the points one performer marches through.'}
          {inOther && kind === 'mixed' && ' Follow the leader moves them all into one new group.'}</p>
      ) : (
        <>
          {current.order.length > 1 && <div style={row}>
            <label>Leader{' '}
              <select aria-label="FTL leader" value={current.order[0]} onChange={(e) => make(e.target.value)}>
                {byLabel.map((id) => <option key={id} value={id}>{name(id)}</option>)}
              </select>
            </label>
          </div>}
          {current.order.length > 1 && <ol aria-label="FTL order" style={{ margin: '6px 0 0', paddingLeft: 22, maxHeight: 220, overflowY: 'auto' }}>
            {current.order.map((id, k) => (
              <li key={id} style={{ marginBottom: 2 }}>
                {name(id)}{k === 0 ? ' (leader)' : ''}
                {k > 0 && (
                  <span style={{ marginLeft: 6 }}>
                    <button aria-label={`Move ${name(id)} earlier`} disabled={k === 1} onClick={() => swap(k, k - 1)}>↑</button>
                    <button aria-label={`Move ${name(id)} later`} disabled={k === current.order.length - 1} onClick={() => swap(k, k + 1)}>↓</button>
                  </span>
                )}
              </li>
            ))}
          </ol>}
          <div style={row}>
            <span>{current.order.length > 1 ? "Leader's route" : 'Route'}: {current.turns?.length ? `${current.turns.length} ${current.order.length > 1 ? 'turn' : 'point'}${current.turns.length > 1 ? 's' : ''}` : 'straight'}</span>
            <button onClick={() => { setTool('turn'); close(); }} title="Click the field for each turn, in marching order; Esc when done">{current.order.length > 1 ? 'Add turns' : 'Add points'}</button>
            {!!current.turns?.length && <>
              <button onClick={() => setShow((s) => setFtlTurns(s, onSet, current.order[0], current.turns!.slice(0, -1)))}>Remove last {current.order.length > 1 ? 'turn' : 'point'}</button>
              <button onClick={() => setShow((s) => setFtlTurns(s, onSet, current.order[0], []))}>Straight route</button>
            </>}
          </div>
          {!!current.turns?.length && <div style={row}>
            <label title="Round the corners: a curve that passes through every turn"><input type="checkbox" checked={!!current.smooth}
              onChange={(e) => setShow((s) => setFtlSmooth(s, onSet, current.order[0], e.target.checked))} /> Smooth (a curve through the {current.order.length > 1 ? 'turns' : 'points'})</label>
          </div>}
          {current.order.length > 1 && <div style={row}>
            <span>Counter-march</span>
            <button onClick={() => cm(current.order, 'left')} title="The leader turns left into the next lane and marches back past the file">Turn left</button>
            <button onClick={() => cm(current.order, 'right')} title="The leader turns right into the next lane and marches back past the file">Turn right</button>
          </div>}
          {cmNote && <p role="alert" style={{ ...help, color: 'var(--danger)', opacity: 1 }}>{cmNote}</p>}
          <p style={help}>{current.order.length > 1
            ? 'Move the leader to its end spot; the others follow its trail. For a route with corners, Add turns and click each turn on the field. Picking a new leader re-chains the order from it and starts a straight route.'
            : 'Drag the performer to their end spot. Add points and click the field at each point they march through; drag a point to move it. Smooth makes a curve through them. Straight goes back to a straight line.'}</p>
        </>
      )}
    </>
  );
}

/** The move into the current set: delayed step-offs, turning moves, and performers who come too close. */
function MovePanel({ show, setShow, onSet, ids, setSelected }: ToolbarProps & { ids: string[] }) {
  const set = show.sets[onSet], n = set.counts;
  const name = (id: string) => label(show, show.performers.find((x) => x.id === id)!);
  const timings = ids.map((id) => timingOf(set, id));
  const same = timings.length > 0 && timings.every((x) => x.wait === timings[0].wait && x.move === timings[0].move);
  const [wait, setWait] = useState(same ? timings[0].wait : 0);
  const [move, setMove] = useState(same ? timings[0].move : n);
  const inFtl = ids.some((id) => set.ftl?.some((g) => g.order.includes(id)));
  const group = set.turning?.find((g) => g.length === ids.length && g.every((id) => ids.includes(id)));
  const fit = ids.length > 1 ? groupTurn(show, onSet, ids) : null;
  const [turnNote, setTurnNote] = useState('');
  const long = !!group && group.every((id) => set.longWay?.includes(id));
  const half = ids.filter((id) => set.halfTime?.includes(id)).length;
  const checked = useSettled(show); // the close-call check waits for the end of a drag
  const here = new Set(show.performers.map((x) => x.id));
  const calls = (onSet > 0 && checked.sets[onSet] ? closeCallsMemo(checked, onSet) : []).filter((c) => here.has(c.a) && here.has(c.b));
  const w = Math.min(Math.max(0, wait), n - 1), m = Math.min(Math.max(1, move), n - w);
  return (
    <>
      <strong style={{ fontSize: 13 }}>Move into set {set.name} · {n} counts</strong>
      {ids.length > 0 && <>
        <strong style={{ fontSize: 12, opacity: 0.8, marginTop: 6 }}>Step-off</strong>
        <div style={{ ...row, marginTop: 0 }}>
          Hold <NumberField aria-label="Counts to hold before stepping off" min={0} max={n - 1} integer value={wait} style={{ width: 48 }} onValue={setWait} />
          then move <NumberField aria-label="Counts to move" min={1} max={n} integer value={move} style={{ width: 48 }} onValue={setMove} />
          <button className="primary" onClick={() => setShow((s) => setTiming(s, onSet, ids, w, m))}>Apply</button>
        </div>
        <p style={help}>
          {same ? (timings[0].move === n ? 'Now: they move all the counts.' : `Now: hold ${timings[0].wait}, move ${timings[0].move}${n - timings[0].wait - timings[0].move ? `, hold ${n - timings[0].wait - timings[0].move}` : ''}.`) : 'Now: different step-offs.'}
          {' '}With these numbers: step off on count {w + 1}{n - w - m ? `, arrive on count ${w + m}, and hold ${n - w - m}` : ''}.
        </p>
        {!(same && timings[0].move === n) && <div style={{ ...row, marginTop: 0 }}>
          <button onClick={() => { setShow((s) => setTiming(s, onSet, ids, 0, n)); setWait(0); setMove(n); }}>Move all counts</button>
        </div>}
        <label style={{ ...row, marginTop: 6 }} title="A step every other count: half as many steps, each twice as long. The step size, warnings, and phones use the half-time step.">
          <input type="checkbox" checked={half === ids.length} ref={(el) => { if (el) el.indeterminate = half > 0 && half < ids.length; }}
            onChange={(e) => setShow((s) => setHalfTime(s, onSet, ids, e.target.checked))} />
          Half time{half > 0 && half < ids.length ? ` (${half} of ${ids.length} now)` : ''}
        </label>
        {ids.length > 1 && <>
          <strong style={{ fontSize: 12, opacity: 0.8, marginTop: 6 }}>Route</strong>
          {inFtl ? <p style={{ ...help, marginTop: 0 }}>Some of these are on a follow-the-leader or custom path (see Path), which keeps its own route.</p>
            : group ? <div style={{ ...row, marginTop: 0 }}>
              <span>Turning {fit ? `${Math.round(Math.abs(fit.angle) * 180 / Math.PI)}° ${fit.angle > 0 ? 'counterclockwise' : 'clockwise'}` : '(they no longer turn)'}</span>
              {fit && <button onClick={() => setShow((s) => setLongWay(s, onSet, ids, !long))}
                title={long ? 'Turn the short way, the direction that fits their old and new spots best' : 'The same end spots, swung the other direction, past half a turn'}>{long ? 'Short way around' : 'Long way around'}</button>}
              <button onClick={() => setShow((s) => setTurning(s, onSet, ids, false))}>Straight instead</button>
            </div>
            : <div style={{ ...row, marginTop: 0 }}>
              <button onClick={() => { if (!fit) { setTurnNote(`They don't turn between set ${show.sets[onSet - 1].name} and set ${set.name}. Rotate them first (Rotate and scale, or the knob).`); return; } setTurnNote(''); setShow((s) => setTurning(s, onSet, ids, true)); }}
                title="March arcs around the turn that takes them from their old spots to their new ones, instead of straight lines">Turn as a group</button>
              {fit && <span style={{ fontSize: 12, opacity: 0.75 }}>{Math.round(Math.abs(fit.angle) * 180 / Math.PI)}° {fit.angle > 0 ? 'counterclockwise' : 'clockwise'}</span>}
            </div>}
          {turnNote && <p role="alert" style={{ ...help, color: 'var(--danger)', opacity: 1 }}>{turnNote}</p>}
          {!inFtl && <p style={help}>To counter-march a file, open <strong>Path</strong>, click <strong>Follow the leader</strong>, then <strong>Turn left</strong> or <strong>Turn right</strong>.</p>}
        </>}
      </>}
      <strong style={{ fontSize: 12, opacity: 0.8, marginTop: 6 }}>Too close</strong>
      {!calls.length ? <p style={{ ...help, marginTop: 0 }}>No one comes within a step of anyone else in this move.</p> : <>
        <ul aria-label="Performers who come too close" style={{ margin: 0, paddingLeft: 18, maxHeight: 160, overflowY: 'auto' }}>
          {calls.slice(0, 20).map((c) => (
            <li key={`${c.a} ${c.b}`} style={{ marginBottom: 2 }}>
              {name(c.a)} and {name(c.b)}: {Math.round(c.d * 10) / 10} steps, count {c.count}{' '}
              <button onClick={() => setSelected(new Set([c.a, c.b]))}>Select</button>
            </li>
          ))}
        </ul>
        {calls.length > 20 && <p style={help}>And {calls.length - 20} more pairs.</p>}
      </>}
    </>
  );
}

/** A new section, made in the Add menu (Create New Section): name and letter, then it's the section being placed. */
function NewSection({ show, setShow, setSection, setTool, close }: ToolbarProps & { close: () => void }) {
  const [open, setOpen] = useState(false); // the name and letter boxes only after Create New Section (Jason)
  const [name, setName] = useState(''), [letter, setLetter] = useState('');
  const problem = letter.trim() ? letterProblem(show.sections, letter) : null; // a letter belongs to one section
  const add = () => {
    if (!name.trim() || !letter.trim() || problem) return;
    const id = newId('s');
    setShow((sh) => ({ ...sh, sections: [...sh.sections, { id, name: name.trim(), letter: letter.trim() }] }));
    setSection(id); setTool('add'); close();
  };
  if (!open) return <button onClick={() => setOpen(true)} style={{ marginTop: 6 }}>Create New Section</button>;
  return (
    <>
      <strong style={{ fontSize: 12, opacity: 0.8, marginTop: 6 }}>New section</strong>
      <div style={{ ...row, marginTop: 0 }}>
        <input aria-label="New section's name" placeholder="Name (Drum Major)" value={name} autoFocus maxLength={60} style={{ flex: 1, minWidth: 110 }}
          onChange={(e) => setName(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') add(); }} />
        <input aria-label="New section's letter" placeholder="Letter" value={letter} maxLength={MAX_LETTER} aria-invalid={!!problem} style={{ width: 56, textAlign: 'center' }}
          onChange={(e) => setLetter(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') add(); }} />
        <button onClick={add} disabled={!name.trim() || !letter.trim() || !!problem}>Add</button>
      </div>
      {problem && <p role="alert" style={{ ...help, color: 'var(--danger)', opacity: 1 }}>{problem}</p>}
    </>
  );
}

/** Add ▾: performers (pick a section, or make one), a prop in the middle of the field, or a set. */

function AddPanel(p: ToolbarProps & { close: () => void; addSet: (at: number | null) => void; addProp: () => void }) {
  const { show, close } = p;
  const [at, setCount] = useState<number | null>(null);
  const addSet = () => { p.addSet(at); setCount(null); close(); };
  const prop = () => { p.addProp(); close(); };
  const props = show.props ?? [];
  return <>
    <div style={row}>
      <button onClick={addSet} title="A new set after this one, or at the count you type">Set</button>
      <label>at count <NumberField min={1} integer aria-label="At count" value={at ?? ''} placeholder="next" style={{ width: 56 }}
        onValue={(n) => setCount(n)} /></label>
    </div>
    <p style={help}>With no count, the new set goes right after this one (or where you clicked on the timeline).</p>
    <hr style={{ width: '100%', border: 0, borderTop: '1px solid var(--line)', margin: '8px 0 2px' }} />
    <strong style={{ fontSize: 12, opacity: 0.8 }}>Performers: which section?</strong>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4 }}>{/* two columns, so Prop stays in reach under a long list (Jason) */}
      {show.sections.map((s) => (
        <button key={s.id} role="menuitemradio" aria-checked={p.tool === 'add' && p.section === s.id} title={`${s.letter} · ${s.name}`}
          style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', textAlign: 'left' }}
          onClick={() => { p.setSection(s.id); p.setTool('add'); close(); }}>{s.letter} · {s.name}</button>
      ))}
    </div>
    <NewSection {...p} close={close} />
    <p style={help}>Then click the field to place each one. Sections are renamed, recolored, and deleted in the sidebar.</p>
    <hr style={{ width: '100%', border: 0, borderTop: '1px solid var(--line)', margin: '8px 0 2px' }} />
    <button onClick={prop} disabled={props.length >= MAX_PROPS} title="An 8 by 8 step square in the middle of the field: drag it into place, and size it in the sidebar">Prop</button>
  </>;
}

/** One Delete for whatever is selected: performers, a prop, or markup; with nothing selected, the set you're on. */
function DeleteButton(p: ToolbarProps) {
  const { show, setShow, selected, onSet } = p;
  const ids = [...selected];
  let what: string, run: (() => void) | null, short = ''; // short: what the button names, so it's clear before the click
  if (ids.length) {
    what = `the ${ids.length === 1 ? 'selected performer' : `${ids.length} selected performers`} from the whole show`;
    short = ids.length === 1 ? label(show, show.performers.find((x) => x.id === ids[0])!) : String(ids.length); // "Delete N3", "Delete 18": the tooltip says the rest
    run = () => void confirmDelete(show, ids).then((yes) => { if (yes) { setShow((s) => removePerformers(s, new Set(ids))); p.setSelected(new Set()); } });
  } else if (p.selectedProp) {
    const name = show.props?.find((x) => x.id === p.selectedProp)?.name ?? 'prop';
    what = `the prop "${name}"`;
    short = 'prop';
    run = () => { setShow((s) => removeProp(s, p.selectedProp!)); p.setSelectedProp(null); };
  } else if (p.selectedMark && onSet >= 0) {
    what = 'the selected markup';
    short = 'markup';
    run = () => { setShow((s) => setMarks(s, onSet, (ms) => ms.filter((m) => m.id !== p.selectedMark))); p.setSelectedMark(null); };
  } else { // nothing picked: greyed out, but in its place (a set is deleted from the sidebar, beside its name)
    what = ''; run = null;
  }
  return <button disabled={!run} className="danger" onClick={() => run?.()} title={run ? `Delete ${what} (Delete key)` : 'Delete: select performers, a prop, or markup first'}
    aria-label={run ? `Delete ${what}` : 'Delete'} style={{ maxWidth: 190, overflow: 'hidden', textOverflow: 'ellipsis' }}><IconTrash />Delete{short && <span className="tb-long-sm"> {short}</span>}</button>;
}
