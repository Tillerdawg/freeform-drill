import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { openingTempo, tempoMap } from './engine/tempo';
import { distance, insidePolygon, readout, type FieldSpec, type Point } from './engine/coords';
import { bigStepTarget, newlyStraight, reviewShow, splitDismissed, type Issue } from './engine/review';
import { ReviewPanel } from './ui/Review';
import { SetsList } from './ui/SetsList';
import { FindDrill, type FindMode } from './ui/FindDrill';
import { emptyHistory, record, redo, undo } from './engine/history';
import { addInk, hitMark, moveMark, type Mark } from './engine/marks';
import { TOOLS } from './engine/tools';
import { readForm, spacingStep, suggestMode, type SpacingMode, type SpacingSession } from './engine/spacing';
import { dealShape, fitShape, type AssignBy, fitText, handleName, isControl, moveHandle, samplePath, slots, type Shape, type ShapeKind } from './engine/shapes';
import { colorOf,
  addPerformer, closeCalls, closeCallsMemo, closeInSet, setFtlTurns, locate, label, mark, newId, setMarks, moveSegments, fieldOf,  hitProp, placeProp, propsAt, removeProp, normalizeFtl, overLimit, snapPoint, playRange, newShow, parseShow, placeInSet, positionsAt, removePerformers,
  rotateScale, setAt, setStarts, onlyThisSet, inRankOrder, swapSpots, addSetHere, withShowId, type Show, type Performer, type SectionList, newShowId, parseShowFile, fileReport, type Attached, isBlankShow, planBackup,
  showLength,
  revisionLabel, withRevisionOf,
} from './engine/show';
import { pinchView } from './perform/gestures';
import { coarse } from './perform/device';
import { HANDLE_PX, drawField, drawHandleFocus, drawMarks, drawPerformers, drawProps, drawShape, fitClearOfBox, fitView, toScreen, toWorld, type Path, type View } from './field/drawField';
import { frameDrag, selectionFrame } from './field/frame';
import { Sidebar, type SideTab, type Snap, type Tool } from './ui/Sidebar';
import { Timeline } from './ui/Timeline';
import { hasOwnStartingSections, saveStartingList, startingSections } from './ui/startingSections';
import { saveStartingField, startingField } from './ui/startingField';
import { NewShowDialog } from './ui/NewShow';
import { MusicMenu } from './ui/Music';
import { getAudio, putAudio } from './ui/audioStore';
import { addVersion, filesUsed, forgetShow, keepPublished, keepShow, listShows, loadShow, readAutosave, sweepFiles, writeAutosave } from './ui/showStore';
import { ShowsDialog, type ShowActions } from './ui/Shows';
import { peaks } from './engine/music';
import { confirmDelete, Menu, ShapePanel, SHAPES, Toolbar } from './ui/Toolbar';
import { ConfirmHost } from './ui/ConfirmDialog';
import { importPyware } from './engine/pyware';
import { parseDots } from './engine/openmarch';
import { importSummary, type ImportSummary } from './engine/importSummary';
import { ImportSummaryDialog } from './ui/ImportSummary';
import { usePlayback } from './ui/usePlayback';
import { clickWanted, setClickWanted, wakeClick } from './ui/click';
import { VideoDialog } from './ui/VideoExport';
import { FeedbackDialog } from './ui/Feedback';
import { ShowSettingsDialog } from './ui/ShowSettings';
import { SectionCountsDialog } from './ui/SectionCounts';
import { readPublishing, readPublishingCode, type Publishing } from './engine/cloud';
import { getPublishing, setPublishing } from './ui/publishing';
import { saveStatus } from './ui/saveStatus';
import { bandMessage, gettingStarted, sendSteps, type Done, type SendDone } from './ui/gettingStartedSteps';
import { GettingStarted } from './ui/GettingStarted';
import { RecoverDialog } from './ui/Recover';
import { decodeShow, fetchHosted, linkHash, SHARE_PREFIX } from './engine/share';
import { PrintDialog } from './print/Print';
import { ShareDialog } from './perform/ShareDialog';
import { PALETTE, setTheme, useTheme } from './ui/palette';
import { ThemeButton } from './ui/ThemeButton';
import { nextTucked, tuckedItems, type TopItem } from './ui/topBarFit';
import { big, layoutPref, setBig, setLayoutPref } from './ui/layout';
import { RosterImport } from './ui/RosterImport';
import { practiceShow, sampleShow } from './engine/sample';

import { AUTOSAVE } from './ui/showStore';
import { IconCoffee, IconExport, IconFit, IconHelp, IconLayout, IconShare, IconZoomIn, IconZoomOut } from './ui/icons';
import { useSettled } from './ui/useSettled';
import { lookOf } from './ui/Groups';
import { groupMembers, groupsFromStarting } from './engine/groups';
import { startingGroups } from './ui/startingSections';
import { ShortcutsDialog } from './ui/Shortcuts';
import { backupDue, DAY, readTime, UNEXPORTED, unexportedKey, writeTime } from './ui/backupReminder';
export { AUTOSAVE };
const GUIDE = '../guide/'; // made from docs/HOW-TO.md when the site is built
const fileSavedKey = (id?: string) => `freeform:file-saved:${id}`, SNOOZE = 'freeform:backup-later';
// Made once: building a date format is slow, and the save status asks for one on every render.
const CLOCK = new Intl.DateTimeFormat([], { hour: 'numeric', minute: '2-digit' }), SHORT_DATE = new Intl.DateTimeFormat([], { month: 'short', day: 'numeric' });
/** A new show with the writer's starting groups (Brass, Woodwinds…), matched to its sections by letter. */
function startingShow(sections: SectionList, field: FieldSpec): Show {
  const made = newShow(sections, field), groups = groupsFromStarting(made, startingGroups());
  return groups.length ? { ...made, groups } : made;
}
const LOOK = 'freeform:section-view'; // which sections are dimmed or hidden in the editor

/** This tab, so a tab can tell another tab's saves from its own (EDITED). */
const TAB = Math.random().toString(36).slice(2);
/** Written after each save to the library: which show, and which tab. Small, so it works for a show too big for
 * localStorage, where the two-tab warning can't watch the full autosave. */
const EDITED = 'freeform:edited';

/** Set by loadAutosave when the open show was too big for localStorage, or another tab saved its show over this tab's
 * autosave: its library id, opened once the editor is up. */
let restoreFromLibrary: string | null = null;
/** The show open in this tab (sessionStorage is per tab, and a reload keeps it). There's one autosave for the browser, so
 * with the Opener in one tab and the Closer in another, a reload would otherwise open whichever was saved last. */
const TAB_SHOW = 'freeform:tab-show';
const tabShow = () => { try { return sessionStorage.getItem(TAB_SHOW); } catch { return null; } };

function loadAutosave(): Show {
  const saved = readAutosave();
  if (saved && 'id' in saved) restoreFromLibrary = saved.id; // too big for localStorage: the library has it (opened after mount)
  const raw = saved && 'raw' in saved ? saved.raw : null;
  try {
    if (raw) {
      // An older autosave gets its id now (the autosave then puts it in the library). From before the library, the one
      // backup-reminder date belongs to this show.
      const s = withShowId(parseShow(raw)), old = readTime(UNEXPORTED), mine = tabShow();
      if (old) { writeTime(unexportedKey(s.id), old); writeTime(UNEXPORTED, null); }
      if (mine && mine !== s.id) restoreFromLibrary = mine; // another tab's show: this tab's own opens from the library
      return s;
    }
  } catch {
    // Bad data: keep a copy before the fresh show's autosave overwrites it.
    try { if (raw) localStorage.setItem(`${AUTOSAVE}:unreadable`, raw); } catch { /* storage blocked */ }
  }
  return startingShow(startingSections(), startingField());
}

const toBase64 = (b: Blob) => new Promise<string>((ok, fail) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1] ?? ''); r.onerror = () => fail(r.error); r.readAsDataURL(b); });
const fromAttached = (a: Attached) => new Blob([Uint8Array.from(atob(a.data), (c) => c.charCodeAt(0))], { type: a.type });
/** A copy of the show with its own copies of its recording and picture, so changing one show's never changes another's. */
async function ownFiles(s: Show, audio?: Blob, picture?: Blob): Promise<Show> {
  const music = s.music, trace = s.trace;
  const a = music && (audio ?? await getAudio(music.audioId)), p = trace && (picture ?? await getAudio(trace.id));
  const aid = newId('a'), pid = newId('trace');
  if (a && !(await putAudio(aid, a))) throw new Error("This browser wouldn't store the recording (it may be out of space).");
  if (p && !(await putAudio(pid, p))) throw new Error("This browser wouldn't store the picture (it may be out of space).");
  return { ...s, ...(music && a ? { music: { ...music, audioId: aid } } : {}), ...(trace && p ? { trace: { ...trace, id: pid } } : {}) };
}

type Drag =
  | { kind: 'move'; start: Point; anchor: string; orig: Record<string, Point>; at: [number, number]; moved?: boolean; turns?: Point[] }
  | { kind: 'turn'; k: number }
  | { kind: 'box'; a: Point; b: Point; add: boolean }
  | { kind: 'lasso'; pts: Point[]; add: boolean }
  | { kind: 'pan'; x: number; y: number }
  | { kind: 'handle'; i: number; pointerId: number; start: Point; at: [number, number]; moved?: boolean }
  | { kind: 'pin'; id: string; at: [number, number]; moved?: boolean } // a performer in the open shape, dragged to a spot to pin them there
  | { kind: 'mark'; id: string; start: Point; orig: Mark; at: [number, number]; moved?: boolean }
  | { kind: 'prop'; id: string; start: Point; orig: { x: number; y: number; angle: number }; at: [number, number]; moved?: boolean }
  | { kind: 'arrow'; id: string }
  | { kind: 'ink'; id: string }
  | { kind: 'frame'; mode: 'rotate' | 'scale'; c: Point; pivot: boolean; down: Point; orig: Show; ids: string[]; deg: number; kx: number; ky: number };

const snapTo = snapPoint;

export function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [show, setShowRaw] = useState<Show>(loadAutosave);
  // With This set only on, the set being edited (else null): an edit's carry-forward into later holds is taken back.
  const onlyRef = useRef<number | null>(null);
  // Every edit goes through here so follow-the-leader followers always match their leader. A whole show passed in (a
  // restored version, another tab's show) is taken as it is; only edits (functions) get This set only.
  const setShow = useCallback((f: Show | ((s: Show) => Show)) => setShowRaw((s) => normalizeFtl(typeof f === 'function'
    ? (onlyRef.current === null ? f(s) : onlyThisSet(s, f(s), onlyRef.current)) : f)), []);
  const [t, setT] = useState(0);
  const [view, setView] = useState<View | null>(null);
  const theme = useTheme();
  const [hover, setHover] = useState('');
  const [pointedAt, setPointedAt] = useState(''); // the performer under the mouse: its number shows
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [finding, setFinding] = useState<FindMode | null>(null);
  const [setsList, setSetsList] = useState(false);
  const [reviewFocus, setReviewFocus] = useState<Set<string> | null>(null);
  // Rotate & Scale's Around: '' = the selection's center, or a selected performer the group turns around (a gate turn).
  // Kept here so the toolbar's buttons and the frame's knob and corners on the field use the same point.
  const [pivotId, setPivotId] = useState('');
  const [tool, setTool] = useState<Tool>('select');
  const [section, setSection] = useState(() => show.sections[0]?.id);
  // A deleted section can't take new performers: fall back to one that exists.
  useEffect(() => { if (!show.sections.some((x) => x.id === section)) setSection(show.sections[0]?.id ?? ''); }, [show.sections, section]);
  const [snap, setSnap] = useState<Snap>(1);
  const [playing, setPlaying] = useState(false);
  const bpm = openingTempo(show); // the opening tempo: kept with the show, so phones start there too
  const setBpm = useCallback((n: number) => setShow((s) => ({ ...s, tempo: n })), [setShow]);
  const [range, setRange] = useState<{ from: string | null; to: string | null; loop: boolean }>({ from: null, to: null, loop: false });
  // Shape being edited: performers in slot order (order[k] takes slot k), in the set it was started in.
  const [selectedMark, setSelectedMark] = useState<string | null>(null);
  const [selectedProp, setSelectedProp] = useState<string | null>(null); // a prop picked on the field or in the sidebar
  const [shapeEdit, setShapeEdit] = useState<{ shape: Shape; order: string[]; set: number; base: Show; handleMode?: 'independent' | 'smooth'; assignBy?: AssignBy; pins?: Record<string, number> } | null>(null); // base: the show before this shape began; pins: performer → spot
  // How a shape deals its spots (Shortest moves, Closest dot, Keep order, Even steps). Kept for the visit.
  const [assignBy, setAssignBy] = useState<AssignBy>('travel');
  // The handle the keyboard is on (Tab steps through the open shape's handles, or the selected follow-the-leader group's
  // turns and a custom path's points), and what it was when it was picked, for Esc.
  const [keyHandle, setKeyHandle] = useState<number | null>(null);
  const keyHandleStart = useRef<unknown>(null);
  const [fileError, setFileError] = useState('');
  const [printing, setPrinting] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [box, setBox] = useState<[Point, Point]>();
  const [pinGhost, setPinGhost] = useState<{ id: string; at: Point } | null>(null); // a performer being dragged to a spot to pin
  const [pinMode, setPinMode] = useState(false); // Pin: presses go to performers, even one under a shape handle
  const [lasso, setLasso] = useState<Point[]>(); // the outline being drawn (Option/Alt-drag, or with Lasso on)
  const [lassoOn, setLassoOn] = useState(false); // dragging on open field lassos instead of boxing (touch screens: no Option key)
  const [sideTab, setSideTab] = useState<SideTab>('set'); // the inspector's tab
  const openTab = (tab: SideTab) => { setSideChoice(true); setSideTab(tab); }; // the sidebar may be closed (a narrow window)
  const drag = useRef<Drag | null>(null);
  // The inspector starts closed on small screens: a short landscape window, or a phone. An upright iPad starts with it open
  // (Jason): the field there is as wide as the screen, so closing it frees nothing, and the inspector docks below the workspace.
  const NARROW = '(max-width: 899px) and (orientation: landscape), (max-width: 599px), (pointer: coarse) and (max-height: 650px)';
  const [narrow, setNarrow] = useState(() => matchMedia(NARROW).matches);
  useEffect(() => { const m = matchMedia(NARROW), f = () => setNarrow(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, []);
  const [sideChoice, setSideChoice] = useState<boolean | null>(null); // null: the default for this width
  useEffect(() => setSideChoice(null), [narrow]);
  const sideOpen = sideChoice ?? !narrow;
  const reviewing = sideOpen && sideTab === 'review';
  const focused = reviewing ? reviewFocus : null;
  useEffect(() => { if (!reviewing) setReviewFocus(null); }, [reviewing]);
  const setReviewing = (on: boolean) => (on ? openTab('review') : setSideTab('set'));
  const [sideLeft, setSideLeft] = useState(() => layoutPref('sideLeft')); // sidebar on the left instead of the right
  const [bigButtons, setBigButtons] = useState(() => layoutPref('bigButtons')); // View → Large buttons; big() reads it, this re-renders
  const [whiteField, setWhiteField] = useState(() => layoutPref('whiteField')); // a white field with black lines, instead of green turf
  const fieldLook: 'white' | 'screen' = whiteField ? 'white' : 'screen';
  const [timelineTop, setTimelineTop] = useState(() => layoutPref('timelineTop')); // timeline above the field instead of below
  const [timelineOpen, setTimelineOpen] = useState(true); // hide it for more field while writing (a tablet)
  const [adding, setAdding] = useState(false); // tap adds to the selection (shift-click without a keyboard)
  // Fingers on the field (canvas px). Two fingers pan and pinch; what the first one started is undone (atDown).
  const touches = useRef(new Map<number, Point>());
  const pinch = useRef<{ v: View; mid: Point; dist: number } | null>(null);
  // Once an Apple Pencil (or any pen) touches the field, fingers only pan and zoom (two fingers), and a resting palm does nothing.
  const penSeen = useRef(false);
  const atDown = useRef<{ show: Show; selected: Set<string>; mark: string | null; shape: typeof shapeEdit } | null>(null);
  const [hist, setHist] = useState(emptyHistory<Show>);
  const lastShow = useRef(show);
  const boundary = useRef(true); // a click/tap or shortcut happened since the last change
  const [handPan, setHandPan] = useState(false); // Pan: a one-finger or mouse drag moves the field (an iPad has no right button, and pinch isn't for everyone)
  const holdNext = useRef(false); // the next change merges into the last undo step (switching Adjust spacing's mode)
  const [spacing, setSpacing] = useState<SpacingSession | null>(null);
  const fromHistory = useRef(false);
  const dpr = window.devicePixelRatio || 1;

  const starts = useMemo(() => setStarts(show), [show]);
  const total = showLength(show); // through any part not written yet (count-first)
  const onSet = setAt(show, t);
  const [thisSetOnly, setThisSetOnly] = useState(false); // not remembered: a fresh start always carries forward as usual
  onlyRef.current = thisSetOnly && onSet >= 0 ? onSet : null;
  const positions = useMemo(() => positionsAt(show, t), [show, t]);

  // Keep t valid when sets or counts change.
  useEffect(() => { if (t > total) setT(total); }, [t, total]);

  // Autosave: the open show into localStorage at once (what a reload opens), and into the show library a moment later
  // (IndexedDB, which also keeps its versions). If the browser refuses the library (storage full, private mode), say so:
  // the work exists only in this tab until it's saved to a file.
  const [saveFailed, setSaveFailed] = useState<'no' | 'yes' | 'seen'>('no');
  const keepTimer = useRef(0);
  // A show too big for localStorage reopens from the library: until that's done, nothing is saved over it.
  const restoring = useRef(restoreFromLibrary !== null);
  const persist = (s: Show) => {
    if (restoring.current) return;
    // Too big for localStorage (about 5 MB): the old copy is taken out there, and the library copy is what a reload opens,
    // so it's kept at once instead of a moment later. Only the library failing means the work isn't safe.
    const fits = writeAutosave(s);
    clearTimeout(keepTimer.current);
    keepTimer.current = window.setTimeout(async () => {
      const ok = await keepShow(s); setSaveFailed((f) => (ok ? 'no' : f === 'seen' ? f : 'yes'));
      if (ok) try { localStorage.setItem(EDITED, JSON.stringify({ id: s.id, tab: TAB, at: Date.now() })); } catch { /* storage blocked */ }
    }, fits ? 800 : 0);
  };
  /** The open show into the library now (before another one opens, or the library is listed). */
  const flush = async () => {
    clearTimeout(keepTimer.current);
    if (otherRef.current) return true; // another tab saved this show: write nothing over it until the director chooses (the note)
    const s = showRef.current;
    // The blank show a first visit opens, untouched and still empty (then Try the sample or Import), isn't worth keeping in
    // the list. Only that one: a show opened from the library is never dropped, even a draft with no performers yet.
    if (disposable.current && s === firstShow.current && isBlankShow(s)) { await forgetShow(s.id!); return true; }
    const ok = await keepShow(s); if (!ok) setSaveFailed((f) => (f === 'seen' ? f : 'yes')); return ok;
  };
  /**
   * Before another show opens (New, Open, Import, the sample, a link): keep the open one in the library first. If the
   * browser won't keep it, nothing opens yet: the director chooses to save a file, continue anyway, or stay (`leaving`).
   */
  const [leaving, setLeaving] = useState<null | (() => Promise<void>)>(null);
  const leave = async (then: () => Promise<void>) => {
    if (otherRef.current) { // opening another show would drop the choice: make it first
      setLibrary(false); setNewing(false);
      setFileError('First choose which version to keep, in the note above the field.');
      return;
    }
    if (await flush()) { await then(); return; }
    setLibrary(false); setNewing(false);
    setLeaving(() => then);
  };
  const goOn = () => {
    const then = leaving; setLeaving(null);
    then?.().catch((err) => setFileError(err instanceof Error ? err.message : String(err)));
  };
  // Two tabs: when another tab saves this same show, say so and let the director choose, instead of the last write winning.
  const [otherTab, setOtherTab] = useState<Show | null>(null);
  const otherRef = useRef(otherTab); otherRef.current = otherTab;
  // The settled show (src/ui/useSettled.ts): each edit at once, but a drag only when it ends. The autosave, Review, and
  // the close-call checks use it, so a big band's drag doesn't rewrite storage and recheck the show on every step.
  const checked = useSettled(show);
  const checkedRef = useRef(checked); checkedRef.current = checked; // behind the open show only in the moment after a drag
  useEffect(() => { if (!otherRef.current) persist(checked); }, [checked]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const f = (e: StorageEvent) => {
      // A big show (too big for localStorage): the other tab says which show it saved, and the library has it.
      if (e.key === EDITED && e.newValue) {
        let note: { id?: unknown; tab?: unknown };
        try { note = JSON.parse(e.newValue); } catch { return; }
        if (note.tab === TAB || note.id !== showRef.current.id) return;
        loadShow(String(note.id)).then((s) => { if (s.id === showRef.current.id && JSON.stringify(s) !== JSON.stringify(showRef.current)) setOtherTab(s); }, () => { /* gone: ignore */ });
        return;
      }
      if (e.key !== AUTOSAVE || !e.newValue || e.newValue === JSON.stringify(showRef.current)) return;
      try { const s = parseShow(e.newValue); if (s.id === showRef.current.id) setOtherTab(s); } catch { /* not readable: ignore */ }
    };
    window.addEventListener('storage', f);
    return () => window.removeEventListener('storage', f);
  }, []);

  // Backups: the show lives only in this browser, so after a week of changes that haven't been exported, a notice
  // asks for an Export. "Later" asks again in a day.
  const firstShow = useRef(show);
  // The show this visit started with is the throwaway blank one (a first visit, or a reload of a still-blank show). Opening
  // any other show clears this, so only that blank show is ever dropped from the library without asking.
  const disposable = useRef(isBlankShow(show));
  // Each show has its own "changed since" time (unexportedKey).
  const [unexported, setUnexported] = useState(() => readTime(unexportedKey(show.id)));
  const [snooze, setSnooze] = useState(() => readTime(SNOOZE));
  // The show as it is in its file (or as it was opened with nothing unsaved): undoing back to it means nothing is unsaved again.
  const cleanShow = useRef<Show | null>(unexported === null ? show : null);
  useEffect(() => {
    if (show === cleanShow.current) { if (unexported) { writeTime(unexportedKey(show.id), null); setUnexported(null); } }
    else if (show !== firstShow.current && !unexported) { const now = Date.now(); writeTime(unexportedKey(show.id), now); setUnexported(now); }
  }, [show]); // eslint-disable-line react-hooks/exhaustive-deps
  const [fileSavedAt, setFileSavedAt] = useState(() => readTime(fileSavedKey(show.id))); // when Save last wrote this show to a file, for the status chip
  const backedUp = () => { const now = Date.now(); cleanShow.current = showRef.current; writeTime(unexportedKey(show.id), null); setUnexported(null); writeTime(fileSavedKey(show.id), now); setFileSavedAt(now); };
  const remindBackup = backupDue(show.performers.length, unexported) && Date.now() > (snooze ?? 0);
  /**
   * Open a show in the editor (from the library, a file, a blank show, the sample). The one that was open stays in the
   * library. `fromFile`: it counts as backed up until it's changed. Undo starts over: it never reaches into another show.
   */
  const openShow = (s0: Show, fromFile = false) => {
    const s = normalizeFtl(s0); // done here, not by setShow, so the show kept as "first" is the very one shown
    setShapeEdit(null); setSelectedMark(null); setSelectedProp(null); setOtherTab(null); setPlaying(false); setReviewFocus(null);
    lastShow.current = s; setHist(emptyHistory<Show>());
    setShowRaw(s); setT(0); setSelected(new Set()); setSection(s.sections[0]?.id ?? '');
    if (fromFile) writeTime(unexportedKey(s.id), null);
    const since = readTime(unexportedKey(s.id)); cleanShow.current = since === null ? s : null;
    firstShow.current = s; disposable.current = false; setUnexported(since); setFileSavedAt(readTime(fileSavedKey(s.id))); fileHandle.current = null; // a different show: ⌘S mustn't write over the last one's file
  };
  const fileHandle = useRef<FileSystemFileHandle | null>(null); // where Save last put this show (Chrome, Edge), for ⌘S
  useEffect(() => { try { sessionStorage.setItem(TAB_SHOW, show.id!); } catch { /* storage blocked */ } }, [show.id]);
  // The show was too big for localStorage last time, or another tab's is in the autosave: open this tab's own from the
  // library (what the autosave held shows only for a moment, and stays if the library doesn't have it).
  useEffect(() => {
    const id = restoreFromLibrary;
    if (!id) return;
    restoreFromLibrary = null;
    loadShow(id).then((s) => { if (showRef.current === firstShow.current) openShow(s); }).catch(() => { /* not in the library: start blank */ })
      .finally(() => { restoring.current = false; });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Once a visit, a moment after it opens: clear away recordings and pictures nothing can bring back any more (removed
  // music or pictures wait for this, so Undo and earlier versions can still bring them back; see sweepFiles).
  useEffect(() => { const t = setTimeout(() => sweepFiles(filesUsed(JSON.stringify(showRef.current)) ?? []), 10_000); return () => clearTimeout(t); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // A short message over the field about what just happened (a jump to a close call, an edit refused mid-move). It goes away when the playhead moves.
  const [notice, setNotice] = useState<{ text: string; t: number } | null>(null);
  const previewing = () => { const { to, count } = locate(show, t); return `Previewing count ${Math.floor(count)} of ${show.sets[to].counts} into set ${show.sets[to].name}`; };
  const [roster, setRoster] = useState(false);

  // Every show change becomes (or merges into) an undo step, except undo/redo themselves.
  useEffect(() => {
    if (show === lastShow.current) return;
    const hold = holdNext.current; holdNext.current = false;
    const prev = lastShow.current, at = performance.now(), b = !hold && boundary.current; // read now: the updater runs later
    const holding = hold || (!!drag.current && drag.current.kind !== 'pan' && drag.current.kind !== 'box' && drag.current.kind !== 'lasso');
    // Imported count-by-count paths fall back to straight lines when an edit moves an end or changes the counts: say so.
    const straight = newlyStraight(prev, show);
    if (straight.length) {
      const n = straight.reduce((k, x) => k + x.ids.length, 0);
      setNotice({ t, text: `${n} imported ${n === 1 ? 'path' : 'paths'} in the ${straight.length === 1 ? `move into set ${show.sets[straight[0].set].name}` : `moves into sets ${straight.map((x) => show.sets[x.set].name).join(', ')}`} ${n === 1 ? 'is a straight line' : 'are straight lines'} now. Undo, or put the spots and counts back, to bring ${n === 1 ? 'it' : 'them'} back.` });
    }
    if (fromHistory.current) fromHistory.current = false;
    else setHist((h) => record(h, prev, at, b, holding));
    boundary.current = false;
    lastShow.current = show;
    setSelected((sel) => (sel.size && [...sel].some((id) => !show.performers.some((p) => p.id === id))
      ? new Set([...sel].filter((id) => show.performers.some((p) => p.id === id))) : sel));
  }, [show]);

  useEffect(() => {
    const mark = () => { boundary.current = true; };
    window.addEventListener('pointerdown', mark, true);
    return () => window.removeEventListener('pointerdown', mark, true);
  }, []);

  const step = (dir: 'undo' | 'redo') => {
    const r = (dir === 'undo' ? undo : redo)(hist, show);
    if (!r) return;
    setShapeEdit(null);
    setSpacing(null); // its options would describe the show from before the Undo
    fromHistory.current = true;
    setPlaying(false);
    setHist(r.h);
    const next = normalizeFtl(withRevisionOf(r.state, show));
    if (r.state === cleanShow.current) cleanShow.current = next; // back to the saved show: the status says so again
    setShowRaw(next);
  };

  const span = useMemo(() => playRange(show, range.from, range.to), [show, range.from, range.to]);
  // The show's recording, from this browser's store; playback follows it once counts are tapped.
  const [audio, setAudio] = useState<HTMLAudioElement | null>(null);
  const [audioTick, setAudioTick] = useState(0); // bumped when a recording is (re)loaded
  const [useMusic, setUseMusic] = useState(true);
  const [wave, setWave] = useState<Float32Array | null>(null);
  const audioId = show.music?.audioId;
  useEffect(() => {
    if (!audioId) { setAudio(null); return; }
    let url = '', gone = false;
    getAudio(audioId).then((blob) => {
      if (gone) return;
      if (!blob) { setAudio(null); return; }
      url = URL.createObjectURL(blob);
      setAudio(new Audio(url));
      // The waveform for the timeline: decoded once per recording (a few seconds of work for a long show, off the main path).
      blob.arrayBuffer().then((b) => new AudioContext().decodeAudioData(b)).then((d) => {
        if (!gone) setWave(peaks(Array.from({ length: d.numberOfChannels }, (_, c) => d.getChannelData(c)), d.sampleRate));
      }).catch(() => { /* no waveform: the timeline works without it */ });
    });
    return () => { gone = true; if (url) URL.revokeObjectURL(url); setWave(null); };
  }, [audioId, audioTick]);
  // The picture to trace under the field, from this browser's store.
  const [trace, setTrace] = useState<ImageBitmap | null>(null);
  const [traceTick, setTraceTick] = useState(0); // bumped when a picture is added
  const [traceAsk, setTraceAsk] = useState(0); // bumped by the Shape menu's Picture to trace link
  const traceId = show.trace?.id;
  useEffect(() => {
    let gone = false;
    if (!traceId) { setTrace(null); return; }
    getAudio(traceId).then((blob) => (blob ? createImageBitmap(blob) : null)).then((b) => { if (!gone) setTrace(b); }).catch(() => { if (!gone) setTrace(null); });
    return () => { gone = true; };
  }, [traceId, traceTick]);
  const taps = show.music?.taps;
  const clock = useMemo(() => (audio && useMusic && taps && taps.length >= 2 ? { audio, taps } : null), [audio, useMusic, taps]);
  const [clickOn, setClickOn] = useState(clickWanted);
  const tempo = useMemo(() => tempoMap(show), [show]);
  usePlayback(playing, setPlaying, t, setT, tempo, span, range.loop, showLength(show), clock, clickOn && !clock ? starts : null); // with the recording, the music is the click

  const showRef = useRef(show); showRef.current = show; // for the resize observer, which outlives renders
  // The autosave follows the settled show, which trails a drag by a moment: leaving the page in that moment writes the latest.
  useEffect(() => {
    const leave = (e: Event) => { if ((e.type === 'pagehide' || document.visibilityState === 'hidden') && checkedRef.current !== showRef.current && !otherRef.current) persist(showRef.current); };
    window.addEventListener('pagehide', leave); document.addEventListener('visibilitychange', leave);
    return () => { window.removeEventListener('pagehide', leave); document.removeEventListener('visibilitychange', leave); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const fieldKey = JSON.stringify(fieldOf(show));
  /** Fit the field clear of the zoom box (top right of the field): its bottom edge and width, 64 × 240 px with big buttons. */
  const fitHere = (c: HTMLCanvasElement, f: FieldSpec) => fitClearOfBox(c.width, c.height, f, (big() ? 64 : 48) * dpr, (big() ? 240 : 200) * dpr);
  useEffect(() => { const c = canvasRef.current; if (c?.width) setView(fitHere(c, fieldOf(showRef.current))); }, [fieldKey]); // a new surface: fit it
  useEffect(() => {
    const c = canvasRef.current!;
    const ro = new ResizeObserver(() => {
      c.width = c.clientWidth * dpr;
      c.height = c.clientHeight * dpr;
      setView(fitHere(c, fieldOf(showRef.current)));
    });
    ro.observe(c);
    return () => ro.disconnect();
  }, [dpr]);

  // Sections dimmed or hidden in the editor (a view setting kept in this browser, not in the show): sectionId → 'dim' | 'hide'.
  const [look, setLookRaw] = useState<Record<string, 'dim' | 'hide'>>(() => { try { return JSON.parse(localStorage.getItem(LOOK) ?? '{}') ?? {}; } catch { return {}; } });
  const setLook = (l: Record<string, 'dim' | 'hide'>) => { setLookRaw(l); try { localStorage.setItem(LOOK, JSON.stringify(l)); } catch { /* storage blocked */ } };
  const faded = useMemo(() => new Map(show.performers.flatMap((p) => { const l = lookOf(look, p); return l ? [[p.id, l] as const] : []; })), [show.performers, look]);
  useEffect(() => { if (selected.size && [...selected].some((id) => faded.has(id))) setSelected(new Set([...selected].filter((id) => !faded.has(id)))); }, [faded]); // eslint-disable-line react-hooks/exhaustive-deps

  // Copy and paste spots: the selected performers' spots in one set, put back on the same performers in another.
  const [clip, setClip] = useState<Record<string, Point> | null>(null);
  const copySpots = () => { if (onSet >= 0 && selected.size) setClip(Object.fromEntries([...selected].flatMap((id) => (show.sets[onSet].pos[id] ? [[id, show.sets[onSet].pos[id]]] : [])))); };
  const pasteSpots = () => {
    if (!clip || onSet < 0) return;
    const moves = Object.fromEntries(Object.entries(clip).filter(([id]) => show.sets[onSet].pos[id]));
    setShapeEdit(null); // a shape still open would put them back on its spots
    setShow((s) => placeInSet(s, onSet, moves));
    setSelected(new Set(Object.keys(moves)));
  };

  // Paths into the current set, colored by step size. Mid-move, the move being made (so FTL trails show there too).
  const pathSet = onSet >= 0 ? onSet : t < starts.at(-1)! ? locate(show, t).to : -1;
  const paths: Path[] = useMemo(() => (pathSet < 1 ? [] : moveSegments(show, pathSet, (id) => !faded.has(id), focused ? (id) => focused.has(id) : undefined)), [show, pathSet, faded, focused]);
  const crowd = useMemo(() => (shapeEdit && onSet >= 0 ? new Set(closeInSet(show, onSet).flatMap((c) => [c.a, c.b])) : undefined), [shapeEdit, show, onSet]); // a shape's spots landing on someone
  const warn = useMemo(() => new Set(pathSet < 1 ? [] : overLimit(show, pathSet)), [show, pathSet]); // ringed: over the step limit in this move
  // Review and the timeline's close calls check every move, which takes a second or more for a big band with many sets.
  // For a big show just opened, the moves are checked a slice at a time after the editor is up (warming the per-move
  // memo, closeCallsMemo), so the field shows at once and stays usable; Review's count and the warnings follow. Later
  // edits recheck only the moves they change. A small show is checked at once, as before.
  const [warmId, setWarmId] = useState<string | null>(null);
  const small = (s: Show) => s.performers.length * s.sets.length <= 4000;
  useEffect(() => {
    const s = checkedRef.current, id = s.id ?? '';
    if (small(s) || warmId === id) return;
    let i = 1, stop = false;
    const slice = () => {
      if (stop) return;
      const end = performance.now() + 12;
      while (i < s.sets.length && performance.now() < end) closeCallsMemo(s, i++);
      if (i < s.sets.length) setTimeout(slice); else setWarmId(id);
    };
    setTimeout(slice);
    return () => { stop = true; };
  }, [show.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const reviewed = small(checked) || warmId === checked.id ? checked : null;
  const allIssues = useMemo(() => (reviewed ? reviewShow(reviewed) : []), [reviewed]);
  const { open: issues, dismissed } = useMemo(() => splitDismissed(checked, allIssues), [checked, allIssues]);
  // The getting-started checklist: turned on for a show with Getting started, step by step (on a blank field's Start note,
  // or Help), and off with its Close (Jason: it's chosen, not pushed). Per show, what the show can't tell by itself
  // (pressed Play, opened Review, opened Share) is kept in this browser, with the checklist being on.
  const gsKey = `freeform:getting-started:${show.id}`;
  const readGs = (): Done | null => { try { const v = localStorage.getItem(gsKey); return v ? JSON.parse(v) : null; } catch { return null; } };
  const [gs, setGs] = useState<{ id?: string; did: Done | null }>(() => ({ id: show.id, did: null }));
  const gsDid = gs.id === show.id ? gs.did : readGs();
  const writeGs = (did: Done | null) => {
    try { if (did) localStorage.setItem(gsKey, JSON.stringify(did)); else localStorage.removeItem(gsKey); } catch { /* this visit only */ }
    setGs({ id: show.id, did });
  };
  const noteGs = (patch: Done) => { if (gsDid) writeGs({ ...gsDid, ...patch }); };
  useEffect(() => { if (playing && gsDid && !gsDid.played) noteGs({ played: true }); }, [playing]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (reviewing && gsDid && !gsDid.reviewed) noteGs({ reviewed: true }); }, [reviewing]); // eslint-disable-line react-hooks/exhaustive-deps
  const startGs = () => { if (!gsDid) writeGs({}); };
  const hideGs = () => writeGs(null);
  const gsSteps = gsDid ? gettingStarted(show, gsDid, issues.length) : null;
  const firstMove = show.sets.length === 2 && gettingStarted(show, {}, 0).find((x) => x.id === 'move')?.done;
  const [dismissedTip, setDismissedTip] = useState<Record<string, boolean>>({});
  const showTip = (tip: 'set' | 'shape') => !gsDid && !sbDid && !otherTab && !playing &&
    !dismissedTip[`${show.id}:${tip}`] && !readTime(`freeform:first-move:${show.id}:${tip}`);
  const dismissTip = (tip: 'set' | 'shape') => {
    writeTime(`freeform:first-move:${show.id}:${tip}`, Date.now());
    setDismissedTip((prev) => ({ ...prev, [`${show.id}:${tip}`]: true }));
  };
  // Send it to your band (Help): the same kind of checklist, from a finished move to performers' phones (Jason).
  const sbKey = `freeform:send-band:${show.id}`;
  const readSb = (): SendDone | null => { try { const v = localStorage.getItem(sbKey); return v ? JSON.parse(v) : null; } catch { return null; } };
  const [sb, setSb] = useState<{ id?: string; did: SendDone | null }>(() => ({ id: show.id, did: null }));
  const sbDid = sb.id === show.id ? sb.did : readSb();
  const writeSb = (did: SendDone | null) => {
    try { if (did) localStorage.setItem(sbKey, JSON.stringify(did)); else localStorage.removeItem(sbKey); } catch { /* this visit only */ }
    setSb({ id: show.id, did });
  };
  const noteSb = (patch: SendDone) => { if (sbDid) writeSb({ ...sbDid, ...patch }); };
  useEffect(() => { if (sharing && sbDid && !sbDid.shared) noteSb({ shared: true }); }, [sharing]); // eslint-disable-line react-hooks/exhaustive-deps
  const startSb = () => { if (!sbDid) writeSb({}); };
  const message = bandMessage(show.title, getPublishing(show.id ?? show.title, show.title)?.link ?? null);
  const sbSteps = sbDid ? sendSteps(show, sbDid, issues.length).map((x) => ({ ...x, action: {
    review: <button onClick={() => setReviewing(true)}>Open Review</button>,
    share: <button onClick={() => setSharing(true)}>Open Share…</button>,
    message: <>
      <textarea readOnly aria-label="Message for your band" value={message} rows={5} onFocus={(e) => e.currentTarget.select()} style={{ width: '100%', boxSizing: 'border-box', font: 'inherit', fontSize: 12, margin: '4px 0' }} />
      <button onClick={() => { navigator.clipboard?.writeText(message).then(() => noteSb({ copied: true }), () => noteSb({ copied: true })); }}
        title="Copy it, then paste it into your text, email, or team app">Copy the message</button>
    </>,
    rehearsal: <button onClick={() => noteSb({ rehearsal: true })}>Got it</button>,
  }[x.id] })) : null;
  // Where the blank field's note sits: the middle of an empty field; the top once there's a prop to see under it.
  const startDock = (show.props?.length ?? 0) > 0 ? 'top' : 'center';
  // In the middle of an empty field the note is the welcome screen, so it carries the full logo (Jason); docked at the top, it stays short.
  const startLogo = startDock === 'center' && <img className="start-logo" src={theme === 'light' ? '../logo-light.svg' : '../logo.svg'} alt="FreeFORM Drill" />;
  // The ways to begin a blank show: the Add performers note, and step 1 of the checklist when it's on.
  // A blank show offers one thing: get performers on the field (Jason, 2026-11-21). The field and hashes are in Show
  // settings; a show from a link or recovery code is under the show menu's Get a show back.
  const startOptions = <>
    <span className="gs-start" style={{ display: 'grid', gap: 8 }}>
      <button className="primary menu-two" onClick={() => setCounting(true)}>Enter section counts<span>How many in each section, and they're placed in rows to start from</span></button>
      <button className="menu-two" onClick={() => setRoster(true)}>Import a roster<span>Names and parts from a spreadsheet</span></button>
      <button className="link" style={{ justifySelf: 'start' }} onClick={() => { setTool('add'); setOpenAdd((n) => n + 1); }}>Or place them one at a time</button>
    </span>
    <span style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10, paddingTop: 10, borderTop: '1px solid var(--line)' }}>
      <button onClick={() => trySample()}>Open the sample show</button>
      <button onClick={() => fileRef.current?.click()}>Import drill…</button>
    </span>
  </>;
  const today = (ms: number) => new Date(ms).toDateString() === new Date().toDateString();
  const whenLabel = (ms: number) => (today(ms) ? CLOCK : SHORT_DATE).format(ms);
  const saved = saveStatus({
    browserOk: saveFailed === 'no', paused: !!otherTab, unexported, fileSavedAt, revision: show.revision, changedSincePublish: revisionLabel(show).endsWith('+ changes'),
    when: whenLabel,
  });
  // The top bar's right-hand buttons that don't fit go into More (nothing scrolls out of sight, and the bar never wraps).
  const topBar = useRef<HTMLDivElement>(null), topRoom = useRef<HTMLSpanElement>(null);
  const topWidths = useRef<Partial<Record<TopItem, number>>>({});
  const labelWidths = useRef({ long: {} as Partial<Record<TopItem, number>>, short: {} as Partial<Record<TopItem, number>> }); // Find and Support, with long and short labels
  const [tucked, setTucked] = useState(0);
  const fitTop = useCallback(() => {
    const bar = topBar.current, room = topRoom.current;
    if (!bar || !room) return;
    const short = bar.classList.contains('topbar-tight');
    bar.querySelectorAll<HTMLElement>('[data-top]').forEach((e) => {
      const k = e.dataset.top as TopItem;
      const w = e.offsetWidth + parseFloat(getComputedStyle(e).marginLeft); // with a group's tighter spacing (.tb-with)
      topWidths.current[k] = w;
      if (k === 'find' || k === 'support') labelWidths.current[short ? 'short' : 'long'][k] = w;
    });
    const { long, short: shortW } = labelWidths.current;
    const labels = (['find', 'support'] as const).reduce<number | undefined>((t, k) =>
      t === undefined || long[k] === undefined || shortW[k] === undefined ? undefined : t + Math.max(0, long[k]! - shortW[k]!), 0);
    const style = getComputedStyle(room), more = bar.querySelector<HTMLElement>('[data-top-more]')?.offsetWidth ?? 0;
    setTucked((n) => nextTucked(n, {
      overflow: bar.scrollWidth > bar.clientWidth + 1, room: room.clientWidth - parseFloat(style.paddingLeft), gap: parseFloat(getComputedStyle(bar).columnGap) || 0, more,
      widths: { ...topWidths.current, labels },
    }));
  }, []);
  useLayoutEffect(fitTop, [fitTop, tucked, show.title, show.revision, show.performers.length, saved.short, theme, bigButtons, fileError, tool]);
  useEffect(() => { const ro = new ResizeObserver(fitTop); if (topBar.current) ro.observe(topBar.current); return () => ro.disconnect(); }, [fitTop]);
  const hasTop = (k: TopItem) => !tuckedItems(tucked).includes(k);
  // The Export, Help, and View menus' items: in their menus, or in More when those menus are tucked away.
  const exportItems = (close: () => void) => <>
              <button onClick={() => { close(); setPrinting(true); }} title="Dot sheets and drill charts (print or save as PDF)">Print…</button>
              <button onClick={() => { close(); setVideo(true); }} title="An MP4 video of the show, with the music, for a group chat or the boosters">Video…</button>
  </>;
  const helpItems = (close: () => void) => <>
              <span className="menu-head">Learn</span>
              <button onClick={() => { close(); window.open(GUIDE, '_blank', 'noopener'); }} title="The step-by-step guide, with pictures (opens in a new tab)">How-to guide</button>
              <button onClick={() => { close(); startGs(); }} disabled={!!gsDid} title={gsDid ? 'The checklist is already on for this show' : 'A short checklist from a blank field to your first move, checked in Review'}>Getting started checklist</button>
              <button onClick={() => { close(); hideGs(); startSb(); }} disabled={!!sbDid} title={sbDid ? 'The checklist is already on for this show' : 'A short checklist for getting this show onto your performers\' phones, with a message to send them'}>Send it to your band</button>
              <button onClick={() => { close(); setShowKeys(true); }} title="Every keyboard shortcut on one page (or press ? anywhere in the editor)">Keyboard shortcuts</button>
              <button onClick={() => { close(); setRecovering(true); }} title="Undo, earlier versions, a missing show, a new computer, or a show you published: what happened, and the button that fixes it">Get a show back</button>
              <span className="menu-head">Examples (each opens as its own show; yours stays in My shows)</span>
              <button className="menu-two" onClick={() => { close(); trySample(); }}>Try the sample show<span>A finished 47-performer show to look around in</span></button>
              <button className="menu-two" onClick={() => { close(); trySample(true); }}>Try the practice show<span>The same show with 3 problems to find and fix, explained in its notes</span></button>
              <span className="menu-head">FreeFORM Drill</span>
              <button className="primary" onClick={() => { close(); setFeedback(true); }} title="Report a problem or suggest something: it goes straight to the developer, with no account needed">Send feedback</button>
              <button className="primary" onClick={() => { close(); window.open('https://ko-fi.com/tillerdawg', '_blank', 'noopener'); }} title="FreeFORM is free and always will be. A tip on Ko-fi helps with hosting (opens in a new tab)">Support FreeFORM</button>
              <button className="primary" onClick={() => { close(); window.open('../', '_blank', 'noopener'); }} title="FreeFORM Drill's front page: what it is, privacy, and coming from Pyware (opens in a new tab)">About FreeFORM Drill</button>
              <button className="primary" onClick={() => { close(); window.open('https://github.com/Tillerdawg/freeform-drill', '_blank', 'noopener'); }} title="FreeFORM Drill is open source: browse the code, the plan, and the decisions behind it on GitHub (opens in a new tab)">See the code on GitHub</button>
              <button className="primary" onClick={() => { close(); window.open('../licenses.txt', '_blank', 'noopener'); }} title="The open-source work FreeFORM Drill is built with, and each one's license (opens in a new tab)">Open-source credits</button>
  </>;
  const viewItems = (close: () => void) => <>
              <button aria-pressed={sideLeft} onClick={() => { close(); setSideLeft(!sideLeft); setLayoutPref('sideLeft', !sideLeft); }}><Check on={sideLeft} />Sidebar on the left</button>
              <button aria-pressed={timelineTop} onClick={() => { close(); setTimelineTop(!timelineTop); setLayoutPref('timelineTop', !timelineTop); }}><Check on={timelineTop} />Timeline at the top</button>
              <button aria-pressed={whiteField} onClick={() => { close(); setWhiteField(!whiteField); setLayoutPref('whiteField', !whiteField); }}
                title={`The ${show.surface ? 'floor' : 'field'}'s look while you write. Printed charts are always black on white.`}>
                {/* A court or a custom floor isn't green: it switches between its floor color and white. */}
                <Check on={whiteField} />{show.surface ? 'White floor' : 'White field'}</button>
              {/* A touch screen always has them. */}
              {!coarse() && <button aria-pressed={bigButtons} onClick={() => { close(); setBig(!bigButtons); setBigButtons(!bigButtons); }}
                title="Every button and box at least 44 by 44 pixels: easier to hit, with a little less room for the field"><Check on={bigButtons} />Large buttons</button>}
  </>;
  const shareLabel = show.revision ? 'Publish update…' : 'Share…';
  const support = () => window.open('https://ko-fi.com/tillerdawg', '_blank', 'noopener');
  const supportTitle = 'FreeFORM is free and always will be. A tip on Ko-fi helps with hosting (opens in a new tab)';
  // The FTL group the selection is, exactly, in the move into this set (where Add turns puts the leader's turning points).
  const ftlGroup = onSet > 0 ? show.sets[onSet].ftl?.find((g) => g.order.length === selected.size && g.order.every((id) => selected.has(id))) : undefined;
  useEffect(() => { if (tool === 'turn' && !ftlGroup) setTool('select'); }, [tool, ftlGroup]);

  // The rotate/scale frame around a selection of 2+ in Select: drag a corner to scale, the knob above it to rotate.
  const pivotAt = (pos: Record<string, Point>) => (selected.has(pivotId) ? pos[pivotId] : undefined);
  const framing = tool === 'select' && onSet >= 0 && selected.size >= 2 && !shapeEdit && !playing && !!view;
  const frameNow = () => {
    if (!framing) return null;
    const d = drag.current?.kind === 'frame' ? drag.current : null; // mid-drag: the frame as it was, turned along
    const pos = (d ? d.orig : show).sets[onSet].pos;
    const pts = [...selected].flatMap((id) => (pos[id] ? [pos[id]] : []));
    if (pts.length < 2) return null;
    const px = (coarse() ? 2 : 1) * dpr / view!.scale; // one CSS pixel (two on touch screens) in steps
    return { ...selectionFrame(pts, 12 * px, 22 * px, d?.deg, d?.kx, d?.ky, pivotAt(pos)), px };
  };

  useEffect(() => {
    if (!view) return;
    const ctx = canvasRef.current!.getContext('2d')!;
    drawField(ctx, view, fieldOf(show), fieldLook);
    if (trace && show.trace) { // under everything else, see-through
      const tr = show.trace, h = (tr.w * trace.height) / trace.width, tl = toScreen(view, { x: tr.x - tr.w / 2, y: tr.y + h / 2 });
      ctx.save(); ctx.globalAlpha = tr.opacity; ctx.drawImage(trace, tl.x, tl.y, tr.w * view.scale, h * view.scale); ctx.restore();
    }
    drawProps(ctx, view, show.props ?? [], propsAt(show, t), selectedProp, fieldLook, 12 * dpr);
    const pins = onSet >= 0 ? show.sets[onSet].labels : undefined;
    // Lettered performers show their number only when selected or pointed at, or for everyone at 300% and up, where there's
    // room (Jason): the letter's dot already marks the spot, and hundreds of numbers bury the drill. Plain dots keep their
    // labels (the label is all they have). Not while playing, since labels jump around as dots move.
    const shown = (p: Performer, m: ReturnType<typeof mark>) => selected.has(p.id) || p.id === pointedAt || (!playing && (!m.glyph || zoomPct >= 300));
    const dots = show.performers.filter((p) => positions[p.id] && faded.get(p.id) !== 'hide').map((p) => { const m = mark(show, p), dim = faded.has(p.id) || !!(focused && !focused.has(p.id)); return { id: p.id, dim, label: shown(p, m) && !dim ? m.label : '', glyph: m.glyph, at: pinGhost?.id === p.id ? pinGhost.at : positions[p.id], pin: pins?.[p.id], color: colorOf(show, p) }; });
    if (onSet >= 0) drawMarks(ctx, view, show.sets[onSet].marks ?? [], fieldLook, selectedMark);
    drawPerformers(ctx, view, dots, selected, paths, box, dpr, { warn: focused ? new Set([...warn].filter((id) => focused.has(id))) : warn, crowd, lasso, look: fieldLook, stuck: shapeEdit?.pins ? new Set(Object.keys(shapeEdit.pins)) : undefined });
    if (ftlGroup?.turns) drawShape(ctx, view, [], false, ftlGroup.turns, [], [], fieldLook); // the selected FTL group's turns: drag to move
    if (!shapeEdit && keyHandle !== null && ftlGroup?.turns?.[keyHandle]) drawHandleFocus(ctx, view, ftlGroup.turns[keyHandle]); // the one the keyboard is on
    const fr = frameNow();
    if (fr) {
      // A chosen pivot (Around) gets a cross on its spot, so it's clear what the knob and corners turn around.
      const k = 18 * fr.px, c = fr.c, cross: [Point, Point][] = pivotAt(show.sets[onSet].pos) ? [[{ x: c.x - k, y: c.y }, { x: c.x + k, y: c.y }], [{ x: c.x, y: c.y - k }, { x: c.x, y: c.y + k }]] : [];
      drawShape(ctx, view, fr.corners, true, [...fr.corners, fr.knob], [false, false, false, false, true], [[fr.stem, fr.knob], ...cross], fieldLook);
    }
    if (shapeEdit) {
      const sh = shapeEdit.shape;
      const [a, b] = sh.handles;
      const guide = sh.kind === 'block' || sh.kind === 'text'
        ? { pts: [a, { x: b.x, y: a.y }, b, { x: a.x, y: b.y }], closed: true }
        : samplePath(sh);
      const h = sh.handles;
      const arms: [Point, Point][] = sh.kind === 'bezier'
        ? h.flatMap((p, k) => (k % 3 === 1 ? [[h[k - 1], p] as [Point, Point]] : k % 3 === 2 ? [[h[k + 1], p] as [Point, Point]] : []))
        : [];
      drawShape(ctx, view, guide.pts, guide.closed, h, h.map((_, k) => isControl(sh, k)), arms, fieldLook);
      if (keyHandle !== null && h[keyHandle]) drawHandleFocus(ctx, view, h[keyHandle]);
    }
  }, [view, show, positions, selected, paths, box, lasso, warn, crowd, shapeEdit, keyHandle, onSet, selectedMark, selectedProp, playing, t, theme, tool, trace, faded, focused, fieldLook, pivotId, pointedAt, pinGhost]);

  // Empty text notes are removed as soon as they're not the one being edited (no timing to get wrong).
  useEffect(() => {
    if (show.sets.some((st) => st.marks?.some((m) => m.kind === 'text' && !m.text.trim() && m.id !== selectedMark))) {
      setShow((sh) => ({ ...sh, sets: sh.sets.map((st, i) => {
        const keep = st.marks?.filter((m) => !(m.kind === 'text' && !m.text.trim() && m.id !== selectedMark));
        return keep && keep.length !== st.marks!.length ? (setMarks(sh, i, () => keep).sets[i]) : st;
      }) }));
    }
  }, [selectedMark, show, setShow]);
  useEffect(() => { setSelectedMark(null); }, [onSet]);
  useEffect(() => { if (selectedMark && !show.sets[onSet]?.marks?.some((m) => m.id === selectedMark)) setSelectedMark(null); }, [show, onSet, selectedMark]); // undone or deleted: no Delete markup for nothing
  useEffect(() => { if (selectedProp && !show.props?.some((x) => x.id === selectedProp)) setSelectedProp(null); }, [show, selectedProp]);

  useEffect(() => { if (!shapeEdit) setPinMode(false); }, [shapeEdit]); // Pin is for the open shape only
  // Leaving the set (scrubbing, undo, deleting performers) ends shape editing.
  useEffect(() => {
    if (shapeEdit && (onSet !== shapeEdit.set || shapeEdit.order.some((id) => !show.performers.some((p) => p.id === id)))) setShapeEdit(null);
  }, [onSet, show, shapeEdit]);

  // Adjust spacing ends when the set or the selection changes (deleting a performer changes the selection too).
  useEffect(() => {
    if (spacing && (onSet !== spacing.set || selected.size !== spacing.ids.length || spacing.ids.some((id) => !selected.has(id)))) setSpacing(null);
  }, [onSet, selected, spacing]);
  /** Close the hole in the selected form (Adjust spacing): starts with FreeFORM's suggestion. */
  const startSpacing = () => {
    if (onSet < 0 || selected.size < 3) return;
    setShapeEdit(null);
    openTab('select');
    const ids = [...selected], form = readForm(show.sets[onSet].pos, ids), mode = suggestMode(form);
    const s: SpacingSession = { set: onSet, ids, base: show, mode, form };
    setSpacing(s);
    if (form.hole !== null) setShow(spacingStep(show, s, mode, onlyRef.current !== null)); // a finished show: setShow leaves This set only to it
  };
  /** Another mode, from the show before Adjust spacing began, in the same undo step. */
  const spacingMode = (mode: SpacingMode) => {
    if (!spacing || spacing.form.hole === null) return;
    setSpacing({ ...spacing, mode });
    holdNext.current = true;
    setShow(spacingStep(show, spacing, mode, onlyRef.current !== null));
  };

  /** Ids dealt the way `by` says: Keep order needs them in rank order first. */
  const dealt = (shape: Shape, ids: string[], base: Show, i: number, by: AssignBy, pins?: Record<string, number>) =>
    dealShape(shape, by === 'order' ? inRankOrder(base, ids) : ids, base, i, by, pins);
  /** Pick how spots are dealt, dealing the open shape's spots again the new way. */
  const setAssign = (by: AssignBy) => {
    setAssignBy(by);
    if (!shapeEdit) return;
    const order = dealt(shapeEdit.shape, shapeEdit.order.filter(Boolean), shapeEdit.base, shapeEdit.set, by, shapeEdit.pins);
    setShapeEdit({ ...shapeEdit, order, assignBy: by });
    applyShape(shapeEdit.shape, order, shapeEdit.base);
  };
  /** Pin a performer to one of the open shape's spots (null unpins), and deal everyone else again around them. */
  const pinTo = (id: string, spot: number | null) => {
    if (!shapeEdit) return;
    const pins = Object.fromEntries(Object.entries(shapeEdit.pins ?? {}).filter(([who, k]) => who !== id && k !== spot));
    if (spot !== null) pins[id] = spot;
    const order = dealt(shapeEdit.shape, shapeEdit.order.filter(Boolean), shapeEdit.base, shapeEdit.set, shapeEdit.assignBy ?? 'travel', pins);
    setShapeEdit({ ...shapeEdit, order, pins });
    applyShape(shapeEdit.shape, order, shapeEdit.base);
  };
  /** The two selected performers trade spots in this set (after a shape, a soloist into the center, say). */
  const swapTwo = () => { const [a, b] = [...selected]; if (a && b && onSet >= 0) setShow((s) => swapSpots(s, onSet, a, b)); };

  /** Lay the shape's performers onto its spots in the current set. */
  const applyShape = (shape: Shape, order: string[], base: Show) => {
    const spots = slots(shape, order.length);
    setShow((s) => placeInSet(s, onSet, Object.fromEntries(order.map((id, k) => [id, spots[k]])), base));
  };

  const setIndependent = (on: boolean) => setShapeEdit((edit) => edit?.shape.kind === 'bezier' ? { ...edit, handleMode: on ? 'independent' : 'smooth' } : edit);
  const startShape = (kind: ShapeKind) => {
    if (onSet < 0 || selected.size < 2) return;
    if (onSet === 1 && show.sets.length === 2 && showTip('shape')) dismissTip('shape');
    openTab('select'); // the shape's options are in the Select tab
    setSpacing(null);
    const ids = [...selected];
    const here = ids.map((id) => show.sets[onSet].pos[id]);
    const prev = shapeEdit && shapeEdit.shape.kind === kind ? shapeEdit.shape : null;
    const shape = prev ?? fitShape(kind, here);
    const base = shapeEdit?.set === onSet ? shapeEdit.base : show; // switching shapes keeps the show from before the first one
    const pins = shapeEdit?.set === onSet ? shapeEdit.pins : undefined; // switching shapes keeps the pins
    const order = dealt(shape, ids, base, onSet, assignBy, pins);
    setShapeEdit({ shape, order, set: onSet, base, handleMode: prev ? shapeEdit?.handleMode : undefined, assignBy, pins });
    applyShape(shape, order, base);
  };

  const updateShape = (patch: Partial<Shape>) => {
    if (!shapeEdit) return;
    const shape = patch.text !== undefined ? fitText({ ...shapeEdit.shape, ...patch }) : { ...shapeEdit.shape, ...patch };
    let order = shapeEdit.order;
    // New letters (new spots), or Closest dot (every change: each performer keeps the spot nearest where they stood): deal again.
    if (patch.text !== undefined || shapeEdit.assignBy === 'closest') order = dealt(shape, order.filter(Boolean), shapeEdit.base, shapeEdit.set, shapeEdit.assignBy ?? 'travel', shapeEdit.pins);
    setShapeEdit({ ...shapeEdit, shape, order });
    applyShape(shape, order, shapeEdit.base);
  };

  const moveShapeHandle = (i: number, p: Point, independent = false) => {
    if (!shapeEdit) return;
    const mode = shapeEdit.handleMode;
    updateShape(moveHandle(shapeEdit.shape, i, p, independent || mode === 'independent', mode === 'smooth'));
  };

  // Trackpad/mouse wheel pans; pinch or ctrl+wheel zooms around the cursor.
  useEffect(() => {
    const c = canvasRef.current!;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const sx = e.offsetX * dpr, sy = e.offsetY * dpr;
      setView((v) => {
        if (!v) return v;
        if (!e.ctrlKey && !e.metaKey) return { ...v, ox: v.ox - e.deltaX * dpr, oy: v.oy - e.deltaY * dpr };
        const scale = Math.min(Math.max(v.scale * Math.exp(-e.deltaY * 0.01), 2 * dpr), 120 * dpr);
        const k = scale / v.scale;
        return { scale, ox: sx - (sx - v.ox) * k, oy: sy - (sy - v.oy) * k };
      });
    };
    c.addEventListener('wheel', onWheel, { passive: false });
    return () => c.removeEventListener('wheel', onWheel);
  }, [dpr]);

  const fit = () => { const c = canvasRef.current!; setView(fitHere(c, fieldOf(show))); };
  const framePerformers = (points: Point[]) => {
    const c = canvasRef.current;
    if (!c?.width || !c.height || !points.length) return;
    const xs = points.map(({ x }) => x), ys = points.map(({ y }) => y);
    const left = Math.min(...xs), right = Math.max(...xs), front = Math.min(...ys), back = Math.max(...ys);
    const top = Math.min(c.height / 4, (big() ? 64 : 48) * dpr);
    const scale = Math.min(fitHere(c, fieldOf(show)).scale * 3, c.width / (right - left + 12), (c.height - top) / (back - front + 12));
    setView({ scale, ox: (c.width - (left + right) * scale) / 2, oy: (c.height + top + (front + back) * scale) / 2 });
  };
  const findPerformer = (id: string) => {
    const p = show.performers.find((p) => p.id === id);
    if (!p) return;
    setPlaying(false); setShapeEdit(null); setSelectedProp(null); setSelectedMark(null); setTool('select'); setReviewFocus(null);
    if (lookOf(look, p)) {
      const next = { ...look }; delete next[p.section]; delete next[p.id]; setLook(next);
    }
    setSelected(new Set([id]));
    if (positions[id]) framePerformers([positions[id]]);
    else setNotice({ t, text: `${label(show, p)} has no spot here.` });
  };
  /** Find picked a group: select its performers, showing any that were dimmed or hidden. */
  const findGroup = (id: string) => {
    const g = show.groups?.find((x) => x.id === id);
    if (!g) return;
    setPlaying(false); setShapeEdit(null); setSelectedProp(null); setSelectedMark(null); setTool('select'); setReviewFocus(null);
    const ids = groupMembers(show, g), ps = show.performers.filter((p) => ids.includes(p.id));
    if (ps.some((p) => lookOf(look, p))) { const next = { ...look }; for (const p of ps) { delete next[p.section]; delete next[p.id]; } setLook(next); }
    setSelected(new Set(ids));
    const at = ids.flatMap((x) => positions[x] ?? []);
    if (at.length) framePerformers(at);
  };
  // Zoom as a percent of Fit: 100% shows the whole field.
  const zoomPct = view && canvasRef.current?.width ? Math.round((100 * view.scale) / fitView(canvasRef.current.width, canvasRef.current.height, fieldOf(show)).scale) : 100;
  /** Zoom around the middle of the field's window, within the wheel's limits. */
  const zoomBy = (k: number) => setView((v) => {
    if (!v) return v;
    const c = canvasRef.current!, sx = c.width / 2, sy = c.height / 2;
    const scale = Math.min(Math.max(v.scale * k, 2 * dpr), 120 * dpr), r = scale / v.scale;
    return { scale, ox: sx - (sx - v.ox) * r, oy: sy - (sy - v.oy) * r };
  });

  const fieldBox = useRef<HTMLDivElement>(null);
  const onField = () => !!fieldBox.current && (fieldBox.current.matches(':hover') || fieldBox.current.contains(document.activeElement));
  // Handles by keyboard, for an open shape and for the selected follow-the-leader group's turns (a custom path's points):
  // Tab and Shift+Tab step through them (past the last one, Tab goes on to the page as usual), arrows move the one you're on
  // (Shift 4 steps, Option/Alt half a step), Enter keeps it, Esc puts it back. Tab only picks a handle when nothing else
  // has focus (after clicking the field, or a shape's shortcut key).
  type KeyTarget = { pts: Point[]; noun: string; name: (k: number) => string; move: (k: number, p: Point) => void; snapshot: unknown; restore: (snap: unknown) => void };
  const keyTarget = (): KeyTarget | null => {
    if (shapeEdit) {
      const sh = shapeEdit.shape, title = SHAPES.find((x) => x[0] === sh.kind)?.[1] ?? 'Shape';
      return { pts: sh.handles, noun: 'Handle', name: (k) => `${title}, ${handleName(sh, k)}`, move: (k, p) => moveShapeHandle(k, p), snapshot: sh, restore: (x) => updateShape(x as Shape) };
    }
    const g = ftlGroup;
    if (g?.turns?.length && onSet > 0 && (tool === 'select' || tool === 'turn')) {
      const leader = g.order[0], who = label(show, show.performers.find((x) => x.id === leader)!), custom = g.order.length === 1, turns = g.turns;
      return {
        pts: turns, noun: custom ? 'Point' : 'Turn',
        name: (k) => (custom ? `Custom path for ${who}, point ${k + 1}` : `Follow the leader (${who} leads), turn ${k + 1}`),
        move: (k, p) => setShow((s) => setFtlTurns(s, onSet, leader, turns.map((x, j) => (j === k ? p : x)))),
        snapshot: turns, restore: (x) => setShow((s) => setFtlTurns(s, onSet, leader, x as Point[])),
      };
    }
    return null;
  };
  useEffect(() => { setKeyHandle(null); keyHandleStart.current = null; }, [!!shapeEdit, shapeEdit?.shape.kind, selected, onSet]); // eslint-disable-line react-hooks/exhaustive-deps
  const handleKeys = (e: KeyboardEvent, el: HTMLElement): boolean => {
    const kt = keyTarget();
    if (!kt || e.metaKey || e.ctrlKey) return false;
    const n = kt.pts.length;
    const say = (k: number, p: Point, more = '') => setNotice({ t, text: `${kt.name(k)}: ${readout(p, fieldOf(show))}${more}` });
    const done = () => { setKeyHandle(null); keyHandleStart.current = null; setNotice(null); };
    if (e.key === 'Tab' && !e.altKey && (keyHandle !== null || el === document.body || !!fieldBox.current?.contains(el))) {
      const next = keyHandle === null ? (e.shiftKey ? n - 1 : 0) : keyHandle + (e.shiftKey ? -1 : 1);
      if (next < 0 || next >= n) { done(); return false; }
      e.preventDefault();
      setKeyHandle(next); keyHandleStart.current = kt.snapshot;
      say(next, kt.pts[next], `. ${kt.noun} ${next + 1} of ${n}: arrows move it, Enter keeps it, Esc puts it back.`);
      return true;
    }
    if (keyHandle === null || !kt.pts[keyHandle] || (el !== document.body && !fieldBox.current?.contains(el))) return false;
    if (e.key.startsWith('Arrow')) {
      e.preventDefault();
      const by = e.shiftKey ? 4 : e.altKey ? 0.5 : 1, h = kt.pts[keyHandle];
      const p = { x: h.x + (e.key === 'ArrowRight' ? by : e.key === 'ArrowLeft' ? -by : 0), y: h.y + (e.key === 'ArrowUp' ? by : e.key === 'ArrowDown' ? -by : 0) };
      kt.move(keyHandle, p);
      say(keyHandle, p);
      return true;
    }
    if (e.key === 'Enter') { e.preventDefault(); done(); return true; }
    if (e.key === 'Escape') { e.preventDefault(); if (keyHandleStart.current) kt.restore(keyHandleStart.current); done(); return true; }
    return false;
  };

  // Keyboard shortcuts (ignored while typing in a field).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      // ⌘S / Ctrl+S, even while typing: save to the file chosen last time, or ask where. Never the browser's "save page".
      if ((e.metaKey || e.ctrlKey) && (e.key === 's' || e.key === 'S')) { e.preventDefault(); saveRef.current(true); return; }
      if (printing || document.querySelector('[role=dialog]') || el.closest('input, select, textarea')) return; // text fields keep the browser's own undo
      if (e.defaultPrevented) return; // a control used the key itself (arrows reordering sections)
      // An arrow on a control reached with the keyboard belongs to that control: never nudge the drill or the playhead
      // behind it. (After a mouse click on a button, it isn't :focus-visible, so arrows still nudge the selection.)
      if (e.key.startsWith('Arrow') && el.closest('button, [role=button], [role=tab], summary, a') && el.matches(':focus-visible')) return;
      if (handleKeys(e, el)) return; // an open shape's handles, or a group's turns: Tab, arrows, Enter, Esc
      boundary.current = true;
      const mod = e.metaKey || e.ctrlKey;
      if (mod && (e.key === 'z' || e.key === 'Z')) { e.preventDefault(); step(e.shiftKey ? 'redo' : 'undo'); }
      else if (mod && (e.key === 'y' || e.key === 'Y')) { e.preventDefault(); step('redo'); }
      // ⌘+, ⌘−, and ⌘0 zoom the field while the mouse is over it (or a zoom button has focus); anywhere else they're the
      // browser's own page zoom, which people with low vision rely on.
      else if (mod && onField() && (e.key === '=' || e.key === '+' || e.key === '-' || e.key === '_')) { e.preventDefault(); zoomBy(e.key === '-' || e.key === '_' ? 1 / 1.25 : 1.25); }
      else if (mod && onField() && e.key === '0') { e.preventDefault(); fit(); }
      else if (mod && (e.key === 'a' || e.key === 'A')) { e.preventDefault(); setSelected(new Set(show.performers.filter((p) => !faded.has(p.id)).map((p) => p.id))); }
      else if (mod && (e.key === 'c' || e.key === 'C') && selected.size && onSet >= 0) { e.preventDefault(); copySpots(); }
      else if (mod && (e.key === 'v' || e.key === 'V') && clip && onSet >= 0) { e.preventDefault(); pasteSpots(); }
      else if (mod) return; // leave other shortcuts to the browser
      else if (e.key === '?') { e.preventDefault(); setShowKeys(true); }
      else if (e.key === ' ') {
        if (el.closest('button, summary')) return; // Space activates a focused control instead of starting playback.
        e.preventDefault();
        if (clickOn) wakeClick();
        setPlaying((p) => !p);
      }
      else if (e.key.startsWith('Arrow') && selectedProp && !selected.size && onSet >= 0 && !playing && show.sets[onSet].props?.[selectedProp]) {
        // Nudge the picked prop, like performers: 1 step, Shift 4 steps, Option/Alt half a step. Up is up on the screen.
        e.preventDefault();
        const n = e.shiftKey ? 4 : e.altKey ? 0.5 : 1, spot = show.sets[onSet].props![selectedProp];
        const q = { ...spot, x: spot.x + (e.key === 'ArrowRight' ? n : e.key === 'ArrowLeft' ? -n : 0), y: spot.y + (e.key === 'ArrowUp' ? n : e.key === 'ArrowDown' ? -n : 0) };
        setShow((s) => placeProp(s, onSet, selectedProp, q));
        setNotice({ t, text: `${show.props?.find((x) => x.id === selectedProp)?.name ?? 'Prop'} center: ${readout(q, fieldOf(show))}` });
      }
      else if (e.key.startsWith('Arrow') && selected.size && onSet >= 0 && !playing) {
        // Nudge the selection: 1 step, Shift 4 steps, Option/Alt half a step. Up is up on the screen.
        e.preventDefault();
        const n = e.shiftKey ? 4 : e.altKey ? 0.5 : 1;
        const dx = e.key === 'ArrowRight' ? n : e.key === 'ArrowLeft' ? -n : 0, dy = e.key === 'ArrowUp' ? n : e.key === 'ArrowDown' ? -n : 0;
        const pos = show.sets[onSet].pos, by = (q: Point) => ({ x: q.x + dx, y: q.y + dy });
        const moves = Object.fromEntries([...selected].flatMap((id) => (pos[id] ? [[id, by(pos[id])]] : [])));
        const group = ftlGroup?.turns ? ftlGroup : undefined; // a whole FTL group brings its leader's turns along, as when dragged
        setShapeEdit(null); // a shape still open would put them back on its spots
        setShow((s) => { const m = placeInSet(s, onSet, moves); return group ? setFtlTurns(m, onSet, group.order[0], group.turns!.map(by)) : m; });
      }
      else if (e.key === 'ArrowRight') { e.preventDefault(); setT((x) => Math.min(total, Math.floor(x) + 1)); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); setT((x) => Math.max(0, Math.ceil(x) - 1)); }
      else if ((e.key === 'Delete' || e.key === 'Backspace') && selectedProp) { setShow((s) => removeProp(s, selectedProp)); setSelectedProp(null); }
      else if ((e.key === 'Delete' || e.key === 'Backspace') && selectedMark && onSet >= 0) {
        setShow((s) => setMarks(s, onSet, (ms) => ms.filter((m) => m.id !== selectedMark))); setSelectedMark(null);
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && selected.size) {
        const ids = [...selected];
        void confirmDelete(show, ids).then((yes) => { if (yes) { setShow((s) => removePerformers(s, new Set(ids))); setSelected(new Set()); } });
      } else if (e.key === 'Escape') { if (tool !== 'select') setTool('select'); /* any other tool (Add, Text, Arrow, Draw, turns): back to Select */ else if (shapeEdit) setShapeEdit(null); else if (spacing) setSpacing(null); else { setSelected(new Set()); setSelectedMark(null); setSelectedProp(null); } }
      else if (e.key === 'v' || e.key === 'V') setTool('select');
      else if (e.key === 'a' || e.key === 'A') setTool('add');
      else if (e.key === 't' || e.key === 'T') setTool('text');
      else if (e.key === 'f' || e.key === 'F') fit();
      else {
        const sh = SHAPES.find(([, , key]) => key === e.key.toUpperCase());
        if (sh) startShape(sh[0]); // does nothing without 2 or more performers selected in a set
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selected, total, hist, show, shapeEdit, spacing, keyHandle, t, printing, selectedMark, selectedProp, onSet, tool, playing, view, clip, faded, clickOn]);

  const world = (e: React.PointerEvent) => toWorld(view!, e.nativeEvent.offsetX * dpr, e.nativeEvent.offsetY * dpr);

  const hit = (p: Point, touch = false) => {
    const r = Math.max(0.7, ((touch ? 22 : 10) * dpr) / view!.scale); // at least ~10px to grab when zoomed out (a 44px circle for a finger)
    let best: string | undefined, bd = r;
    for (const [id, q] of Object.entries(positions)) {
      if (faded.has(id)) continue; // dimmed and hidden sections can't be picked
      const d = Math.hypot(q.x - p.x, q.y - p.y);
      if (d <= bd) { bd = d; best = id; }
    }
    return best;
  };

  const fingers = () => {
    const [a, b] = [...touches.current.values()];
    return { mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, dist: Math.hypot(a.x - b.x, a.y - b.y) };
  };
  // A second finger: take back whatever the first one started (a dot added, a drag, a box), then pan and zoom instead.
  const cancelGesture = () => {
    const a = atDown.current;
    drag.current = null; atDown.current = null; setBox(undefined); setLasso(undefined);
    if (!a) return;
    // Put the show back exactly as it was when that finger came down. (Not Undo: if the finger's change isn't in the
    // history yet, Undo would take back the change before it, like a performer just placed with the Pencil.)
    if (show !== a.show) {
      setHist((h) => (h.past.at(-1) === a.show ? { ...h, past: h.past.slice(0, -1) } : h));
      lastShow.current = a.show; // not a new change to record
      setShowRaw(a.show);
    }
    setSelected(a.selected); setSelectedMark(a.mark); setShapeEdit(a.shape);
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!view) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const touch = e.pointerType === 'touch';
    if (e.pointerType === 'pen') penSeen.current = true;
    if (touch) {
      touches.current.set(e.pointerId, { x: e.nativeEvent.offsetX * dpr, y: e.nativeEvent.offsetY * dpr });
      if (touches.current.size >= 2) {
        if (!pinch.current) {
          if (!penSeen.current) cancelGesture();
          else if (drag.current?.kind === 'handle') { drag.current = null; atDown.current = null; } // keep the Pencil edit up to the pinch
          pinch.current = { v: view, ...fingers() };
        }
        return;
      }
      if (penSeen.current) return; // Pencil in use: one finger or a resting palm does nothing; the Pencil edits
    }
    if (pinch.current) return;
    atDown.current = { show, selected, mark: selectedMark, shape: shapeEdit };
    const add = e.shiftKey || adding;
    if (e.button === 1 || e.button === 2 || handPan) { drag.current = { kind: 'pan', x: e.clientX, y: e.clientY }; return; }
    const p = world(e);
    const grab = Math.max(HANDLE_PX * 1.5, touch ? 22 : 0) * dpr; // a handle's reach: 44px across for a finger
    if (shapeEdit) {
      let nearest = -1, best = Infinity;
      if (!pinMode) shapeEdit.shape.handles.forEach((h, i) => {
        const q = toScreen(view, h);
        const dx = q.x - e.nativeEvent.offsetX * dpr, dy = q.y - e.nativeEvent.offsetY * dpr;
        const d = Math.hypot(dx, dy);
        if (Math.abs(dx) <= grab && Math.abs(dy) <= grab && d < best) { nearest = i; best = d; }
      });
      if (nearest >= 0) { drag.current = { kind: 'handle', i: nearest, pointerId: e.pointerId, start: p, at: [e.clientX, e.clientY] }; return; }
      const who = hit(p, touch);
      if (who && shapeEdit.order.includes(who)) { drag.current = { kind: 'pin', id: who, at: [e.clientX, e.clientY] }; return; } // drag to a spot to pin, or tap to pin in place
      setShapeEdit(null); // clicking elsewhere finishes the shape
    }
    // A selected FTL group's turns have handles: grab one to move that turn (in Select or Add turns).
    if (ftlGroup?.turns && (tool === 'select' || tool === 'turn')) {
      const r = grab;
      const k = ftlGroup.turns.findIndex((h) => { const q = toScreen(view, h); return Math.abs(q.x - e.nativeEvent.offsetX * dpr) <= r && Math.abs(q.y - e.nativeEvent.offsetY * dpr) <= r; });
      if (k >= 0) { drag.current = { kind: 'turn', k }; return; }
    }
    const fr = frameNow();
    if (fr) {
      const near = (h: Point) => { const q = toScreen(view, h); return Math.abs(q.x - e.nativeEvent.offsetX * dpr) <= grab && Math.abs(q.y - e.nativeEvent.offsetY * dpr) <= grab; };
      const mode = near(fr.knob) ? 'rotate' : fr.corners.some(near) ? 'scale' : null;
      if (mode) { drag.current = { kind: 'frame', mode, c: fr.c, pivot: !!pivotAt(show.sets[onSet].pos), down: p, orig: show, ids: [...selected], deg: 0, kx: 1, ky: 1 }; return; }
    }
    if ((tool === 'text' || tool === 'arrow' || tool === 'draw') && onSet >= 0) {
      e.preventDefault(); // keep the click from pulling focus off the note's text box
      const id = newId('m');
      const q = tool === 'text' ? snapTo(p, snap) : p;
      const mark: Mark = tool === 'text' ? { id, kind: 'text', at: q, text: '' }
        : tool === 'arrow' ? { id, kind: 'arrow', from: snapTo(p, snap), to: snapTo(p, snap) }
        : { id, kind: 'ink', pts: [p] };
      setShow((s) => setMarks(s, onSet, (ms) => [...ms, mark]));
      setSelected(new Set());
      setSelectedMark(id);
      if (tool !== 'text') drag.current = { kind: tool === 'arrow' ? 'arrow' : 'ink', id };
      return;
    }
    if (tool === 'turn') {
      if (ftlGroup) setShow((s) => setFtlTurns(s, onSet, ftlGroup.order[0], [...(ftlGroup.turns ?? []), snapTo(p, snap)]));
      return;
    }
    if (tool === 'add') {
      if (onSet < 0 && t <= starts.at(-1)!) setNotice({ text: `${previewing()}. Click a set's button to add performers there.`, t });
      if (!section || onSet < 0) return; // mid-move: select only, no edits
      const r = addPerformer(show, section, snapTo(p, snap));
      setShow(r.show);
      setSelected(new Set([r.id]));
      return;
    }
    const id = hit(p, touch);
    if (id) {
      setSelectedMark(null); setSelectedProp(null);
      let sel = selected;
      if (add) {
        sel = new Set(selected);
        if (sel.has(id)) sel.delete(id); else sel.add(id);
      } else if (!selected.has(id)) sel = new Set([id]);
      setSelected(sel);
      if (onSet < 0 && t <= starts.at(-1)!) setNotice({ text: `${previewing()}. Click a set's button to move performers there.`, t });
      if (sel.has(id) && onSet >= 0) {
        const orig = Object.fromEntries([...sel].map((k) => [k, show.sets[onSet].pos[k]]));
        // Dragging a whole FTL group brings its leader's turns along.
        const group = onSet > 0 ? show.sets[onSet].ftl?.find((g) => g.turns && g.order.length === sel.size && g.order.every((k) => sel.has(k))) : undefined;
        drag.current = { kind: 'move', start: p, anchor: id, orig, at: [e.clientX, e.clientY], turns: group?.turns };
      }
    } else {
      const m = onSet >= 0 ? hitMark(show.sets[onSet].marks ?? [], p, Math.max(0.5, ((touch ? 16 : 6) * dpr) / view.scale)) : undefined;
      if (m) {
        setSelected(new Set());
        setSelectedMark(m.id);
        drag.current = { kind: 'mark', id: m.id, start: p, orig: m, at: [e.clientX, e.clientY] };
        setSelectedProp(null);
        return;
      }
      setSelectedMark(null);
      const pr = onSet >= 0 && !add ? hitProp(show, show.sets[onSet].props ?? {}, p, Math.max(0.3, ((touch ? 12 : 4) * dpr) / view.scale)) : undefined;
      if (pr) { // a prop: select and drag it (performers on top of it are hit first)
        setSelected(new Set()); setSelectedProp(pr);
        drag.current = { kind: 'prop', id: pr, start: p, orig: show.sets[onSet].props![pr], at: [e.clientX, e.clientY] };
        return;
      }
      setSelectedProp(null);
      drag.current = e.altKey || lassoOn ? { kind: 'lasso', pts: [p], add } : { kind: 'box', a: p, b: p, add };
      if (!add) setSelected(new Set());
    }
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!view) return;
    if (touches.current.has(e.pointerId)) {
      touches.current.set(e.pointerId, { x: e.nativeEvent.offsetX * dpr, y: e.nativeEvent.offsetY * dpr });
      if (touches.current.size >= 2 && pinch.current) {
        const f = fingers(), g = pinch.current;
        setView(pinchView(g.v, g.mid, f.mid, g.dist, f.dist, 2 * dpr, 120 * dpr)); // the same limits as the wheel
        return;
      }
      if (penSeen.current) return; // a lone finger or palm while the Pencil is in use
    }
    const p = world(e);
    setHover(`Pointer: ${readout(p, fieldOf(show))}`); // labeled: it's where the mouse is, not the selected performer's spot (Jason)
    setPointedAt(e.pointerType === 'mouse' ? hit(p) ?? '' : '');
    const d = drag.current;
    if (!d) return;
    // A click isn't a drag: nothing moves (or snaps to the grid) until the pointer has really traveled.
    if (d.kind === 'handle' && d.pointerId !== e.pointerId) return;
    if ((d.kind === 'move' || d.kind === 'mark' || d.kind === 'prop' || d.kind === 'handle' || d.kind === 'pin') && !d.moved) {
      if (Math.hypot(e.clientX - d.at[0], e.clientY - d.at[1]) < 4) return;
      d.moved = true;
    }
    if (d.kind === 'pin') { setPinGhost({ id: d.id, at: p }); return; }
    if (d.kind === 'pan') {
      const dx = (e.clientX - d.x) * dpr, dy = (e.clientY - d.y) * dpr;
      drag.current = { ...d, x: e.clientX, y: e.clientY };
      setView({ ...view, ox: view.ox + dx, oy: view.oy + dy });
    } else if (d.kind === 'box') {
      drag.current = { ...d, b: p };
      setBox([d.a, p]);
    } else if (d.kind === 'lasso') {
      d.pts.push(p);
      setLasso([...d.pts]);
    } else if (d.kind === 'mark') {
      const q = snapTo({ x: p.x - d.start.x, y: p.y - d.start.y }, d.orig.kind === 'ink' ? 0 : snap);
      setShow((s) => setMarks(s, onSet, (ms) => ms.map((m) => (m.id === d.id ? moveMark(d.orig, q.x, q.y) : m))));
    } else if (d.kind === 'prop') {
      const q = snapTo({ x: d.orig.x + p.x - d.start.x, y: d.orig.y + p.y - d.start.y }, snap);
      if (d.moved) setHover(`${show.props?.find((x) => x.id === d.id)?.name ?? 'Prop'} center: ${readout(q, fieldOf(show))}`); // the prop's center, not the pointer
      setShow((s) => placeProp(s, onSet, d.id, { ...d.orig, ...q }, atDown.current?.show));
    } else if (d.kind === 'arrow') {
      setShow((s) => setMarks(s, onSet, (ms) => ms.map((m) => (m.id === d.id && m.kind === 'arrow' ? { ...m, to: snapTo(p, snap) } : m))));
    } else if (d.kind === 'ink') {
      setShow((s) => setMarks(s, onSet, (ms) => ms.map((m) => (m.id === d.id && m.kind === 'ink' ? { ...m, pts: addInk(m.pts, p) } : m))));
    } else if (d.kind === 'turn') {
      if (!ftlGroup?.turns) return;
      const q = snapTo(p, snap), leader = ftlGroup.order[0], turns = ftlGroup.turns.map((x, k) => (k === d.k ? q : x));
      setShow((s) => setFtlTurns(s, onSet, leader, turns));
    } else if (d.kind === 'frame') {
      const { deg, kx, ky } = frameDrag(d.mode, d.c, d.down, p);
      Object.assign(d, { deg, kx, ky });
      setShow(() => rotateScale(d.orig, onSet, d.ids, deg, kx, ky, d.pivot ? d.c : undefined));
      const who = d.pivot ? show.performers.find((x) => x.id === pivotId) : undefined, around = who ? ` around ${label(show, who)}` : '';
      setHover(d.mode === 'rotate' ? `Rotate ${Math.abs(deg)}° ${deg > 0 ? 'counterclockwise' : deg < 0 ? 'clockwise' : ''}${around}` : `Side to side ${Math.round(kx * 100)}% · front to back ${Math.round(ky * 100)}%${around}`);
    } else if (d.kind === 'handle') {
      const h = atDown.current?.shape?.shape.handles[d.i];
      if (h) moveShapeHandle(d.i, snapTo({ x: h.x + p.x - d.start.x, y: h.y + p.y - d.start.y }, snap), e.altKey);
    } else {
      // Snap the grabbed performer; the rest of the selection keeps its shape.
      const a0 = d.orig[d.anchor];
      const a1 = snapTo({ x: a0.x + p.x - d.start.x, y: a0.y + p.y - d.start.y }, snap);
      const dx = a1.x - a0.x, dy = a1.y - a0.y;
      if (d.moved) setHover(`${label(show, show.performers.find((x) => x.id === d.anchor)!)}: ${readout(a1, fieldOf(show))}`); // where the grabbed performer lands, not the pointer
      const moves = Object.fromEntries(Object.entries(d.orig).map(([k, q]) => [k, { x: q.x + dx, y: q.y + dy }]));
      const leader = d.turns && ftlGroup?.order[0];
      setShow((s) => { const m = placeInSet(s, onSet, moves, atDown.current?.show); return leader ? setFtlTurns(m, onSet, leader, d.turns!.map((q) => ({ x: q.x + dx, y: q.y + dy }))) : m; });
    }
  };

  const liftFinger = (e: React.PointerEvent) => {
    touches.current.delete(e.pointerId);
    if (touches.current.size < 2) pinch.current = null; // the finger left behind does nothing until it lifts
  };
  const onPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const finger = touches.current.has(e.pointerId);
    liftFinger(e);
    if (finger && penSeen.current) return; // fingers only pan and zoom: what's under way belongs to the Pencil
    if (drag.current?.kind === 'handle' && drag.current.pointerId !== e.pointerId) return;
    // Apply the release point too: a fast release can arrive without a final pointermove, landing the drag short.
    if (drag.current && drag.current.kind !== 'pan') onPointerMove(e);
    atDown.current = null; // after the last move: it still needs the show from when the drag began
    const d = drag.current;
    drag.current = null;
    if (d?.kind === 'pin' && shapeEdit) {
      setPinGhost(null);
      const spots = slots(shapeEdit.shape, shapeEdit.order.length), mine = shapeEdit.order.indexOf(d.id);
      if (!d.moved) pinTo(d.id, shapeEdit.pins?.[d.id] !== undefined ? null : mine); // a tap pins in place, or unpins
      else { // dropped: the shape's spot nearest the release point
        const q = world(e); let k = 0;
        spots.forEach((sp, j) => { if (distance(sp, q) < distance(spots[k], q)) k = j; });
        pinTo(d.id, k);
      }
    }
    if (d?.kind === 'arrow' || d?.kind === 'ink') {
      setShow((s) => setMarks(s, onSet, (ms) => ms.filter((m) => m.id !== d.id ||
        (m.kind === 'arrow' ? m.from.x !== m.to.x || m.from.y !== m.to.y : m.kind !== 'ink' || m.pts.length > 1))));
    }
    if (d?.kind === 'box') {
      const [x0, x1] = [Math.min(d.a.x, d.b.x), Math.max(d.a.x, d.b.x)];
      const [y0, y1] = [Math.min(d.a.y, d.b.y), Math.max(d.a.y, d.b.y)];
      const inside = Object.entries(positions).filter(([id, q]) => !faded.has(id) && q.x >= x0 && q.x <= x1 && q.y >= y0 && q.y <= y1).map(([k]) => k);
      setSelected(new Set([...(d.add ? selected : []), ...inside]));
      setBox(undefined);
    }
    if (d?.kind === 'lasso') {
      const inside = Object.entries(positions).filter(([id, q]) => !faded.has(id) && insidePolygon(q, d.pts)).map(([k]) => k);
      setSelected(new Set([...(d.add ? selected : []), ...inside]));
      setLasso(undefined);
    }
  };

  /**
   * Save the show as a .freeform file where the user chooses: a Save dialog where the browser has one (Chrome, Edge),
   * the share sheet on a tablet or phone (Save to Files), otherwise a download. True once it's saved, false if cancelled.
   * `inPlace` (Save, ⌘S): write to the file this show was last saved to, without asking, when there is one. Save As passes false.
   * `full` (Full backup…): the file also carries the recording and the tracing picture, and always asks where (it isn't
   * remembered for ⌘S, which would write the small file over it).
   * shortcut: the file is remembered only until the page closes; after a reload the first ⌘S asks again (keeping it needs IndexedDB and a permission prompt).
   */
  const saveTo = async (inPlace: boolean, full = false): Promise<boolean> => {
    const name = `${show.title.replace(/[^\w\- ]+/g, '').trim() || 'show'}${full ? ' full backup' : ''}.freeform`;
    let attached: { audio?: Attached; picture?: Attached; publishing?: Publishing } | undefined;
    if (full) {
      // Only what Import will open again (planBackup uses its limits): a recording too big stays out rather than spoil the file.
      const found = await backupFiles(), plan = planBackup(show, found);
      const pack = async (b: Blob | undefined, kind: 'audio' | 'image', fallback: string) =>
        b ? { type: new RegExp(`^${kind}/[\\w.+-]{1,40}$`).test(b.type) ? b.type : fallback, data: await toBase64(b) } : undefined;
      const audio = plan.audio ? await pack(found.audio, 'audio', 'audio/mpeg') : undefined, picture = plan.picture ? await pack(found.picture, 'image', 'image/png') : undefined;
      const publishing = getPublishing(show.id ?? show.title, show.title); // so a new computer keeps updating the same link
      attached = { ...(audio ? { audio } : {}), ...(picture ? { picture } : {}), ...(publishing ? { publishing } : {}) };
    }
    const blob = new Blob([JSON.stringify(attached ? { ...show, attached } : show, null, 2)], { type: 'application/octet-stream' }); // not JSON's type: Safari would add ".json"
    const file = new File([blob], name, { type: blob.type });
    const pick = (window as { showSaveFilePicker?: (o: object) => Promise<FileSystemFileHandle> }).showSaveFilePicker;
    try {
      if (inPlace && !full && fileHandle.current) {
        const h = fileHandle.current, w = await h.createWritable();
        await w.write(blob); await w.close();
        setNotice({ text: `Saved to ${h.name}.`, t });
      } else if (pick) {
        const h = await pick({ suggestedName: name, types: [{ description: 'FreeFORM Drill show', accept: { 'application/octet-stream': ['.freeform'] } }] });
        const w = await h.createWritable();
        await w.write(blob); await w.close();
        if (!full) fileHandle.current = h;
      } else if (coarse() && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file] });
      } else {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = name;
        a.click();
        URL.revokeObjectURL(a.href);
      }
    } catch (err) {
      if (!(err instanceof DOMException && err.name === 'AbortError')) { setFileError(`Couldn't save: ${err instanceof Error ? err.message : String(err)}`); fileHandle.current = null; }
      return false;
    }
    backedUp(); setFileError('');
    if (full && attached) setNotice({ t, text: `Full backup saved. ${fileReport(show, { audio: !!attached.audio, picture: !!attached.picture, publishing: !!attached.publishing }, true)}` });
    return true;
  };
  const save = () => saveTo(true), saveAs = () => saveTo(false);
  /** The open show's recording and picture as this browser has them, for a Full backup. */
  const backupFiles = async () => ({
    audio: show.music ? await getAudio(show.music.audioId) : undefined,
    picture: show.trace ? await getAudio(show.trace.id) : undefined,
  });
  // Full backup: first check what it can carry. Anything that has to stay out (too big, or gone from this browser) is
  // named before the file is saved, not discovered on the new computer.
  const [backupCheck, setBackupCheck] = useState<string[] | null>(null);
  const fullBackup = async () => {
    const { problems } = planBackup(show, await backupFiles());
    if (problems.length) { setBackupCheck(problems); return false; }
    return saveTo(false, true);
  };
  const saveRef = useRef(saveTo); saveRef.current = saveTo; // the key handler's copy is only refreshed on some changes; this one is always current

  /** Import a file: it joins the library as a show of its own (a full backup's recording and picture go into this browser). */
  const open = async (f: File) => {
    try {
      const notes: string[] = []; // a Pyware file's approximations, for the summary (OpenMarch's come back with the show)
      const from = /\.3d[jz]$/i.test(f.name) ? 'Pyware' as const : /\.dots$/i.test(f.name) ? 'OpenMarch' as const : null;
      const r = /\.3d[jz]$/i.test(f.name) ? await importPyware(await f.arrayBuffer(), f.name.replace(/\.3d[jz]$/i, ''), notes, hasOwnStartingSections() ? startingSections() : undefined) // a .3dz brings its recording
        : /\.dots$/i.test(f.name) ? parseDots(await f.arrayBuffer(), f.name.replace(/\.dots$/i, '')) // OpenMarch (its recording comes along as a Blob)
        : parseShowFile(await f.text());
      await leave(async () => {
        let s = r.show;
        // The same show again (a file saved from here) becomes a copy beside it, never written over it.
        const taken = !s.id || (await listShows()).some((x) => x.id === s.id);
        if (taken) s = { ...s, id: newShowId() };
        const audio = 'audio' in r && r.audio ? (r.audio instanceof Blob ? r.audio : fromAttached(r.audio)) : undefined;
        const picture = 'picture' in r && r.picture ? fromAttached(r.picture) : undefined;
        if (audio || picture || taken) s = await ownFiles(s, audio, picture);
        const pub = 'publishing' in r ? readPublishing(r.publishing) : null;
        if (pub && s.id && !getPublishing(s.id)) setPublishing(s.id, pub); // a Full backup from another computer: keep publishing to the same link
        openShow(s, true); setFileError(''); // what's open is the file itself
        // A FreeFORM file: say what it brought back, so a backup can be checked by opening it (outside programs get their summary).
        if (!from) setNotice({ t: 0, text: fileReport(s, { audio: !!audio, picture: !!picture, publishing: !!pub }, 'audio' in r || 'picture' in r || 'publishing' in r) });
        // From another program: what came in, and what to check before teaching it.
        if (from) setImported({ from, summary: importSummary(s, { audio: !!audio, notes: [...notes, ...('notes' in r && Array.isArray(r.notes) ? r.notes as string[] : [])] }) });
      });
    } catch (err) {
      setFileError(err instanceof Error ? err.message : String(err));
    }
  };

  const [imported, setImported] = useState<{ from: 'Pyware' | 'OpenMarch'; summary: ImportSummary } | null>(null); // the summary after an import
  const [showKeys, setShowKeys] = useState(false); // the keyboard cheat sheet (?)
  /** Find a tool: open the ones Find can open; for the rest (most need a selection first), say where it is. */
  const runTool = (id: string) => {
    const tool = TOOLS.find((x) => x.id === id);
    const open: Record<string, () => void> = {
      'add-set': () => { const r = addSetHere(show, t, null); setShow(() => r.show); setT(r.t); },
      'sets-list': () => setSetsList(true), review: () => setReviewing(true), print: () => setPrinting(true), video: () => setVideo(true),
      share: () => setSharing(true), shortcuts: () => setShowKeys(true), guide: () => window.open(GUIDE, '_blank', 'noopener'),
      'adjust-spacing': () => (onSet >= 0 && selected.size >= 3 ? startSpacing() : say()), props: () => openTab('show'), trace: () => openTab('show'), groups: () => openTab('select'),
    };
    function say() { if (tool) setNotice({ t, text: `${tool.name}: ${tool.where}.` }); }
    (open[id] ?? say)();
  };
  const [newing, setNewing] = useState(false); // the New show dialog: title and field first
  const fresh = async (title: string, field: FieldSpec, sections: SectionList) => {
    setNewing(false);
    saveStartingField(field); // the next new show starts on the same surface
    saveStartingList(sections); // and with the same sections and letters (Jason, 2026-11-22)
    await leave(async () => {
      openShow({ ...startingShow(sections, field), title }); // nothing to back up yet
      setTool('select'); // the blank field's note leads: Enter section counts, Import a roster, or the sample (Jason, 2026-11-21)
    });
  };
  const [openAdd, setOpenAdd] = useState(0);
  // The docs' demo show, to look around in before writing one (or the practice show, with problems to fix): a show of its own in the library.
  const trySample = (practice = false) => leave(async () => { openShow({ ...(practice ? practiceShow() : sampleShow()), id: newShowId() }); setTool('select'); }); // in the main bundle: the offline cache only keeps files the page links
  // The front page's "Try the sample show" opens app/?sample.
  useEffect(() => { if (new URLSearchParams(location.search).has('sample')) { history.replaceState(null, '', location.pathname + location.hash); trySample(); } }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [library, setLibrary] = useState<boolean | 'link' | 'versions'>(false); // 'link': opened on Open from a link; 'versions': on the open show's earlier versions
  const [recovering, setRecovering] = useState(false); // Help, then Get a show back
  const [video, setVideo] = useState(false); // the Make a video dialog
  const [feedback, setFeedback] = useState(false); // the Send feedback form
  const [settingsOpen, setSettingsOpen] = useState(false); // Show settings, from the show menu
  const [counting, setCounting] = useState(false); // Enter section counts, from the first-run screen
  const act: ShowActions = {
    flush,
    fresh: async () => { setLibrary(false); setNewing(true); },
    open: async (id) => { const s = await loadShow(id); await leave(async () => { openShow(s); setLibrary(false); }); },
    // Open a show from a phone link or a recovery code: recovers the drill (the link holds the key that unlocks it), and
    // with a recovery code, keeps updating the same link from here.
    openLink: async (text) => {
      const code = readPublishingCode(text), hash = code ? code.link.slice(code.link.indexOf('#')) : linkHash(text);
      if (!hash) throw new Error("That isn't a FreeFORM link or recovery code. Paste the whole link students open, or the recovery code.");
      const got = hash.startsWith(SHARE_PREFIX) ? { show: await decodeShow(hash.slice(SHARE_PREFIX.length)), audio: undefined } : await fetchHosted(hash);
      await leave(async () => {
        let s = got.show;
        if (!s.id || (await listShows()).some((x) => x.id === s.id)) s = { ...s, id: newShowId() }; // already here: a copy beside it
        s = await ownFiles(s, got.audio);
        if (code) setPublishing(s.id!, code);
        else if (!hash.startsWith(SHARE_PREFIX)) setPublishing(s.id!, { link: location.origin + location.pathname + hash }); // the link, without the token to update it
        openShow(s); setLibrary(false);
        setNotice({ t: 0, text: code ? `Opened "${s.title}". This browser can keep updating the same link: Share…, then Publish update.`
          : hash.startsWith(SHARE_PREFIX) ? `Opened "${s.title}" from a share link. Performers' names aren't in share links, so add them again in Roster.`
          : `Opened "${s.title}". To keep updating the same link from here, paste the recovery code from the device that published it (Share…, Keep phones up to date). Publishing without it makes a new link.` }); // over the field, where the show just opened
      });
    },
    rename: async (id, title) => {
      if (id === show.id) { setShow((s) => ({ ...s, title })); await keepShow({ ...show, title }); }
      else {
        const saved = await loadShow(id);
        if (saved.title === title) return;
        if (!(await keepShow({ ...saved, title }))) throw new Error("This browser couldn't save the new show name.");
        const key = unexportedKey(id);
        if (readTime(key) === null) writeTime(key, Date.now());
      }
    },
    duplicate: async (id) => {
      const s = id === show.id ? show : await loadShow(id);
      const copy = await ownFiles({ ...s, id: newShowId(), title: `${s.title} (copy)` });
      if (!(await keepShow(copy))) throw new Error("This browser wouldn't store the copy (it may be out of space).");
      writeTime(unexportedKey(copy.id), Date.now());
    },
    remove: async (id) => {
      if (id !== show.id) { await forgetShow(id); writeTime(unexportedKey(id), null); return; }
      clearTimeout(keepTimer.current); // or the open show's next save would bring it back
      await forgetShow(id);
      writeTime(unexportedKey(id), null);
      const next = (await listShows())[0];
      openShow(next ? await loadShow(next.id) : startingShow(startingSections(), startingField()));
      disposable.current = !next; // the last show is gone: the blank one in its place is throwaway, like a first visit's
    },
    restore: async (version) => {
      if (!(await addVersion(show))) throw new Error("This browser couldn't keep a copy of the current show. Try restoring again after checking browser storage.");
      setShapeEdit(null);
      setShow({ ...withRevisionOf(version, show), id: show.id }); // an ordinary change: Undo takes it back
    },
  };
  // A close call on the timeline: go to the count where the closest pair is nearest and select them.
  const showCloseCall = (i: number) => {
    const all = closeCalls(show, i), c = all[0];
    if (!c) return;
    const name = (id: string) => label(show, show.performers.find((x) => x.id === id)!), at = starts[i - 1] + c.count;
    setPlaying(false); setT(at); setSelected(new Set([c.a, c.b])); setSelectedMark(null); setSelectedProp(null);
    setNotice({ t: at, text: `${name(c.a)} and ${name(c.b)}: ${Math.round(c.d * 10) / 10} steps apart on count ${c.count} into set ${show.sets[i].name}.${all.length > 1 ? ` ${all.length - 1} more ${all.length === 2 ? 'pair' : 'pairs'}: see Move in set ${show.sets[i].name}.` : ''}` });
  };

  /** A Review item (or a move's red step on the timeline): go to its count, select its performers, and say what's wrong. */
  const goToIssue = (x: Issue) => {
    setPlaying(false); setT(x.t); setSelected(new Set(x.ids.filter((id) => !faded.has(id)))); setSelectedMark(null); setSelectedProp(null);
    setNotice({ t: x.t, text: x.text + '.' });
    if (focused) focusIssue(x);
  };
  const focusIssue = (x: Issue | null) => {
    if (!x) { if (focused) fit(); setReviewFocus(null); return; }
    const pos = positionsAt(show, x.t);
    const ids = x.ids.filter((id) => pos[id] && !faded.has(id));
    setReviewFocus(ids.length ? new Set(ids) : null);
    if (ids.length) framePerformers(ids.map((id) => pos[id]));
    else if (focused) fit();
  };
  const showOverLimit = (i: number) => { const x = issues.find((y) => y.kind === 'steps' && y.set === i); if (x) goToIssue(x); };
  const showBigSteps = (i: number) => { const x = bigStepTarget(show, i); if (x) goToIssue(x); }; // the timeline's yellow Max: not a Review warning, but somewhere to go

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Fixed height, no wrapping: nothing up here may resize the field (a canvas resize clears it, which flashes). */}
      <header style={{ display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
      {/* The logo, a hint, and the theme button; the hint gives up space first. */}
      <div ref={topBar} className={tucked ? 'topbar topbar-tight' : 'topbar'} style={{ display: 'flex', alignItems: 'center', padding: '0 12px', height: big() ? 56 : 40, flexShrink: 0, whiteSpace: 'nowrap', overflowX: 'auto', overflowY: 'hidden', scrollbarWidth: 'none' }}>
        {/* The small logo; just the curve when the window is narrow. */}
        <span className="tb-long-sm" style={{ flex: 'none', display: 'flex' }}>
          <picture><source media="(max-width: 1000px)" srcSet={theme === 'light' ? '../mark-light.svg' : '../mark.svg'} />
            <img src={theme === 'light' ? '../logo-small-light.svg' : '../logo-small.svg'} alt="FreeFORM Drill" style={{ height: big() ? 30 : 24, display: 'block' }} /></picture>
        </span>
        {/* The show menu: the show's name, and everything you do to the whole show (open, save, settings). Its save
            status says the most urgent thing in a word or two; the menu says the rest. */}
        <span className="topbar-show" style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Menu label={<strong>{show.title || 'Untitled show'}</strong>} name={`Show: ${show.title || 'Untitled show'}`} panelName="Show" title="Open, save, and set up this show">{(close) => (
            <div className="menu-list" style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'stretch', width: 300 }}>
              <button onClick={() => { close(); setLibrary(true); }} title="The shows kept in this browser: open, rename, duplicate, or delete one, and earlier versions of this one">My shows…</button>
              <button onClick={() => { close(); setNewing(true); }} title="Start a new show (this one stays under My shows)">New show…</button>
              <button onClick={() => { close(); fileRef.current?.click(); }} title="Open a .freeform show file (or an older .freeform.json), a Pyware 3D drill (.3dj or .3dz), or an OpenMarch .dots show as a new show (this one stays under My shows)">Import…</button>
              <button onClick={() => { close(); setSettingsOpen(true); }} title="The show's name, the field it's written on, its hash marks, and letters or dots">Show settings…</button>
              <span className="menu-head">Save</span>
              <span style={{ fontSize: 13, whiteSpace: 'normal' }}><strong>This browser:</strong> {saved.browser}</span>
              <span style={{ fontSize: 13, whiteSpace: 'normal' }}><strong>File:</strong> {saved.file}</span>
              <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <button onClick={() => { close(); save(); }} title="Save this show as a .freeform file (⌘S): the first time you choose where, then it saves to that same file">Save</button>
                <button onClick={() => { close(); saveAs(); }} title="Save a copy as a new .freeform file, choosing the folder and name">Save As…</button>
                <button onClick={() => { close(); fullBackup(); }} disabled={!show.music && !show.trace && !getPublishing(show.id ?? show.title, show.title)} title="A file that also holds the recording, the tracing picture, and the show's publishing, to move the show to another computer complete">Full backup…</button>
              </span>
              <span style={{ fontSize: 13, whiteSpace: 'normal' }}><strong>Phones:</strong> {saved.phones}</span>
              <span className="menu-head">Lost something?</span>
              <button onClick={() => { close(); setRecovering(true); }} title="Undo, earlier versions, a missing show, a new computer, or a show you published: what happened, and the button that fixes it">Get a show back…</button>
            </div>
          )}</Menu>
          {/* When something needs saving, the words are a button that fixes it: Save (as ⌘S) or Publish update…. */}
          {saved.fix
            ? <button className={saved.attention ? 'save-short attention' : 'save-short'} title={`${saved.label}. ${saved.fixTitle}`}
                onClick={() => (saved.fix === 'publish' ? setSharing(true) : void save())}>{saved.short}</button>
            : <span className={saved.attention ? 'save-short attention' : 'save-short'} title={saved.label}>{saved.short}</span>}
        </span>
        <span ref={topRoom} style={{ flex: '1 1 0', fontSize: 12, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', textAlign: 'right', paddingLeft: 8, whiteSpace: 'nowrap' }}>
          {fileError ? <span role="alert" style={{ color: 'var(--danger)' }}>{fileError}</span>
            : tool === 'turn' && <span style={{ color: 'var(--gold)' }}>{coarse() ? "Tap the field for each of the leader's turns, in marching order, then tap Select" : "Click the field for each of the leader's turns, in marching order. Esc when done"}</span>}
        </span>
        {/* Getting the drill to the band is the payoff: Share in reach, printing and video under Export. Each of these leaves
            for More, from the right, when the bar runs short of room (topBarFit.ts). */}
        {hasTop('share') && <span data-top="share" style={{ flex: 'none' }}>
          <button className="primary share-main" onClick={() => setSharing(true)} disabled={!show.performers.length} title="A link that opens this show on performers' and staff phones"><IconShare />{shareLabel}</button>
        </span>}
        {hasTop('export') && <span data-top="export" className="tb-with" style={{ flex: 'none' }}>
          <Menu label={<><IconExport />Export</>} name="Export" title="Print dot sheets and drill charts, or make a video" disabled={show.performers.length ? undefined : 'Add performers first'}>{(close) => (
            <div className="menu-list" style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'stretch' }}>{exportItems(close)}</div>
          )}</Menu>
        </span>}
        {hasTop('find') && <span data-top="find" style={{ flex: 'none' }}>
          <button onClick={() => setFinding('set')} title="Go to a set or measure, find a performer, or find a tool by what you want to do">Find<span className="find-long"> set or performer</span>…</button>
        </span>}
        {hasTop('help') && <span data-top="help" style={{ flex: 'none' }}>
          <Menu label={<><IconHelp />Help</>} name="Help" title="The how-to guide, step-by-step checklists, getting a show back, and the sample and practice shows">{(close) => (
            <div className="menu-list" style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'stretch', width: 280 }}>{helpItems(close)}</div>
          )}</Menu>
        </span>}
        {/* View (Jason): on/off settings for how the editor looks, each with a check when it's on. */}
        {hasTop('view') && <span data-top="view" className="tb-with" style={{ flex: 'none' }}>
          <Menu label={<><IconLayout />View</>} name="View" title={`Put the sidebar on the left and the timeline on top, switch to a white ${show.surface ? 'floor' : 'field'}, or use large buttons`}>{(close) => (
            <div className="menu-list" style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'stretch' }}>{viewItems(close)}</div>
          )}</Menu>
        </span>}
        {/* Support (Jason): the Ko-fi tip jar in plain sight, beside the sun/moon button, green with a coffee mug. "Support FreeFORM", then "Support",
            then the mug alone as the bar runs short of room; screen readers always hear the full name. Help always has it too. */}
        {hasTop('support') && <span data-top="support" style={{ flex: 'none' }}>
          <button className="primary" aria-label="Support FreeFORM" onClick={support} title={supportTitle}><IconCoffee /><span className="support-word">Support<span className="find-long"> FreeFORM</span></span></button>
        </span>}
        {hasTop('theme') && <span data-top="theme" style={{ flex: 'none' }}><ThemeButton /></span>}
        {/* More (Hermes review, 2026-12-09): whatever didn't fit, by name, in the same order as the bar. */}
        {tuckedItems(tucked).length > 0 && <span data-top-more style={{ flex: 'none' }}>
          <Menu label="More" name="More" panelName="More" title={`The top bar's buttons that don't fit: ${tuckedItems(tucked).length} here`}>{(close) => (
            // The scroll is on the outside: inside a flex column, a height limit squeezes the two-line buttons together.
            <div style={{ maxHeight: '75vh', overflowY: 'auto' }}><div className="menu-list" style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'stretch', width: 280 }}>
              {!hasTop('share') && <button className="primary" onClick={() => { close(); setSharing(true); }} disabled={!show.performers.length}><IconShare />{shareLabel}</button>}
              {!hasTop('export') && <><span className="menu-head">Export</span>{show.performers.length ? exportItems(close) : <span style={{ fontSize: 13 }}>Add performers first</span>}</>}
              {!hasTop('find') && <button onClick={() => { close(); setFinding('set'); }}>Find set or performer…</button>}
              {!hasTop('help') && helpItems(close)}
              {!hasTop('view') && <><span className="menu-head">View</span>{viewItems(close)}</>}
              {/* Help has Support already: list it once. */}
              {!hasTop('support') && hasTop('help') && <button className="primary" onClick={() => { close(); support(); }} title={supportTitle}><IconCoffee />Support FreeFORM</button>}
              {!hasTop('theme') && <button onClick={() => { close(); setTheme(theme === 'light' ? 'dark' : 'light'); }}>{theme === 'light' ? 'Dark mode' : 'Light mode'}</button>}
            </div></div>
          )}</Menu>
        </span>}
      </div>
      <Toolbar openAdd={openAdd} t={t} setT={(x) => { setPlaying(false); setT(x); }} selectedProp={selectedProp} setSelectedProp={setSelectedProp}
        selectedMark={selectedMark} setSelectedMark={setSelectedMark} showSidebar={() => setSideChoice(true)} openTrace={() => { openTab('show'); setTraceAsk((n) => n + 1); }} show={show} setShow={setShow} onSet={onSet} selected={selected} setSelected={setSelected} tool={tool} setTool={setTool}
        section={section} setSection={setSection} snap={snap} setSnap={setSnap} pivot={pivotId} setPivot={setPivotId}
        onUndo={() => step('undo')} onRedo={() => step('redo')} canUndo={!!hist.past.length} canRedo={!!hist.future.length}
        sidebar={{ open: sideOpen, toggle: () => setSideChoice(!sideOpen), left: sideLeft }}
        timeline={{ open: timelineOpen, toggle: () => setTimelineOpen(!timelineOpen), top: timelineTop }}
        shape={shapeEdit?.shape ?? null} startShape={startShape} updateShape={updateShape} endShape={() => setShapeEdit(null)}
        independentHandles={shapeEdit?.handleMode === 'independent'} assignBy={assignBy} setAssignBy={setAssign}
        setIndependentHandles={setIndependent} />
      </header>
      <div className={`editor-workspace${sideLeft ? ' inspector-left' : ''}`}>
      <main style={{ flex: 1, display: 'flex', flexDirection: timelineTop ? 'column-reverse' : 'column', minWidth: 0, minHeight: 0 }}>
        <div ref={fieldBox} style={{ flex: 1, minHeight: 0, position: 'relative' }}>
        <canvas
          ref={canvasRef} aria-label="Drill field: click a performer to select them (the sidebar's Roster lists everyone)"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', touchAction: 'none', cursor: tool === 'add' ? 'copy' : tool === 'text' ? 'text' : tool === 'select' ? 'default' : 'crosshair' }}
          onContextMenu={(e) => e.preventDefault()}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={(e) => { // the system took the touch (an edge swipe, or iPadOS when fingers join a Pencil)
            const finger = touches.current.has(e.pointerId);
            liftFinger(e);
            if (e.pointerType === 'pen') { drag.current = null; atDown.current = null; setBox(undefined); setLasso(undefined); } // keep what the Pencil did
            else if (!(finger && penSeen.current)) cancelGesture();
          }}
          onPointerLeave={() => { setHover(''); setPointedAt(''); }}
        />
        {/* A blank field: the Start note in the middle of the field (Jason). With the checklist on, the note is its step 1.
            While placing performers, both get out of the field's middle: the checklist moves to the corner, the note goes. */}
        {show.performers.length === 0 && !otherTab && (gsSteps
          ? <GettingStarted steps={gsSteps} onHide={hideGs} start={tool === 'select' ? startOptions : undefined} dock={startDock} logo={startLogo || undefined} />
          : tool === 'select' && (
            <section className={`getting-started ${startDock}`} aria-label="Add performers">
              {startLogo}
              <strong style={{ display: 'block', fontSize: 18, marginBottom: 10 }}>Add performers</strong>
              {startOptions}
            </section>))}
        {otherTab && (
          <div role="alert" className="backup-note">
            <span>"{show.title || 'This show'}" was changed in another tab. Changes here aren't saved until you choose which version to keep.</span>
            <button className="primary" onClick={() => { const s = otherTab; setOtherTab(null); setFileError(''); setShapeEdit(null); setShow(s); }}>Load that version</button>
            <button onClick={() => { setOtherTab(null); setFileError(''); persist(show); }}>Keep this one</button>
          </div>
        )}
        {backupCheck && (
          <div role="alert" className="backup-note">
            <span>Full backup: {backupCheck.join(' ')}</span>
            <button className="primary" onClick={() => { setBackupCheck(null); saveTo(false, true); }}>Save the backup without it</button>
            <button onClick={() => setBackupCheck(null)}>Cancel</button>
          </div>
        )}
        {leaving && (
          <div role="alert" className="backup-note">
            <span>This browser couldn't save "{show.title || 'this show'}", so the other show hasn't opened yet. Save this one to a file first, or its latest changes could be lost.</span>
            <button className="primary" onClick={async () => { if (await saveTo(false)) goOn(); }}>Save a file, then continue</button>
            <button onClick={goOn}>Continue without saving</button>
            <button onClick={() => setLeaving(null)}>Stay here</button>
          </div>
        )}
        {saveFailed === 'yes' && !otherTab && !leaving && (
          <div role="alert" className="backup-note">
            <span>This browser didn't save your latest changes (its storage is full or turned off). Save it to a file now so you don't lose them.</span>
            <button className="primary" onClick={save}>Save now</button>
            <button onClick={() => setSaveFailed('seen')}>OK</button>
          </div>
        )}
        {remindBackup && !otherTab && saveFailed !== 'yes' && (
          <div role="alert" className="backup-note">
            <span>This show is saved only in this browser, and you haven't saved it to a file since {new Date(unexported!).toLocaleDateString()}. Save a copy to keep it safe.
              {(show.music || show.trace) && ' Full backup also keeps the recording and tracing picture, for moving the show to another computer.'}</span>
            <button className="primary" onClick={save}>Save</button>
            {(show.music || show.trace) && <button onClick={fullBackup}>Full backup…</button>}
            <button onClick={() => { const n = Date.now() + DAY; writeTime(SNOOZE, n); setSnooze(n); }}>Later</button>
          </div>
        )}
        {/* Zoom, in the field's top-right corner. 100% is the whole field (Fit). Fixed widths, so nothing shifts as the number changes. */}
        {view && <div role="group" aria-label="Zoom" className="zoom-box">
          <button className="icon" onClick={() => zoomBy(1 / 1.25)} title="Zoom out (⌘− / Ctrl+− with the mouse over the field)" aria-label="Zoom out"><IconZoomOut /></button>
          <span className="zoom-pct" aria-live="polite" title="Zoom: 100% shows the whole field">{zoomPct}%</span>
          <button className="icon" onClick={() => zoomBy(1.25)} title="Zoom in (⌘+ / Ctrl+= with the mouse over the field)" aria-label="Zoom in"><IconZoomIn /></button>
          <button onClick={fit} title="Fit: zoom out to the whole field (F)" aria-label="Fit field"><IconFit /> Fit</button>
          <button aria-pressed={handPan} onClick={() => setHandPan(!handPan)} title="While on, dragging moves the field instead of selecting (or drag with two fingers, the right mouse button, or the wheel button)">Pan</button>
        </div>}
        {!reviewing && (sbSteps
          ? <GettingStarted steps={sbSteps} onHide={() => writeSb(null)} title="Send it to your band"
            doneText={<>Your band has the show. Each time you change the drill, publish again: the save status at the bottom of the sidebar says when phones are behind. <strong>Close</strong> puts this list away.</>} />
          : gsSteps && show.performers.length > 0 && <GettingStarted steps={gsSteps} onHide={hideGs}
            doneText={<>All five done: you've written your first move and checked it. When you're ready for your band to learn it: <button onClick={() => { hideGs(); startSb(); }}>Send it to your band</button></>} />)}
        {!reviewing && onSet === 1 && show.sets.length === 2 && !firstMove && selected.size > 1 && !shapeEdit && showTip('shape') &&
          <aside className="first-move-tip" aria-label="First move">
            <span>Use <strong>Shape</strong> in the toolbar to form this group.</span>
            <button className="link" aria-label="Dismiss shape tip" onClick={() => dismissTip('shape')}>Dismiss</button>
          </aside>}
        {/* Floats over the field so its changing length can't move the layout. */}
        {(notice?.t === t || hover) && (
          <div role={notice?.t === t ? 'status' : undefined} style={{ position: 'absolute', left: 8, bottom: 8, maxWidth: 'calc(100% - 16px)', padding: '4px 8px', borderRadius: 4,
            background: 'var(--overlay)', color: 'var(--text)', boxShadow: 'var(--raise)', fontSize: 14, fontVariantNumeric: 'tabular-nums', pointerEvents: 'none' }}>{notice?.t === t ? notice.text : hover}</div>
        )}
        </div>
        {/* Hidden, not unmounted, like the sidebar: its zoom and menus survive. */}
        <section aria-label="Timeline" style={timelineOpen ? { [timelineTop ? 'borderBottom' : 'borderTop']: '1px solid var(--line)' } : { display: 'none' }}>
        <Timeline click={{ on: clickOn, set: (on) => { setClickOn(on); setClickWanted(on); if (on) wakeClick(); } }} wave={wave && show.music && show.music.taps.length >= 2 ? { peaks: wave, taps: show.music.taps } : undefined} show={show} checked={reviewed ?? undefined} setShow={setShow} t={t} setT={(x) => { setPlaying(false); setT(x); }} playing={playing} setPlaying={setPlaying} bpm={bpm} setBpm={setBpm}
          range={range} setRange={setRange} span={span} onCloseCall={showCloseCall} onOverLimit={showOverLimit} onBigSteps={showBigSteps}
          firstSetTip={show.performers.length > 0 && show.sets.length === 1 && showTip('set') ? { onGuide: startGs, onDismiss: () => dismissTip('set') } : undefined}
          music={<MusicMenu key={show.id} show={show} setShow={setShow} audio={audio} onAudio={() => setAudioTick((n) => n + 1)} useMusic={useMusic} setUseMusic={setUseMusic} />} />
        </section>
      </main>
      {/* Hidden, not unmounted: open panels and drafts survive closing it. */}
      <div hidden={!sideOpen} className="editor-inspector">
      <Sidebar
        show={show} setShow={setShow} t={t} setT={(x) => { setPlaying(false); setT(x); }} onSet={onSet}
        selected={selected} setSelected={setSelected} tool={tool} setTool={setTool}
        section={section} setSection={setSection} snap={snap} setSnap={setSnap} starts={starts}
        selectedMark={selectedMark} setSelectedMark={setSelectedMark} adding={adding} setAdding={setAdding} thisSetOnly={thisSetOnly} setThisSetOnly={setThisSetOnly} onSwap={swapTwo} spacing={spacing} onSpacing={startSpacing} spacingMode={spacingMode} endSpacing={() => setSpacing(null)} onSetsList={() => setSetsList(true)} lassoOn={lassoOn} setLassoOn={setLassoOn}
        look={look} setLook={setLook}
        clip={clip ? Object.keys(clip).length : 0} onCopy={copySpots} onPaste={pasteSpots} selectedProp={selectedProp} setSelectedProp={setSelectedProp} onTrace={() => setTraceTick((n) => n + 1)} traceAsk={traceAsk}
        onUndo={() => step('undo')} onRedo={() => step('redo')} canUndo={!!hist.past.length} canRedo={!!hist.future.length}
        onFit={fit} shape={shapeEdit?.shape ?? null} startShape={startShape} updateShape={updateShape} endShape={() => setShapeEdit(null)}
        tab={sideTab} setTab={setSideTab} issueCount={issues.length}
        shapePanel={<ShapePanel shape={shapeEdit?.shape ?? null} startShape={startShape} updateShape={updateShape} endShape={() => setShapeEdit(null)} show={show} onSet={onSet}
          pinMode={pinMode} setPinMode={setPinMode} shapeIds={shapeEdit?.order.filter(Boolean)} spots={shapeEdit?.order} onPin={pinTo}
          pinned={Object.keys(shapeEdit?.pins ?? {}).flatMap((id) => { const p = show.performers.find((x) => x.id === id); return p ? [label(show, p)] : []; })}
          unpinAll={() => { if (!shapeEdit) return; const order = dealt(shapeEdit.shape, shapeEdit.order.filter(Boolean), shapeEdit.base, shapeEdit.set, shapeEdit.assignBy ?? 'travel'); setShapeEdit({ ...shapeEdit, order, pins: undefined }); applyShape(shapeEdit.shape, order, shapeEdit.base); }}
          independentHandles={shapeEdit?.handleMode === 'independent'} assignBy={assignBy} setAssignBy={setAssign} setIndependentHandles={setIndependent} />}
        review={<ReviewPanel key={show.id} show={checked} setShow={setShow} checking={!reviewed} issues={issues} all={allIssues} dismissed={dismissed}
          onGo={goToIssue} move={pathSet} focused={!!focused} onFocus={focusIssue} />}
      />
      </div>
      </div>
      {finding && <FindDrill show={show} mode={finding} setMode={setFinding} look={look} hasSpot={(id) => !!positions[id]}
        onSet={(i) => { focusIssue(null); setPlaying(false); setT(starts[i]); setTimelineOpen(true); }} onPerformer={findPerformer} onGroup={findGroup} onTool={runTool} onClose={() => setFinding(null)} />}
      {setsList && <SetsList show={show} setShow={setShow} issues={issues} onClose={() => setSetsList(false)}
        onGo={(i) => { focusIssue(null); setPlaying(false); setT(starts[i]); }} />}
      {sharing && <ShareDialog show={show} setShow={setShow} onClose={() => setSharing(false)} published={(p) => { setShow((s) => ({ ...s, revision: p.revision, revisionSig: p.revisionSig })); keepPublished(p); }} />}{/* the copy phones get, for Print's "only what changed" */}
      {roster && <RosterImport show={show} setShow={setShow} onClose={() => setRoster(false)} />}
      {newing && <NewShowDialog onStart={fresh} onClose={() => setNewing(false)} />}
      {library && <ShowsDialog show={show} act={act} linkFirst={library === 'link'} versionsFirst={library === 'versions'} onClose={() => setLibrary(false)} />}
      {showKeys && <ShortcutsDialog onClose={() => setShowKeys(false)} />}
      {imported && <ImportSummaryDialog title={show.title} from={imported.from} summary={imported.summary} setName={(i) => show.sets[i]?.name ?? String(i + 1)}
        onReview={() => setReviewing(true)} onGo={goToIssue} onClose={() => setImported(null)} />}
      {recovering && <RecoverDialog title={show.title} fileSaved={fileSavedAt ? `${today(fileSavedAt) ? 'at' : 'on'} ${whenLabel(fileSavedAt)}` : null} onClose={() => setRecovering(false)} act={{
        canUndo: !!hist.past.length, undo: () => step('undo'), versions: () => setLibrary('versions'), shows: () => setLibrary(true),
        importFile: () => fileRef.current?.click(), fromLink: () => setLibrary('link'), feedback: () => setFeedback(true),
      }} />}
      {feedback && <FeedbackDialog onClose={() => setFeedback(false)} />}
      <ConfirmHost />
      {counting && <SectionCountsDialog show={show} setShow={setShow} onPlaced={(ids) => { setSelected(new Set(ids)); setTool('select'); }} onClose={() => setCounting(false)} />}
      {settingsOpen && <ShowSettingsDialog show={show} setShow={setShow} onClose={() => setSettingsOpen(false)} />}
      {video && <VideoDialog show={show} tempo={tempo} onClose={() => setVideo(false)} />}
      {printing && <PrintDialog show={show} selected={selected} onClose={() => setPrinting(false)} />}
      {/* iPad and iPhone grey out a file whose extension they don't know (.freeform, .dots, .3dz), so touch screens ask for any data file (no photo or camera choices); open() reads it or says why not */}
      <input ref={fileRef} type="file" accept={coarse() ? 'application/octet-stream' : '.freeform,.json,application/json,.3dj,.3dz,.dots'} hidden
        onChange={(e) => { const f = e.target.files?.[0]; if (f) open(f); e.target.value = ''; }} />
    </div>
  );
}

/** A menu setting's check mark: shown when it's on, and its space kept when it's off so the words line up. */
function Check({ on }: { on: boolean }) {
  return <span aria-hidden style={{ display: 'inline-block', width: '1.2em', fontWeight: 700 }}>{on ? '✓' : ''}</span>;
}
