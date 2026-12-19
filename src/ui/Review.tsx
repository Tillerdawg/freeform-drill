import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { STEP_LIMIT } from '../engine/coords';
import { biggestStep, dismissIssues, issueKey, restoreIssues, type Issue, type IssueKind } from '../engine/review';
import { MAX_STEP_LIMIT, MIN_STEP_LIMIT, fieldOf, type Show } from '../engine/show';
import { NumberField } from './NumberField';

const KIND: Record<IssueKind, [string, string]> = {
  steps: ['Very big steps', 'var(--danger)'], close: ['Too close', 'var(--danger)'], straight: ['Straight now', 'var(--warn)'],
  missing: ['No spot', 'var(--warn)'], off: ['Off the edge', 'var(--warn)'], offway: ['Off mid-move', 'var(--warn)'], unwritten: ['Not written', 'var(--text)'], letters: ['Same letter', 'var(--warn)'],
};

/**
 * Every problem in the show, in show order: click one to go to its count with its performers selected. It's the inspector's
 * Review tab, so it stays open beside the field while you fix things, and keyboard shortcuts keep working.
 * Warnings that are fine as written can be checked off and dismissed (saved with the show), and brought back the same way.
 * Once one is picked, the panel shows just that warning, with Previous and Next; Show list brings the list back, and so
 * does fixing it (it leaves the list).
 */
export function ReviewPanel({ show, setShow, issues, all, dismissed, onGo, checking, move, focused, onFocus }: {
  show: Show; setShow: (f: (s: Show) => Show) => void; issues: Issue[]; all: Issue[]; dismissed: Issue[]; onGo: (x: Issue) => void;
  checking?: boolean; // a big show just opened, still being checked a move at a time: say so, not "Nothing to fix"
  move: number;
  focused: boolean;
  onFocus: (issue: Issue | null) => void;
}) {
  const [viewDismissed, setViewDismissed] = useState(false);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [at, setAt] = useState<string | null>(null); // the warning gone to: the panel shows only it
  const [moveFilter, setMoveFilter] = useState<string | null>(null);
  const heading = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const returnTo = useRef<string | null>(null);
  const showingDismissed = viewDismissed && dismissed.length > 0;
  const filteredMove = show.sets.findIndex((s) => s.id === moveFilter);
  const list = (showingDismissed ? dismissed : issues).filter((x) => filteredMove < 1 ||
    (x.set === filteredMove && (x.kind === 'steps' || x.kind === 'close' || x.kind === 'straight')));
  const keys = list.map((x) => issueKey(show, x));
  const chosen = keys.filter((k) => picked.has(k)); // only what's still listed
  const allChosen = keys.length > 0 && chosen.length === keys.length;
  const view = (d: boolean) => { setViewDismissed(d); setPicked(new Set()); };
  const toggle = (k: string) => setPicked((p) => { const n = new Set(p); if (n.has(k)) n.delete(k); else n.add(k); return n; });
  const act = () => {
    setShow((s) => (showingDismissed ? restoreIssues(s, chosen) : dismissIssues(s, all, chosen)));
    setPicked(new Set());
    if (showingDismissed && chosen.length === dismissed.length) setViewDismissed(false);
  };
  const moveName = (i: number) => `Move ${show.sets[i - 1].name} → ${show.sets[i].name}`;
  const where = (x: Issue) => x.kind === 'letters' ? 'Sections' : x.kind === 'unwritten' ? `After set ${show.sets[x.set].name}`
    : x.set && x.kind !== 'missing' && x.kind !== 'off' ? moveName(x.set) : `Set ${show.sets[x.set].name}`;
  const here = at ? keys.indexOf(at) : -1;
  useEffect(() => { if (here < 0 && focused) onFocus(null); }, [here, focused, onFocus]);
  const go = (k: number) => { setAt(keys[k]); onGo(list[k]); };
  useLayoutEffect(() => {
    if (here >= 0 && (document.activeElement === document.body ||
      (document.activeElement instanceof HTMLButtonElement && document.activeElement.disabled))) {
      heading.current?.focus();
    }
    if (here < 0 && returnTo.current) {
      const rows = [...(listRef.current?.querySelectorAll('button') ?? [])];
      (rows.find((button) => button.dataset.issue === returnTo.current) ?? rows[0])?.focus();
      returnTo.current = null;
    }
  }, [here]);
  const tab = (on: boolean) => ({ flex: 1, border: 'none', borderBottom: `2px solid ${on ? 'var(--gold)' : 'transparent'}`, background: 'none', color: 'var(--text)', borderRadius: 0, fontWeight: on ? 700 : 400, padding: '6px 4px' }); // a tab, not a toggle: not the gold pressed style, which made it dark on dark
  return (
    <section aria-label="Review" style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, fontSize: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px', borderBottom: '1px solid var(--line)' }}>
        <strong style={{ flex: 1 }}>{issues.length ? `${issues.length} to check` : 'No warnings'}</strong>
      </div>
      {here >= 0 ? (
        <div style={{ padding: '6px 10px', display: 'grid', gap: 6 }}>
          <div ref={heading} tabIndex={-1}>
            <span style={{ color: KIND[list[here].kind][1], fontWeight: 700 }}>{KIND[list[here].kind][0]}</span> <span style={{ opacity: 0.8 }}>· {where(list[here])}</span>
            <div>{list[here].text}</div>
          </div>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <button disabled={here === 0} onClick={() => go(here - 1)}>‹ Previous</button>
            <span style={{ flex: 1, textAlign: 'center', fontVariantNumeric: 'tabular-nums' }}>{here + 1} of {list.length}</span>
            <button disabled={here === list.length - 1} onClick={() => go(here + 1)}>Next ›</button>
          </div>
          {!!list[here].ids.length && list[here].kind !== 'missing' &&
            <button aria-pressed={focused} onClick={() => onFocus(focused ? null : list[here])}>Focus on these performers</button>}
          <button onClick={() => { returnTo.current = at; setAt(null); onFocus(null); }}>Show list</button>
        </div>
      ) : <>
      <label style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 10px', borderBottom: '1px solid var(--line)' }}>
        <span style={{ flex: 1, whiteSpace: 'nowrap' }}>Very big: bigger than</span>
        <NumberField aria-label="Very big steps: bigger than this, as N-to-5" min={MIN_STEP_LIMIT} max={MAX_STEP_LIMIT} step={0.5} value={show.stepLimit ?? STEP_LIMIT} style={{ width: 52, flex: 'none' }}
          onValue={(n) => setShow(({ stepLimit: _, ...s }) => (n === STEP_LIMIT ? s : { ...s, stepLimit: n }))} />
        <span style={{ whiteSpace: 'nowrap' }}>-to-5</span>
      </label>
      {dismissed.length > 0 && (
        <div role="tablist" aria-label="Which warnings" style={{ display: 'flex', borderBottom: '1px solid var(--line)' }}>
          <button role="tab" aria-selected={!showingDismissed} onClick={() => view(false)} style={tab(!showingDismissed)}>To check ({issues.length})</button>
          <button role="tab" aria-selected={showingDismissed} onClick={() => view(true)} style={tab(showingDismissed)}>Dismissed ({dismissed.length})</button>
        </div>
      )}
      <div style={{ display: 'flex', flexWrap: 'wrap', padding: '6px 10px', gap: 6, alignItems: 'center', borderBottom: '1px solid var(--line)' }}>
        <button aria-pressed={filteredMove > 0} disabled={filteredMove < 1 && move < 1}
          onClick={() => { setMoveFilter(filteredMove > 0 ? null : show.sets[move]?.id ?? null); setPicked(new Set()); }}>
          This move
        </button>
        {filteredMove > 0 && <span>{moveName(filteredMove)}</span>}
      </div>
      {list.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 10px', borderBottom: '1px solid var(--line)' }}>
          <label style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 6 }}>
            <input type="checkbox" checked={allChosen} ref={(el) => { if (el) el.indeterminate = chosen.length > 0 && !allChosen; }}
              onChange={() => setPicked(allChosen ? new Set() : new Set(keys))} />
            Select all
          </label>
          <button disabled={!chosen.length} onClick={act}
            title={showingDismissed ? 'Put the checked warnings back on the list to check' : "They're fine as written: hide the checked warnings. Each comes back if its problem changes."}>
            {showingDismissed ? 'Bring back' : 'Dismiss'}{chosen.length ? ` ${allChosen && chosen.length > 1 ? 'all ' : ''}${chosen.length}` : ''}
          </button>
        </div>
      )}
      {list.length ? (
        <ul ref={listRef} style={{ listStyle: 'none', margin: 0, padding: 4, overflowY: 'auto' }}>
          {list.map((x, k) => (
            <Fragment key={keys[k]}>
            {(k === 0 || where(list[k - 1]) !== where(x)) && <li><h3 style={{ fontSize: 12, margin: '8px 6px 4px', color: 'var(--hint)' }}>{where(x)}</h3></li>}
            <li style={{ display: 'flex', gap: 4, alignItems: 'stretch', margin: '2px 0', background: 'var(--surface)' }}>
              <input type="checkbox" checked={picked.has(keys[k])} onChange={() => toggle(keys[k])} style={{ margin: '6px 2px 6px 8px' }}
                aria-label={`Select: ${KIND[x.kind][0]}, ${where(x)}, ${x.text}`} />
              <button data-issue={keys[k]} onClick={() => go(k)} style={{ display: 'block', flex: 1, textAlign: 'left', padding: '4px 6px', border: 'none', background: 'none', opacity: showingDismissed ? 0.75 : 1 }}>
                <span style={{ color: KIND[x.kind][1], fontWeight: 700 }}>{KIND[x.kind][0]}</span>
                <div>{x.text}</div>
              </button>
            </li>
            </Fragment>
          ))}
        </ul>
      ) : <p style={{ margin: 0, padding: 10 }}>{checking ? 'Checking the show…' : filteredMove > 0 ? 'No warnings in this move.' : dismissed.length ? 'Nothing else to check. The ones you dismissed are under Dismissed.' : <AllClear limit={show.stepLimit ?? STEP_LIMIT} surface={typeof fieldOf(show) === 'string' ? 'field' : 'floor'} biggest={biggestStep(show)} onGo={onGo} />}</p>}
      </>}
    </section>
  );
}

/** Nothing to fix: each check Review makes, with a check mark, so you can see what was looked at (Jason). */
function AllClear({ limit, surface, biggest, onGo }: { limit: number; surface: string; biggest: Issue | null; onGo: (x: Issue) => void }) {
  const checks = [`No steps bigger than a ${limit}-to-5`, 'Nobody too close', 'Every imported path still fits', 'Every performer has a spot in every set', `Everyone on the ${surface}, the whole way`,
    'Every count is written', 'Every section has its own letter'];
  return <>
    <strong style={{ display: 'block', marginBottom: 4 }}>Nothing to fix</strong>
    <span role="list" style={{ display: 'grid', gap: 2 }}>
      {checks.map((c) => <span role="listitem" key={c}><span aria-hidden style={{ display: 'inline-block', width: '1.3em', fontWeight: 700, color: 'var(--green-line)' }}>✓</span>{c}</span>)}
    </span>
    {/* Under the limit isn't the whole story: say where the hardest step is, and go there (Jason, from the outside review). */}
    {biggest && <button className="link" onClick={() => onGo(biggest)} title="Go to this move with these performers selected" style={{ display: 'block', marginTop: 8, textAlign: 'left' }}>{biggest.text}</button>}
  </>;
}
