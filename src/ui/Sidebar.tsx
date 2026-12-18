import { clearStartingSections, hasOwnStartingSections, saveStartingSections } from './startingSections';
import { askConfirm } from './ConfirmDialog';
import { big } from './layout';
import { PREVIEW } from '../perform/Perform';
import { Fragment, useEffect, useRef, useState } from 'react';
import { FIELD } from './palette';
import { RosterImport } from './RosterImport';
import { putAudio } from './audioStore';
import { IconFlag, IconGrip, IconReview, IconSelect, IconShow } from './icons';
import { selectionLine } from './selectionLine';
import { Menu, ShapeInfo } from './Toolbar';
import { whoMoves, type SpacingMode, type SpacingSession } from '../engine/spacing';
import { Movements, SetControls } from './Timeline';
import { STEP_TEXT } from '../field/drawField';
import { fmtStep, halfTime } from './format';
import { STEP_LIMIT, STEP_IN, HASHES, distance, fieldDepth, readout, type HashPreset } from '../engine/coords';
import type { Shape, ShapeKind } from '../engine/shapes';
import {
  fieldOf, movementOfSet, movementStarts, addProp, removeSet, setStarts, newPropSpot, MAX_PROPS, placeProp, removeProp, updateProp, propShape, shapePatch, triangleSides, triangleFromSides, MAX_PROP_SIZE, type PropShape, MAX_NAME, tooBigForBackup, scoreOrder, setCue, setMarks, setNames, setNote, label, locate, newId, moveToSection, removeSection, duplicateLetters, letterProblem, MAX_LETTER, renumberSection, placeInSet, positionsAt, xFrom, yFrom, moveSteps, timingOf,
  growSection, removePerformers, carriesInto,
  type FrontDir, type FrontRef, type Section, type Show, type SideDir,
} from '../engine/show';
import { NumberField } from './NumberField';
import { GroupPicker, GroupsEditor, lookOf } from './Groups';

export type Tool = 'select' | 'add' | 'text' | 'arrow' | 'draw' | 'turn'; // turn: click to add an FTL leader's turning points
export type Snap = 1 | 0.5 | 0.25 | 0;
/** The inspector's tabs (like FileMaker's): what the set is, what's selected, the whole show, and its problems. */
export type SideTab = 'set' | 'select' | 'show' | 'review';

interface Props {
  adding: boolean; // taps add to the selection (Add to selection, for touch screens)
  thisSetOnly: boolean; setThisSetOnly: (on: boolean) => void; // edits to a set don't carry into later holds
  onSwap: () => void; // two selected performers trade spots
  spacing: SpacingSession | null; onSpacing: () => void; spacingMode: (m: SpacingMode) => void; endSpacing: () => void; // Adjust spacing (close a hole)
  onSetsList: () => void; // every set in one table
  lassoOn: boolean; setLassoOn: (on: boolean) => void; // dragging on open field draws a lasso (Option/Alt-drag without a keyboard)
  setAdding: (b: boolean) => void;
  show: Show;
  setShow: (f: (s: Show) => Show) => void;
  t: number;
  setT: (t: number) => void;
  onSet: number;
  selected: Set<string>;
  setSelected: (s: Set<string>) => void;
  tool: Tool;
  setTool: (t: Tool) => void;
  section: string;
  setSection: (id: string) => void;
  snap: Snap;
  setSnap: (s: Snap) => void;
  starts: number[];
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onFit: () => void;
  selectedMark: string | null;
  setSelectedMark: (id: string | null) => void;
  shape: Shape | null;
  startShape: (k: ShapeKind) => void;
  updateShape: (patch: Partial<Shape>) => void;
  endShape: () => void;
  clip: number; // how many performers' spots are copied
  onCopy: () => void;
  onPaste: () => void;
  selectedProp: string | null;
  setSelectedProp: (id: string | null) => void;
  onTrace: () => void; // a tracing picture was added
  traceAsk?: number; // bumped by the Shape menu's link: open Picture to trace and scroll to it
  tab: SideTab; setTab: (t: SideTab) => void; // the app switches tabs too: Review in the top bar, a shape's options, Picture to trace
  review: React.ReactNode; issueCount: number;
  shapePanel: React.ReactNode; // the shape being edited (its options), at the top of the Select tab // the Review tab's panel, and the problems still to check (its badge)
  look: Record<string, 'dim' | 'hide'>; // sections dimmed or hidden in the editor
  setLook: (l: Record<string, 'dim' | 'hide'>) => void;
}

const LINES = [50, 45, 40, 35, 30, 25, 20, 15, 10, 5, 0];
const box: React.CSSProperties = { borderTop: '1px solid var(--line)', padding: '10px 0' };
const row: React.CSSProperties = { display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap', marginTop: 6 };

/** This set only, and what an edit here would carry into: "Moving them here also moves them in sets 8–9". */
function ThisSetOnly({ show, cur, ids, on, setOn, mid }: { show: Show; cur: number; ids: string[]; on: boolean; setOn: (on: boolean) => void; mid: boolean }) {
  const into = mid ? null : carriesInto(show, cur, ids), sets = into && (into[0] === into[1] ? `set ${show.sets[into[0]].name}` : `sets ${show.sets[into[0]].name}–${show.sets[into[1]].name}`);
  return (
    <div style={{ marginTop: 6 }}>
      <label title="While on, moving performers or props in this set doesn't move them in later sets where they hold the same spot">
        <input type="checkbox" checked={on} onChange={(e) => setOn(e.target.checked)} /> This set only
      </label>
      {sets && <span style={{ display: 'block', fontSize: 12, opacity: 0.8 }}>
        {on ? `Changes stay in set ${show.sets[cur].name}; ${sets} ${into![0] === into![1] ? 'keeps its' : 'keep their'} spots.` : `Changes here carry into ${sets}, where they hold.`}
      </span>}
    </div>
  );
}

export function Sidebar(p: Props) {
  const { show, setShow, onSet, selected } = p;
  const [selOpen, setSelOpen] = useState(false); // the Selection tools while shaping
  const cur = onSet >= 0 ? onSet : locate(show, p.t).to;
  const one = selected.size === 1 ? show.performers.find((x) => selected.has(x.id)) : undefined;
  const ids = [...selected];

  const selectionPanel = (
      <section style={box}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <strong>Selection</strong>
          <span style={{ display: 'flex', gap: 6 }}>
            <button aria-pressed={p.lassoOn} onClick={() => p.setLassoOn(!p.lassoOn)} title="While on, dragging on open field draws a freeform outline and selects everyone inside it (like Option/Alt-drag)">Lasso</button>
            <button aria-pressed={p.adding} onClick={() => p.setAdding(!p.adding)} title="While on, tapping or boxing performers adds to the selection (like shift-click)">Add to selection</button>
          </span>
        </div>
        {selected.size === 2 && (() => {
          const [x, y] = ids.map((id) => show.performers.find((q) => q.id === id)!), pos = onSet >= 0 ? show.sets[onSet].pos : positionsAt(show, p.t);
          const d = Math.round(distance(pos[x.id], pos[y.id]) * 4) / 4; // quarter steps, like the coordinates
          return <div style={{ ...row, justifyContent: 'space-between' }}>
            <span>{label(show, x)} to {label(show, y)}: {d} step{d === 1 ? '' : 's'} apart</span>
            {onSet >= 0 && <button onClick={p.onSwap} title={`${label(show, x)} and ${label(show, y)} trade spots in this set`}>Swap spots</button>}
          </div>;
        })()}
        {onSet >= 0 && selected.size >= 3 && !p.shape && !p.spacing && <div style={row}>
          <button onClick={p.onSpacing} title="Close a hole in this line, curve, or circle">Adjust spacing</button>
        </div>}
        <ThisSetOnly show={show} cur={cur} ids={ids} on={p.thisSetOnly} setOn={p.setThisSetOnly} mid={onSet < 0} />
        <div style={row}>
          <button onClick={() => p.setSelected(new Set(show.performers.filter((x) => !lookOf(p.look, x)).map((x) => x.id)))} disabled={!show.performers.length} title="Select every performer you can see (⌘A / Ctrl+A)">Select all</button>
          <select aria-label="Select a section" value="" disabled={!show.performers.length}
            onChange={(e) => { const sec = e.target.value; if (sec) p.setSelected(new Set(show.performers.filter((x) => x.section === sec).map((x) => x.id))); }}>
            <option value="" disabled>Select a section…</option>
            {show.sections.filter((s) => !p.look[s.id] && show.performers.some((x) => x.section === s.id)).map((s) => <option key={s.id} value={s.id}>{s.letter} · {s.name}</option>)}
          </select>
        </div>
        <GroupPicker show={show} setShow={setShow} selected={selected} setSelected={p.setSelected} look={p.look} adding={p.adding} />
        <div style={row}>
          <button onClick={p.onCopy} disabled={!(selected.size && onSet >= 0)} title="Copy the selected performers' spots in this set (⌘C / Ctrl+C)">Copy spots</button>
          <button onClick={p.onPaste} disabled={!(p.clip && onSet >= 0)} title="Put the copied performers on the copied spots in this set (⌘V / Ctrl+V)">Paste spots{p.clip ? ` (${p.clip})` : ''}</button>
          {one && <button onClick={() => { location.hash = `${PREVIEW}=${encodeURIComponent(one.id)}`; }} title={`See this show the way ${label(show, one)} sees it on a phone`}>Performer view</button>}
        </div>
        {onSet < 0 && <p style={{ color: 'var(--warn)', margin: '6px 0 0' }}>Mid-move: you can select, but scrub to a set to move or add.</p>}
        {one && (
          <label style={{ display: 'block', marginTop: 8 }}>Name
              <input aria-label="Performer's name" value={one.name ?? ''} placeholder={`Who marches ${label(show, one)}?`} maxLength={MAX_NAME}
                style={{ display: 'block', width: '100%', boxSizing: 'border-box', marginTop: 2 }}
                onChange={(e) => setShow((s) => setNames(s, { [one.id]: e.target.value }))} />
          </label>
        )}
        {selected.size > 0 && (() => {
          const secs = new Set(show.performers.filter((x) => selected.has(x.id)).map((x) => x.section));
          return (
            <label style={{ display: 'block', marginTop: 8 }} title="Moves them into that section for the whole show; they're numbered after its current members">Section{' '}
              <select aria-label="Section of selected performers" value={secs.size === 1 ? [...secs][0] : ''}
                onChange={(e) => e.target.value && setShow((s) => moveToSection(s, [...selected], e.target.value))}>
                {secs.size > 1 && <option value="" disabled>Mixed</option>}
                {show.sections.map((s) => <option key={s.id} value={s.id}>{s.letter} · {s.name}</option>)}
              </select>
            </label>
          );
        })()}
        {selected.size > 0 && onSet >= 0 && (() => {
          const cues = ids.map((id) => show.sets[onSet].cues?.[id] ?? '');
          const same = cues.every((c) => c === cues[0]);
          return (
            <>
              <label style={{ display: 'block', marginTop: 8 }}>Performer notes
                <input aria-label="Performer notes" aria-describedby="performer-help" value={same ? cues[0] : ''} placeholder={same ? 'e.g. Slide L, horns 45' : '(different notes)'}
                  style={{ display: 'block', width: '100%', boxSizing: 'border-box', marginTop: 2 }}
                  onChange={(e) => setShow((s) => setCue(s, onSet, ids, e.target.value))} />
              </label>
              <span id="performer-help" style={{ display: 'block', fontSize: 12, opacity: 0.75, marginTop: 2 }}>
                Only for the {ids.length === 1 ? 'selected performer' : `${ids.length} selected performers`}: printed on their dot sheets under set {show.sets[onSet].name}.
              </span>
            </>
          );
        })()}
        {p.selectedMark && onSet >= 0 && (() => {
          const m = show.sets[onSet].marks?.find((x) => x.id === p.selectedMark);
          if (!m) return null;
          return (
            <fieldset style={{ marginTop: 10, border: '1px solid var(--line)' }}>
              <legend>{m.kind === 'text' ? 'Note' : m.kind === 'arrow' ? 'Arrow' : 'Drawing'}</legend>
              {m.kind === 'text' && (
                <input key={m.id} aria-label="Note text" value={m.text} placeholder="Type the note"
                  ref={(el) => { if (el && !m.text && document.activeElement !== el) el.focus(); }}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === 'Escape') { e.currentTarget.blur(); p.setSelectedMark(null); if (e.key === 'Escape') p.setTool('select'); } }} // Enter: done with this note; Esc: done with notes
                  style={{ width: '100%', boxSizing: 'border-box' }}
                  onChange={(e) => setShow((s) => setMarks(s, onSet, (ms) => ms.map((x) => (x.id === m.id && x.kind === 'text' ? { ...x, text: e.target.value } : x))))} />
              )}
              <div style={row}>
                <button onClick={() => { setShow((s) => setMarks(s, onSet, (ms) => ms.filter((x) => x.id !== m.id))); p.setSelectedMark(null); }}>Delete</button>
                <span style={{ fontSize: 12, opacity: 0.75 }}>Drag it on the field to move it.</span>
              </div>
            </fieldset>
          );
        })()}
        {one && (
          <>
            {onSet < 0 && (
              <p style={{ margin: '8px 0 4px' }}>
                <strong>{label(show, one)}</strong> at count {Math.round(locate(show, p.t).count * 100) / 100} of move into set {show.sets[cur].name}:<br />
                {readout(positionsAt(show, p.t)[one.id], fieldOf(show))}
              </p>
            )}
            {onSet >= 0 && (
              <p style={{ margin: '8px 0 4px' }}>
                <strong>{label(show, one)}</strong> on set {show.sets[onSet].name}:<br />{readout(show.sets[onSet].pos[one.id], fieldOf(show))}
              </p>
            )}
            {onSet >= 0 && !show.surface && <CoordEntry onPlace={(x, y) => setShow((s) => placeInSet(s, onSet, { [one.id]: { x, y: y(s.hash) } }))} />}
            <StepLine show={show} i={cur} id={one.id} />
            <details style={{ margin: '4px 0 0' }}>
              <summary>All sets</summary>
              <ol style={{ margin: '4px 0 0', paddingLeft: 18 }}>
                {show.sets.map((s, i) => (
                  <li key={s.id} value={Number(s.name) || undefined} style={{ fontWeight: i === onSet ? 700 : 400, marginBottom: 2 }}>
                    {readout(s.pos[one.id], fieldOf(show))}
                  </li>
                ))}
              </ol>
            </details>
          </>
        )}
      </section>
  );

  const set = show.sets[cur], mid = onSet < 0;
  const mark = onSet >= 0 ? set.marks?.find((m) => m.id === p.selectedMark) : undefined;
  const prop = show.props?.find((x) => x.id === p.selectedProp);
  const mv = movementOfSet(show, cur), mvAt = mv ? movementStarts(show)[show.movements!.indexOf(mv)] : 0;
  const [mvAsk, setMvAsk] = useState(0);
  const TABS: [SideTab, string, (q: { on?: boolean }) => React.ReactNode][] = [['set', 'Set', IconFlag], ['select', 'Select', IconSelect], ['show', 'Show', IconShow], ['review', 'Review', IconReview]];
  const one1: React.CSSProperties = { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }; // one line that never grows: the tabs below never move
  const sel = selectionLine(show, selected, mark, prop?.name);
  return (
    <aside style={{ width: '100%', fontSize: 14, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
      {/* Always here, whatever the tab: where you are and what you've picked. */}
      <div style={{ padding: '8px 14px', background: 'var(--surface)', borderBottom: '1px solid var(--line)', display: 'grid', gap: 2 }}>
        <button onClick={() => p.setTab('set')} title="The set you're on: its counts, measures, tempo, and notes are in the Set tab"
          style={{ ...one1, all: 'unset', cursor: 'pointer', ...one1, fontWeight: 600 }}>
          {mid ? `Moving into set ${set.name}, count ${Math.floor(locate(show, p.t).count)} of ${set.counts}` : `Set ${set.name}`}
          {!mid && <span style={{ fontWeight: 400 }}>{cur ? ` · ${set.counts} counts` : ''}{set.measures ? ` · m. ${set.measures}` : ''}{p.thisSetOnly ? ' · this set only' : ''}</span>}
        </button>
        <span title={selectionLine(show, selected, mark, prop?.name, Infinity)} style={{ ...one1, color: selected.size || mark || prop ? 'var(--text)' : 'var(--hint)' }}>{sel}</span>
      </div>
      <div role="tablist" aria-label="Inspector" onKeyDown={(e) => {
        // Arrows move between the tabs (the usual tab keys), not the playhead or the selected performers behind them.
        const n = TABS.length, at = TABS.findIndex((x) => x[0] === p.tab);
        const i = { ArrowRight: (at + 1) % n, ArrowLeft: (at + n - 1) % n, Home: 0, End: n - 1 }[e.key];
        if (i === undefined) return;
        e.preventDefault();
        p.setTab(TABS[i][0]);
        (e.currentTarget.children[i] as HTMLElement).focus();
      }} style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', borderBottom: '1px solid var(--line)' }}>
        {TABS.map(([id, name, Icon]) => {
          const on = p.tab === id;
          return (
            <button key={id} role="tab" aria-selected={on} tabIndex={on ? 0 : -1} onClick={() => p.setTab(id)}
              style={{ all: 'unset', cursor: 'pointer', position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, padding: '7px 0 5px', fontSize: 12,
                color: on ? 'var(--text)' : 'var(--hint)', fontWeight: on ? 600 : 400, boxShadow: on ? 'inset 0 -3px 0 var(--gold)' : 'none' }}>
              <span style={{ fontSize: 16, color: on ? 'var(--gold)' : undefined }}><Icon on={on} /></span>{name}
              {id === 'review' && p.issueCount > 0 && <span aria-label={`${p.issueCount} to check`} style={{ position: 'absolute', top: 3, right: 'calc(50% - 22px)', minWidth: 16, padding: '0 4px', boxSizing: 'border-box',
                borderRadius: 8, background: 'var(--danger)', color: 'var(--white)', fontSize: 10, lineHeight: '15px', textAlign: 'center' }}>{p.issueCount}</span>}
            </button>
          );
        })}
      </div>
      <div role="tabpanel" aria-label={TABS.find((x) => x[0] === p.tab)![1]} style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: p.tab === 'review' ? 0 : '0 14px', display: 'flex', flexDirection: 'column' }}>
        {p.tab === 'set' && <>
          <section style={{ ...box, borderTop: 'none' }} aria-label={`Set ${set.name}`}>
            <SetControls show={show} setShow={setShow} t={p.t} setT={p.setT} />
            {mv && <button onClick={() => { p.setTab('show'); setMvAsk((n) => n + 1); }} title="Movements are in the Show tab" style={{ all: 'unset', cursor: 'pointer', display: 'block', marginTop: 12 }}>
              In <strong>{mv.name}</strong> (counts {mvAt + 1} to {mvAt + mv.counts})</button>}
            <label style={{ display: 'block', marginTop: 12, fontWeight: 600 }}>Ensemble notes
              <textarea className="set-notes" aria-label="Ensemble notes" value={set.note ?? ''} rows={2} placeholder="Printed under this set's drill chart"
                style={{ display: 'block', width: '100%', boxSizing: 'border-box', marginTop: 6, font: 'inherit', fontWeight: 400 }}
                onChange={(e) => setShow((s) => setNote(s, cur, e.target.value))} />
            </label>
            <button onClick={p.onSetsList} title="Every set in one table: counts, measures, tempo, biggest step, warnings, and notes" style={{ marginTop: 10, width: '100%' }}>Sets list…</button>
          </section>
          {/* Kept apart, at the bottom: not where an everyday button would be. */}
          {onSet >= 0 && show.sets.length > 1 && <div style={{ ...row, marginTop: 'auto', padding: '10px 0', borderTop: '1px solid var(--line)' }}>
            <button className="danger" onClick={async () => {
              const name = show.sets[onSet].name, at = onSet, starts = setStarts(show);
              if (!await askConfirm({ title: `Delete set ${name}?`, text: 'Performers will move straight from the set before it to the set after it. Undo brings it back.', ok: `Delete set ${name}`, danger: true })) return;
              setShow((s) => removeSet(s, at)); p.setT(starts[Math.max(0, at - 1)]);
            }} title={`Delete set ${show.sets[onSet].name} (Undo brings it back)`}>Delete set {show.sets[onSet].name}…</button>
          </div>}
        </>}
        {p.tab === 'select' && <div style={{ marginTop: -1 }}>
          {p.shape && <section style={box} aria-label={`Shape: ${p.shape.kind}`}><strong>Shape</strong>{p.shapePanel}</section>}
          {p.spacing && <SpacingPanel show={show} s={p.spacing} setMode={p.spacingMode} end={p.endSpacing} />}
          {/* While shaping, the selection's other tools fold away so the shape's own controls come first (Hermes review,
              2026-12-09). One click opens them; they're back as usual after Done. */}
          {p.shape ? <details open={selOpen} onToggle={(e) => setSelOpen(e.currentTarget.open)} style={{ margin: '8px 0' }}>
            <summary style={{ fontWeight: 600 }}>Selection tools</summary>{selectionPanel}</details> : selectionPanel}
        </div>}
        {/* Hidden, not unmounted: open sections and drafts stay as they were when you come back. */}
        <div style={{ display: p.tab === 'show' ? 'contents' : 'none' }}>
          <div style={{ marginTop: -1 }}>
            <Movements show={show} setShow={setShow} ask={mvAsk} />
            <SectionsEditor show={show} setShow={setShow} cur={cur} look={p.look} setLook={p.setLook} selected={p.selected} setSelected={p.setSelected} />
            <GroupsEditor show={show} setShow={setShow} selected={p.selected} look={p.look} setLook={p.setLook} />
            <PropsEditor show={show} setShow={setShow} onSet={onSet} selected={p.selectedProp} setSelected={p.setSelectedProp} />
            <TraceEditor show={show} setShow={setShow} onTrace={p.onTrace} ask={p.traceAsk} />
            <Roster show={show} setShow={setShow} selected={selected} setSelected={p.setSelected} />
          </div>
        </div>
        {p.tab === 'review' && p.review}
      </div>
    </aside>
  );
}

/** Who marches each dot. Click a label to select that performer on the field. */
function Roster({ show, setShow, selected, setSelected }: { show: Show; setShow: Props['setShow']; selected: Set<string>; setSelected: (s: Set<string>) => void }) {
  const order = new Map(show.sections.map((s, i) => [s.id, i]));
  const rows = [...show.performers].sort((a, b) => (order.get(a.section) ?? 0) - (order.get(b.section) ?? 0) || a.number - b.number);
  const named = show.performers.filter((x) => x.name).length;
  const [importing, setImporting] = useState(false);
  return (
    <details style={box}>
      <summary><strong>Roster</strong> <span style={{ fontSize: 12, opacity: 0.7 }}>({named} of {show.performers.length} named)</span></summary>
      <p style={{ margin: '6px 0 0', fontSize: 12, opacity: 0.75 }}>
        Who marches each dot. Names are saved with the show and in encrypted hosted links, but not in plain share links.
      </p>
      <button onClick={() => setImporting(true)} style={{ marginTop: 6 }} title="Paste a list from Excel or load a CSV: names, instruments, dot codes">Import a list…</button>
      {importing && <RosterImport show={show} setShow={setShow} onClose={() => setImporting(false)} />}
      {!rows.length && <p style={{ margin: '6px 0 0', opacity: 0.7 }}>No performers yet.</p>}
      <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '4px 6px', alignItems: 'center', marginTop: 6 }}>
        {rows.map((x) => (
          <Fragment key={x.id}>
            <button onClick={() => setSelected(new Set([x.id]))} aria-pressed={selected.has(x.id)} title="Select this performer"
              style={{ padding: '0 6px', minWidth: 40, fontWeight: selected.has(x.id) ? 700 : 400 }}>{label(show, x)}</button>
            <input aria-label={`Name for ${label(show, x)}`} value={x.name ?? ''} maxLength={MAX_NAME} placeholder="(no one yet)"
              onChange={(e) => setShow((s) => setNames(s, { [x.id]: e.target.value }))} style={{ minWidth: 0 }} />
          </Fragment>
        ))}
      </div>
    </details>
  );
}

/** Type an exact coordinate, e.g. 2 steps outside the Side 2 45, 4 steps behind Front Hash. */
function CoordEntry({ onPlace }: { onPlace: (x: number, y: (h: HashPreset) => number) => void }) {
  const [side, setSide] = useState<1 | 2>(1);
  const [line, setLine] = useState(50);
  const [xs, setXs] = useState(0);
  const [xd, setXd] = useState<SideDir>('on');
  const [ref, setRef] = useState<FrontRef>('Front Hash');
  const [ys, setYs] = useState(0);
  const [yd, setYd] = useState<FrontDir>('on');
  return (
    // Open from the start, right under the performer's spot (Jason): writers type coordinates all the time. It still folds away.
    <details open style={{ marginTop: 4, marginBottom: 6 }}>
      <summary style={{ fontWeight: 600 }}>Place exactly (this set)</summary>
    <fieldset style={{ marginTop: 6, border: '1px solid var(--line)' }}>
      <div style={row}>
        <NumberField aria-label="Side-to-side steps" min={0} step={0.25} value={xs} onValue={setXs} style={{ width: 52 }} />
        <select aria-label="Inside or outside" value={xd} onChange={(e) => setXd(e.target.value as SideDir)}>
          <option value="on">on</option><option value="inside">inside</option><option value="outside">outside</option>
        </select>
        <select aria-label="Side" value={side} onChange={(e) => setSide(Number(e.target.value) as 1 | 2)} disabled={line === 50 && xd === 'on'}>
          <option value={1}>Side 1</option><option value={2}>Side 2</option>
        </select>
        <select aria-label="Yard line" value={line} onChange={(e) => setLine(Number(e.target.value))}>
          {LINES.map((l) => <option key={l} value={l}>{l === 0 ? 'Goal' : l}</option>)}
        </select>
      </div>
      <div style={row}>
        <NumberField aria-label="Front-to-back steps" min={0} step={0.25} value={ys} onValue={setYs} style={{ width: 52 }} />
        <select aria-label="In front or behind" value={yd} onChange={(e) => setYd(e.target.value as FrontDir)}>
          <option value="on">on</option><option value="in front of">in front of</option><option value="behind">behind</option>
        </select>
        <select aria-label="Reference" value={ref} onChange={(e) => setRef(e.target.value as FrontRef)}>
          {(['Front Sideline', 'Front Hash', 'Back Hash', 'Back Sideline'] as FrontRef[]).map((r) => <option key={r}>{r}</option>)}
        </select>
      </div>
      <div style={row}>
        <button onClick={() => onPlace(xFrom(side, line, xs, xd), (h) => yFrom(ref, ys, yd, h))}>Place</button>
      </div>
    </fieldset>
    </details>
  );
}

const abc = (a: string, b: string) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
const SORTS: [string, (l: Section[]) => Section[], string][] = [
  ['Score order', scoreOrder, 'Woodwinds, brass, battery, front ensemble, then guard; sections with other names go last'],
  ['By letter (A–Z)', (l) => [...l].sort((a, b) => abc(a.letter, b.letter)), "By each section's label letter: A, B, C…"],
  ['By name (A–Z)', (l) => [...l].sort((a, b) => abc(a.name, b.name)), 'Alphabetically by instrument: Alto Saxophone, Baritone, Bass Drum…'],
];

/**
 * A section's letter box. A letter belongs to one section (Jason, 2026-11-22): typing one that's taken (or nothing)
 * changes nothing, says why under the row, and the box goes back to the section's letter when you leave it.
 */
function LetterField({ show, i, setShow, onProblem, dup }: { show: Show; i: number; setShow: (f: (s: Show) => Show) => void; onProblem: (p: string | null) => void; dup: boolean }) {
  const s = show.sections[i];
  const [draft, setDraft] = useState<string | null>(null);
  const bad = draft !== null || dup;
  return <input aria-label={`Letter for ${s.name}`} value={draft ?? s.letter} maxLength={MAX_LETTER} aria-invalid={bad}
    style={{ width: 30, padding: '4px 2px', textAlign: 'center', borderColor: bad ? 'var(--danger)' : undefined }}
    onChange={(e) => {
      const v = e.target.value, problem = letterProblem(show.sections, v, i);
      if (problem) { setDraft(v); onProblem(`${problem}${v.trim() ? ' To swap two letters, give one a spare letter first.' : ''} ${s.name} keeps ${s.letter} until then.`); return; }
      setDraft(null); onProblem(null);
      setShow((sh) => ({ ...sh, sections: sh.sections.map((x, j) => (j === i ? { ...x, letter: v.trim() } : x)) }));
    }}
    onBlur={() => { setDraft(null); onProblem(null); }} />;
}

/** Rename, re-letter, add and delete sections. A letter belongs to one section; ones shared in older files are flagged. */
function SectionsEditor({ show, setShow, cur, look, setLook, selected, setSelected }: { show: Show; setShow: (f: (s: Show) => Show) => void; cur: number; look: Props['look']; setLook: Props['setLook']; selected: Set<string>; setSelected: (s: Set<string>) => void }) {
  const [editing, setEditing] = useState<string | null>(null); // the one row whose values are open to change
  // Show → Dim → Hide → Show: how a section is drawn in the editor while you write someone else's drill.
  const cycle = (id: string) => { const { [id]: was, ...rest } = look; setLook(was === 'hide' ? rest : { ...rest, [id]: was === 'dim' ? 'hide' : 'dim' }); };
  const faded = show.sections.filter((s) => look[s.id]).length;
  const [deleting, setDeleting] = useState<string | null>(null);
  const [renumbering, setRenumbering] = useState<string | null>(null);
  const [shrinking, setShrinking] = useState<{ id: string; to: number } | null>(null); // a smaller count typed: waiting for the drill writer to pick who goes
  const [own, setOwn] = useState(hasOwnStartingSections);
  const [startNote, setStartNote] = useState('');
  const [moveTo, setMoveTo] = useState('');
  const [letterNote, setLetterNote] = useState<{ id: string; text: string } | null>(null); // why a typed letter didn't take
  const dupes = duplicateLetters(show);
  const panel = useRef<HTMLDetailsElement>(null);
  useEffect(() => { if (dupes.size && panel.current) panel.current.open = true; }, [dupes.size]); // show a clash; never close on the user
  const count = (id: string) => show.performers.filter((p) => p.section === id).length;
  const edit = (i: number, patch: { letter?: string; name?: string; color?: string }) =>
    setShow((sh) => ({ ...sh, sections: sh.sections.map((x, j) => (j === i ? { ...x, ...patch } : x)) }));
  // Drag a row's grip to reorder: a gold line shows where it will land; one change (one undo) on release. Rows don't
  // move during the drag (moving the grabbed element in the page would drop the pointer).
  const [drag, setDrag] = useState<{ from: number; to: number; mids: number[] } | null>(null);
  const rowEls = useRef<(HTMLDivElement | null)[]>([]);
  const reorder = (from: number, to: number) => { if (from !== to) setShow((sh) => { const list = [...sh.sections]; list.splice(to, 0, ...list.splice(from, 1)); return { ...sh, sections: list }; }); };
  const landing = (i: number) => (!drag || drag.to === drag.from ? undefined
    : i === drag.to ? (drag.to < drag.from ? 'inset 0 3px 0 var(--gold)' : 'inset 0 -3px 0 var(--gold)') : undefined);
  return (
    <details style={box} ref={panel}>
      <summary><strong>Sections</strong> <span style={{ fontSize: 12, opacity: 0.7 }}>({show.sections.length}{faded ? `, ${faded} dimmed or hidden` : ''})</span></summary>
      <p style={{ margin: '6px 0 0', fontSize: 12, opacity: 0.75 }}>
        <strong>Show</strong>, <strong>Dim</strong>, <strong>Hide</strong>: this button on a row sets how a section is drawn in the editor while you write the others. Dimmed and hidden performers can't be picked. Printing and phones always show everyone.
        {faded > 0 && <> <button onClick={() => setLook({})} style={{ fontSize: 12 }}>Show all</button></>}
      </p>
      <p style={{ margin: '6px 0 0', fontSize: 12, opacity: 0.75 }}>
        <strong>Edit</strong> changes a section's letter, name, color, or how many are in it. The letter starts each label (A1, X1). For how many, type a bigger number to add players (they wait on the front sideline), or a smaller one and pick on the field who goes. To split a section, make a new one with Add ▾, Create New Section, then select its performers and change their Section.
      </p>
      {show.sections.map((s, i) => {
        const n = count(s.id), dup = dupes.has(s.letter.trim().toUpperCase()), last = show.sections.length - 1;
        return (
          <div key={s.id} ref={(el) => { rowEls.current[i] = el; }} style={{ boxShadow: landing(i), opacity: drag && drag.from === i && drag.to !== i ? 0.5 : 1 }}>
            <div style={{ ...row, flexWrap: 'nowrap' }}>
              <button aria-label={`Move ${s.name} (drag up or down, or use the arrow keys)`} title="Drag up or down to reorder" className="icon"
                style={{ cursor: drag ? 'grabbing' : 'grab', touchAction: 'none', padding: '4px 5px' }}
                onPointerDown={(e) => {
                  if (e.button !== 0) return;
                  e.currentTarget.setPointerCapture(e.pointerId);
                  setRenumbering(null); setDeleting(null);
                  // Each row's middle, in list order, as it stands when the drag starts.
                  const mids = show.sections.map((_, j) => { const r = rowEls.current[j]?.getBoundingClientRect(); return r ? r.top + r.height / 2 : 0; });
                  setDrag({ from: i, to: i, mids });
                }}
                onPointerMove={(e) => { if (drag) { const to = drag.mids.filter((m, j) => j !== drag.from && m < e.clientY).length; if (to !== drag.to) setDrag({ ...drag, to }); } }}
                onPointerUp={() => { if (drag) { reorder(drag.from, drag.to); setDrag(null); } }}
                onPointerCancel={() => setDrag(null)}
                onKeyDown={(e) => {
                  const to = e.key === 'ArrowUp' ? i - 1 : e.key === 'ArrowDown' ? i + 1 : -1;
                  if (to < 0 || to > last) return;
                  e.preventDefault(); reorder(i, to);
                  requestAnimationFrame(() => (rowEls.current[to]?.querySelector('button') as HTMLButtonElement | null)?.focus()); // keep moving it
                }}>
                <IconGrip />
              </button>
              <button aria-label={`${s.name}: ${look[s.id] === 'hide' ? 'hidden' : look[s.id] === 'dim' ? 'dimmed' : 'shown'} in the editor`} aria-pressed={!!look[s.id]} onClick={() => cycle(s.id)}
                title="How this section is drawn in the editor: Show, Dim, or Hide. Click to change." style={{ width: 44, flexShrink: 0, padding: '4px 0', fontSize: 12 }}>
                {look[s.id] === 'hide' ? 'Hide' : look[s.id] === 'dim' ? 'Dim' : 'Show'}</button>
              {/* The values are read here and changed under Edit, so a long name has the width of the row (and wraps if it must). */}
              <span style={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>
                {s.color && <span aria-hidden="true" style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 5, background: s.color, border: '1px solid var(--line-strong)', marginRight: 4 }} />}
                <strong style={{ color: dup ? 'var(--danger)' : undefined }}>{s.letter}</strong> {s.name} <span style={{ opacity: 0.7 }}>({n})</span>
              </span>
              <button aria-label={`${editing === s.id ? 'Done editing' : 'Edit'} section ${s.name}`} aria-expanded={editing === s.id} style={{ flexShrink: 0, fontSize: 12 }}
                onClick={() => { setEditing(editing === s.id ? null : s.id); setRenumbering(null); setDeleting(null); setLetterNote(null); }}>
                {editing === s.id ? 'Done' : 'Edit'}</button>
            </div>
            {editing === s.id && (
              <div style={{ background: 'var(--surface)', padding: 6, borderRadius: 6, marginTop: 4, fontSize: 12 }}>
                <div style={{ ...row, marginTop: 0 }}>
                  Letter
                  <LetterField show={show} i={i} setShow={setShow} dup={dup} onProblem={(text) => setLetterNote(text ? { id: s.id, text } : null)} />
                  Name
                  <input aria-label={`Name of section ${s.letter}`} value={s.name} style={{ flex: 1, minWidth: 120 }} onChange={(e) => edit(i, { name: e.target.value })} />
                </div>
                <div style={row}>
                  How many
                  <NumberField min={0} max={500} integer whenDone aria-label={`How many in ${s.name}`} value={n} className="no-spin" style={{ width: 38, boxSizing: 'border-box', flexShrink: 0, padding: '2px 4px', textAlign: 'right' }}
                    title={`${n} performer${n === 1 ? '' : 's'}. Type a bigger number to add players, or a smaller one to pick who goes.`}
                    onValue={(m) => {
                      setRenumbering(null); setDeleting(null);
                      if (m > n) { const r = growSection(show, s.id, m); setShow(() => r.show); setSelected(new Set(r.ids)); setShrinking(null); }
                      else if (m < n) { setShrinking({ id: s.id, to: m }); setSelected(new Set()); }
                      else setShrinking(null);
                    }} />
                  Color
                  <input type="color" aria-label={`Color for ${s.name}`} title={s.color ? `Dot color for ${s.name}` : `Pick a dot color for ${s.name} (none yet)`}
                    value={s.color ?? FIELD.ink} onChange={(e) => edit(i, { color: e.target.value })}
                    style={{ width: 24, height: 24, padding: 0, border: s.color ? '1px solid var(--line-strong)' : '1px dashed var(--muted)', borderRadius: 6, background: 'none', cursor: 'pointer', opacity: s.color ? 1 : 0.6 }} />
                </div>
                <div style={row}>
                  <button aria-label={`Renumber section ${s.name}`} title="Renumber this section 1, 2, 3…" disabled={n < 1}
                    onClick={() => { setRenumbering(renumbering === s.id ? null : s.id); setDeleting(null); }}>Renumber…</button>
                  <button aria-label={`Delete section ${s.name}`} className="danger" disabled={show.sections.length < 2}
                    onClick={() => { setRenumbering(null); if (n) { setDeleting(s.id); setMoveTo(show.sections.find((x) => x.id !== s.id)!.id); } else setShow((sh) => removeSection(sh, s.id)); }}>Delete</button>
                </div>
              </div>
            )}
            {letterNote?.id === s.id
              ? <div role="alert" style={{ color: 'var(--danger)', fontSize: 12, marginTop: 2 }}>{letterNote.text}</div>
              : dup && <div role="alert" style={{ color: 'var(--danger)', fontSize: 12, marginTop: 2 }}>Another section also uses "{s.letter}", so their labels clash. Give one its own letter.</div>}
            {renumbering === s.id && (
              <div style={{ ...row, fontSize: 12, background: 'var(--surface)', padding: 6, borderRadius: 6 }}>
                Renumber {s.letter}1–{s.letter}{n}:
                <button onClick={() => { setShow((sh) => renumberSection(sh, s.id, 'number')); setRenumbering(null); }}
                  title="Keep their order and close the gaps (e.g. X4 X5 X6 become X1 X2 X3)">Close the gaps</button>
                <button onClick={() => { setShow((sh) => renumberSection(sh, s.id, 'field', cur)); setRenumbering(null); }}
                  title={`From Side 1 to Side 2 as they stand in set ${show.sets[cur].name}, front to back where they line up`}>Left to right (set {show.sets[cur].name})</button>
                <button onClick={() => { setShow((sh) => renumberSection(sh, s.id, 'ranks', cur)); setRenumbering(null); }}
                  title={`Front rank first, each rank from Side 1 to Side 2, as they stand in set ${show.sets[cur].name}`}>Front to back (set {show.sets[cur].name})</button>
                <button onClick={() => setRenumbering(null)}>Cancel</button>
              </div>
            )}
            {shrinking?.id === s.id && shrinking.to < n && (() => {
              const need = n - shrinking.to, picked = show.performers.filter((x) => x.section === s.id && selected.has(x.id));
              const who = need === 1 ? 'player' : 'players';
              return (
                <div role="status" style={{ ...row, flexWrap: 'wrap', fontSize: 12, background: 'var(--surface)', padding: 6, borderRadius: 6 }}>
                  <span style={{ flexBasis: '100%' }}>
                    Pick the {need} {s.name} {who} to remove on the field (Shift-click for more than one). Their drill goes with them; Undo brings them back.
                    {look[s.id] ? <> This section is {look[s.id] === 'hide' ? 'hidden' : 'dimmed'}, so set it to <strong>Show</strong> to pick them.</> : null}
                  </span>
                  <span style={{ flexBasis: '100%' }}>
                    Picked: {picked.length ? picked.map((x) => label(show, x)).join(', ') : 'none yet'}{picked.length > need ? ` (that's ${picked.length}; pick ${need})` : ''}.
                  </span>
                  <button className="danger" disabled={picked.length !== need}
                    onClick={() => { setShow((sh) => removePerformers(sh, new Set(picked.map((x) => x.id)))); setSelected(new Set()); setShrinking(null); }}>
                    Remove {picked.length === need ? picked.map((x) => label(show, x)).join(', ') : `${need} ${who}`}</button>
                  <button onClick={() => setShrinking(null)}>Cancel</button>
                </div>
              );
            })()}
            {deleting === s.id && (
              <div style={{ ...row, fontSize: 12, background: 'var(--surface)', padding: 6, borderRadius: 6 }}>
                Move its {n} performer{n === 1 ? '' : 's'} to
                <select aria-label="Move performers to" value={moveTo} onChange={(e) => setMoveTo(e.target.value)}>
                  {show.sections.filter((x) => x.id !== s.id).map((x) => <option key={x.id} value={x.id}>{x.letter} · {x.name}</option>)}
                </select>
                <button className="danger" onClick={() => { setShow((sh) => removeSection(sh, s.id, moveTo)); setDeleting(null); }}>Delete section</button>
                <button onClick={() => setDeleting(null)}>Cancel</button>
              </div>
            )}
          </div>
        );
      })}
      <div style={row}>
        <Menu label="Sort" title="Put the sections in an order: score order, by letter, or by name">
          {(close) => SORTS.map(([name, how, title]) => (
            <button key={name} title={title} disabled={how(show.sections).every((x, i) => x === show.sections[i])}
              onClick={() => { setShow((sh) => ({ ...sh, sections: how(sh.sections) })); close(); }}>{name}</button>
          ))}
        </Menu>
        {show.sections.some((s) => s.color) && (
          <button onClick={() => setShow((sh) => ({ ...sh, sections: sh.sections.map(({ color: _, ...x }) => x) }))} title="Back to plain dots for every section">Clear colors</button>
        )}
      </div>
      <div style={{ ...row, marginTop: 10 }}>
        <Menu label="Starting list" title="Which sections new shows start with, in this browser">
          {(close) => <>
            <button onClick={() => { setStartNote(saveStartingSections(show) ? 'New shows will start with this list.' : "This browser won't save it."); setOwn(hasOwnStartingSections()); close(); }}
              title="New shows you start in this browser get these sections and letters">Use this list for new shows</button>
            <button disabled={!own} onClick={() => { clearStartingSections(); setOwn(false); setStartNote("New shows will start with FreeFORM's list."); close(); }}
              title="New shows go back to FreeFORM's starting sections">Back to FreeFORM's list</button>
          </>}
        </Menu>
      </div>
      <p style={{ margin: '4px 0 0', fontSize: 12, opacity: 0.75 }} role="status">
        {startNote || (own ? 'New shows start with your own list (in this browser).' : "New shows start with FreeFORM's list.")}
      </p>
    </details>
  );
}

const PROP_UNITS = 'freeform:prop-units';

/** Props: add, name, size, and delete them; the selected one's turn in this set. Drag a prop on the field to move it. */
function PropsEditor({ show, setShow, onSet, selected, setSelected }: { show: Show; setShow: Props['setShow']; onSet: number; selected: string | null; setSelected: (id: string | null) => void }) {
  const props = show.props ?? [];
  const [open, setOpen] = useState(false);
  useEffect(() => { if (selected) setOpen(true); }, [selected]); // picking a prop on the field opens the list
  // Sizes in steps or inches (a builder measures in inches): this computer's choice, not the show's. Shows always store steps.
  const [inches, setInchesRaw] = useState(() => { try { return localStorage.getItem(PROP_UNITS) === 'inches'; } catch { return false; } });
  const setInches = (on: boolean) => { setInchesRaw(on); try { localStorage.setItem(PROP_UNITS, on ? 'inches' : 'steps'); } catch { /* storage blocked */ } };
  const per = inches ? 1 / STEP_IN : 1, unit = inches ? 'inches' : 'steps'; // steps in one unit
  const inUnits = (steps: number) => Math.round((steps / per) * 100) / 100;
  // Side lengths typed that don't make a triangle yet (often halfway through typing three new ones): kept and shown until they do.
  const [sideDraft, setSideDraft] = useState<{ id: string; sides: number[]; text: string } | null>(null);
  return (
    <details open={open} onToggle={(e) => setOpen(e.currentTarget.open)} style={{ borderTop: '1px solid var(--line)', padding: '10px 0' }}>
      <summary><strong>Props</strong> <span style={{ fontSize: 12, opacity: 0.7 }}>({props.length})</span></summary>
      <p style={{ fontSize: 12, opacity: 0.75, margin: '6px 0' }}>Platforms, backdrops, and other things on the field. Drag one on the field to move it in this set (or pick it and use the arrow keys); it moves between sets like a performer.</p>
      {props.length > 0 && <label style={{ fontSize: 12 }}>Sizes in <select aria-label="Prop sizes in" value={unit} onChange={(e) => setInches(e.target.value === 'inches')}>
        <option value="steps">steps</option><option value="inches">inches</option>
      </select></label>}
      {props.map((pr) => {
        const spot = onSet >= 0 ? show.sets[onSet].props?.[pr.id] : undefined, sel = pr.id === selected;
        return (
          <div key={pr.id} tabIndex={0} aria-label={`Prop ${pr.name}${sel ? ', picked: arrow keys move it' : ''}`} onClick={() => setSelected(pr.id)} onFocus={(e) => { if (e.target === e.currentTarget) setSelected(pr.id); }} style={{ border: `1px solid ${sel ? 'var(--gold)' : 'var(--line)'}`, borderRadius: 4, padding: 6, marginTop: 6 }}>
            <div style={row}>
              <input aria-label="Prop name" value={pr.name} maxLength={MAX_NAME} style={{ flex: 1, minWidth: 80 }} onChange={(e) => setShow((s) => updateProp(s, pr.id, { name: e.target.value }))} />
              <button aria-label={`Delete prop ${pr.name}`} title="Delete this prop from the whole show" className="icon danger"
                onClick={(e) => { e.stopPropagation(); setShow((s) => removeProp(s, pr.id)); if (sel) setSelected(null); }}>×</button>
            </div>
            <div style={row}>
              <label>Shape <select aria-label="Prop shape" value={propShape(pr)} onChange={(e) => { setSideDraft(null); setShow((s) => updateProp(s, pr.id, shapePatch(e.target.value as PropShape))); }}>
                <option value="rectangle">Rectangle</option><option value="oval">Oval</option><option value="triangle">Triangle</option>
              </select></label>
              {spot && <label title="Its turn in this set, in degrees counterclockwise">Turned <NumberField aria-label="Prop turn in degrees" min={-360} max={360} integer value={spot.angle} style={{ width: 52 }}
                onValue={(n) => setShow((s) => placeProp(s, onSet, pr.id, { ...spot, angle: n }))} />°</label>}
            </div>
            {!pr.triangle && <div style={row}>
              <label>Wide <NumberField aria-label={`Prop width in ${unit}`} min={0.5 / per} max={MAX_PROP_SIZE / per} step={inches ? 1 : 0.5} value={inUnits(pr.w)} style={{ width: 52 }} onValue={(n) => setShow((s) => updateProp(s, pr.id, { w: n * per }))} /></label>
              <label>Deep <NumberField aria-label={`Prop depth in ${unit}`} min={0.5 / per} max={MAX_PROP_SIZE / per} step={inches ? 1 : 0.5} value={inUnits(pr.h)} style={{ width: 52 }} onValue={(n) => setShow((s) => updateProp(s, pr.id, { h: n * per }))} /></label>
              <span style={{ fontSize: 12, opacity: 0.75 }}>{unit}</span>
            </div>}
            {pr.triangle && (() => {
              // A triangle is its three side lengths: change one, and the other two stay put.
              const draft = sideDraft?.id === pr.id ? sideDraft : null, sides = draft?.sides ?? triangleSides(pr);
              const setSide = (k: number, n: number) => {
                const next = sides.map((x, j) => (j === k ? n * per : x)), t = triangleFromSides(next[0], next[1], next[2]);
                if (typeof t === 'string') { setSideDraft({ id: pr.id, sides: next, text: t }); return; }
                setSideDraft(null);
                setShow((s) => updateProp(s, pr.id, t));
              };
              return (
                <>
                  <div style={row} title="Type each side's length, as measured on the prop. Change one and the other two stay the same.">
                    <span style={{ width: '100%' }}>Side lengths <span style={{ fontSize: 12, opacity: 0.75 }}>({unit})</span></span>
                    {sides.map((len, k) => (
                      <label key={k}>{k + 1} <NumberField whenDone aria-label={`Side ${k + 1} length in ${unit}`}
                        min={0.01} max={(2 * MAX_PROP_SIZE) / per} step="any" value={inUnits(len)} style={{ width: 56 }} onValue={(n) => setSide(k, n)} /></label>
                    ))}
                  </div>
                  {draft && <p role="status" style={{ fontSize: 12, margin: '4px 0 0' }}>{draft.text} The prop changes once all three fit.{' '}
                    <button style={{ fontSize: 12 }} onClick={() => setSideDraft(null)}>Put them back</button></p>}
                  <p style={{ fontSize: 12, opacity: 0.75, margin: '4px 0 0' }}>Side 1 runs along the front until it's turned. The field numbers the sides while the prop is picked.</p>
                </>
              );
            })()}
            {spot && <p style={{ fontSize: 12, margin: '4px 0 0' }}>Center: {readout(spot, fieldOf(show))}</p>}
          </div>
        );
      })}
      <div style={row}>
        <button disabled={props.length >= MAX_PROPS} onClick={() => { const r = addProp(show, `Prop ${props.length + 1}`, 8, 8, false, newPropSpot(show)); setShow(() => r.show); setSelected(r.id); }}
          title="A new prop, 8 steps wide and 4 deep, in the middle">+ Prop</button>
      </div>
    </details>
  );
}

/** A picture under the field to trace (kept in this browser, never in the show file or links). */
function TraceEditor({ show, setShow, onTrace, ask }: { show: Show; setShow: Props['setShow']; onTrace: () => void; ask?: number }) {
  const tr = show.trace, file = useRef<HTMLInputElement>(null), box = useRef<HTMLDetailsElement>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => { if (ask) { setOpen(true); requestAnimationFrame(() => box.current?.scrollIntoView({ block: 'nearest' })); } }, [ask]); // the Shape menu's link
  const [err, setErr] = useState('');
  const [big, setBig] = useState<string | null>(null); // too big for a Full backup: said now, not on the new computer
  const pick = async (f: File) => {
    // A new id even when changing the picture, so Undo and earlier versions still show the old one (the unused one is
    // cleared away later, see sweepFiles).
    const id = newId('trace');
    if (!(await putAudio(id, f))) { setErr("This browser wouldn't save the picture (private browsing?)."); return; }
    setErr(''); setBig(tooBigForBackup('picture', f.size));
    setShow((s) => ({ ...s, trace: s.trace ? { ...s.trace, id } : { id, x: 0, y: fieldDepth(fieldOf(s)) / 2, w: 40, opacity: 0.5 } }));
    onTrace();
  };
  const set = (patch: Partial<NonNullable<Show['trace']>>) => setShow((s) => (s.trace ? { ...s, trace: { ...s.trace, ...patch } } : s));
  return (
    <details ref={box} open={open} onToggle={(e) => setOpen(e.currentTarget.open)} style={{ borderTop: '1px solid var(--line)', padding: '10px 0' }}>
      <summary><strong>Picture to trace</strong></summary>
      <p style={{ fontSize: 12, opacity: 0.75, margin: '6px 0' }}>A logo or a sketch under the field, to place performers on. It stays in this browser: it isn't saved in the show file, printed, or sent to phones.</p>
      <div style={row}>
        <button onClick={() => file.current?.click()}>{tr ? 'Change picture…' : 'Add a picture…'}</button>
        {tr && <button onClick={() => { setBig(null); setShow(({ trace: _, ...s }) => s); }}>Remove</button>}{/* the picture itself stays until nothing can bring it back (Undo, a version): see sweepFiles */}
        <input ref={file} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) pick(f); e.target.value = ''; }} />
      </div>
      {err && <p role="alert" style={{ color: 'var(--danger)', fontSize: 12, margin: '4px 0 0' }}>{err}</p>}
      {tr && big && <p style={{ fontSize: 12, margin: '4px 0 0' }}>{big}</p>}
      {tr && <>
        <div style={row}>
          <label>Wide <NumberField aria-label="Picture width in steps" min={2} max={200} step={1} value={tr.w} style={{ width: 52 }} onValue={(n) => set({ w: n })} /> steps</label>
        </div>
        <div style={row}>
          <label title="Steps from the 50: minus toward Side 1, plus toward Side 2">Across <NumberField aria-label="Picture center, steps from the 50" min={-100} max={100} step={1} value={tr.x} style={{ width: 52 }} onValue={(n) => set({ x: n })} /></label>
          <label title="Steps from the front sideline">Up <NumberField aria-label="Picture center, steps from the front sideline" min={-20} max={104} step={1} value={tr.y} style={{ width: 52 }} onValue={(n) => set({ y: n })} /></label>
        </div>
        <div style={row}>
          <label>See-through <input type="range" aria-label="Picture strength" min={10} max={100} value={Math.round(tr.opacity * 100)} style={{ '--fill': `${((tr.opacity * 100 - 10) / 90) * 100}%` } as React.CSSProperties} onChange={(e) => set({ opacity: Number(e.target.value) / 100 })} /></label>
        </div>
        <p style={{ fontSize: 12, opacity: 0.75, margin: '4px 0 0' }}>{show.surface ? 'Across is steps from the center line (minus toward Side 1). Up is steps from the front edge.' : `Across is steps from the 50 (minus toward Side 1). Up is steps from the front sideline; the front hash is ${HASHES[show.hash]} up.`}</p>
      </>}
    </details>
  );
}

/**
 * The selected performer's exact step size for the move into set i, even a normal step, and the same move marched half
 * time (Shubreet Kaur asked for both, 2026-11-21): "Move into set 3: 8.3-to-5, 16 counts. Half time: 4.2-to-5". A step
 * past a tier says so in words, not only in color.
 */
function StepLine({ show, i, id }: { show: Show; i: number; id: string }) {
  if (i <= 0) return null; // set 1 has no move into it
  const set = show.sets[i], st = moveSteps(show, i)[id];
  if (!st) return null;
  const name = set.name, prev = show.sets[i - 1].name;
  if (st.per5 === Infinity) return <p style={{ margin: '0 0 4px' }}>Move into set {name}: hold (same spot as set {prev})</p>;
  const tm = timingOf(set, id), counts = tm.move < set.counts ? `${tm.move} of ${set.counts} counts` : `${set.counts} counts`;
  const warn = (tier: string) => (tier === 'red' ? ', a very big step' : tier === 'yellow' ? ', a big step' : '');
  const half = st.half ? null : halfTime(st.per5, show.stepLimit ?? STEP_LIMIT); // marked half time: that's already the step
  return (
    <p style={{ margin: '0 0 4px' }} title="The step size this performer marches into this set (8-to-5 is a normal step; a bigger number is a smaller step). Half time is a step every other count, twice as long.">
      Move into set {name}{st.half ? ', half time' : ''}: <strong style={{ color: STEP_TEXT[st.tier] }}>{fmtStep(st.per5)}{warn(st.tier)}</strong>, {counts}
      {half && <><br />Half time: <span style={{ color: STEP_TEXT[half.tier] }}>{fmtStep(half.per5)}{warn(half.tier)}</span></>}
    </p>
  );
}

/** Adjust spacing's options (Jason, 2026-12-08): close the hole a deleted performer left, by sliding one end or spreading. */
function SpacingPanel({ show, s, setMode, end }: { show: Show; s: SpacingSession; setMode: (m: SpacingMode) => void; end: () => void }) {
  const [copied, setCopied] = useState(false);
  const name = (id: string) => { const x = show.performers.find((q) => q.id === id); return x ? label(show, x) : '?'; };
  const { form } = s, set = (k: number) => show.sets[k]?.name ?? '';
  const lines = form.hole === null ? [] : whoMoves(show, s.set, s.base.sets[s.set].pos);
  const into = carriesInto(show, s.set, s.ids);
  const last = into ? into[1] : s.set, out = last + 1 < show.sets.length ? moveSteps(show, last + 1) : null;
  const worst = out ? s.ids.filter((id) => out[id] && out[id].per5 !== Infinity).reduce<string | null>((a, b) => (a === null || out[b].per5 < out[a].per5 ? b : a), null) : null;
  const words = { ok: '', yellow: ', big', red: ', very big' } as const;
  const modes: [SpacingMode, string][] = form.hole === null ? [] : [
    ...(form.closed ? [] : [['slide-start', `Slide ${name(form.order[0])}'s end`], ['slide-end', `Slide ${name(form.order.at(-1)!)}'s end`]] as [SpacingMode, string][]),
    ['spread', 'Spread'],
  ];
  const copy = () => { void navigator.clipboard?.writeText(lines.join('\n')).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); }); };
  return (
    <section style={box} aria-label="Adjust spacing">
      <strong>Adjust spacing</strong>
      <div style={{ marginTop: 4 }}>{form.hole === null ? 'No hole found in this form.'
        : `A ${form.missing}-spot hole between ${name(form.order[form.hole])} and ${name(form.order[(form.hole + 1) % form.order.length])}.`}</div>
      <div style={{ fontSize: 12, color: 'var(--muted)' }}>For a line, curve, or closed form.{form.closed ? ' A closed form spreads around.' : ''}</div>
      {modes.length > 0 && <div style={row}>
        {modes.map(([m, text]) => <button key={m} aria-pressed={s.mode === m} onClick={() => setMode(m)}
          title={m === 'spread' ? (form.closed ? 'Even everyone out around the form' : 'Keep the two ends and even out everyone between them') : 'Everyone from the hole to this end moves up one spot; the spacing stays the same'}>{text}</button>)}
      </div>}
      {form.hole !== null && <>
        <ShapeInfo show={show} onSet={s.set} ids={s.ids} />
        {worst && out && <div style={{ fontSize: 12 }}>Biggest step out of set {set(last)}: <span style={{ color: STEP_TEXT[out[worst].tier], fontWeight: out[worst].tier === 'ok' ? 400 : 700 }}>{fmtStep(out[worst].per5)} ({name(worst)}){words[out[worst].tier]}</span></div>}
        <div style={{ marginTop: 8 }}><strong>Who moves</strong></div>
        {lines.length ? <ul style={{ margin: '4px 0 0', paddingLeft: 18, fontSize: 12 }}>{lines.map((l) => <li key={l}>{l}</li>)}</ul> : <div style={{ fontSize: 12 }}>No one.</div>}
      </>}
      <div style={{ ...row, justifyContent: 'flex-end' }}>
        {lines.length > 0 && <button onClick={copy} title="Copy the list to paste into a message or a set note">{copied ? 'Copied' : 'Copy'}</button>}
        <button onClick={end}>Done (Esc)</button>
      </div>
    </section>
  );
}
