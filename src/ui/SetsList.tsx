import { useState } from 'react';
import type { Issue } from '../engine/review';
import { moveSteps, setCounts, setMeasures, setNote, setStarts, type Show } from '../engine/show';
import { MAX_TEMPO, MIN_TEMPO, openingTempo, setTempo, tempoInto } from '../engine/tempo';
import { STEP_TEXT } from '../field/drawField';
import { fmtStep } from './format';
import { NumberField } from './NumberField';
import { useDialog } from './useDialog';

type Sort = 'show' | 'step' | 'warnings';

/**
 * The sets list (a production sheet): every set in one table, to plan a movement from the score (type the counts and
 * measures straight down the column) and to scan a long show. Counts, measures, tempo, and notes are edited in place, like
 * the Set tab; Undo takes edits back. Sorting by biggest step or warnings puts the hard moves on top.
 */
export function SetsList({ show, setShow, issues, onGo, onClose }: {
  show: Show; setShow: (f: (s: Show) => Show) => void; issues: Issue[]; onGo: (i: number) => void; onClose: () => void;
}) {
  const dialog = useDialog(onClose);
  const [sort, setSort] = useState<Sort>('show');
  const starts = setStarts(show);
  const rows = show.sets.map((s, i) => {
    const steps = i > 0 ? Object.values(moveSteps(show, i)).filter((x) => x.per5 !== Infinity) : [];
    const worst = steps.length ? steps.reduce((a, b) => (b.per5 < a.per5 ? b : a)) : null;
    return { s, i, worst, warn: issues.filter((x) => x.set === i).length };
  });
  if (sort === 'step') rows.sort((a, b) => (a.worst?.per5 ?? Infinity) - (b.worst?.per5 ?? Infinity) || a.i - b.i);
  if (sort === 'warnings') rows.sort((a, b) => b.warn - a.warn || a.i - b.i);
  const words = { ok: '', yellow: ', big', red: ', very big' } as const;
  const head: React.CSSProperties = { textAlign: 'left', fontSize: 12, opacity: 0.8, fontWeight: 600, padding: '4px 6px', position: 'sticky', top: 0, background: 'var(--bg)' };
  const cell: React.CSSProperties = { padding: '3px 6px', borderTop: '1px solid var(--line)', verticalAlign: 'middle' };
  return (
    <div ref={dialog} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Sets list" style={{ position: 'fixed', inset: 0, background: 'var(--backdrop)', display: 'grid', placeItems: 'center', zIndex: 30 }}>
      <div style={{ background: 'var(--bg)', border: '1px solid var(--muted)', padding: 16, width: 980, maxWidth: 'calc(100vw - 24px)', boxShadow: 'var(--lift)',
        maxHeight: 'calc(100dvh - 24px)', display: 'grid', gap: 10, gridTemplateRows: 'auto 1fr auto' }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <h2 style={{ margin: 0, fontSize: 18, flex: 1 }}>Sets list</h2>
          <label>Sort by{' '}
            <select aria-label="Sort by" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
              <option value="show">Show order</option>
              <option value="step">Biggest step</option>
              <option value="warnings">Warnings</option>
            </select>
          </label>
          <button onClick={onClose}>Close</button>
        </div>
        <div style={{ overflow: 'auto', minHeight: 0 }}>
          <table style={{ borderCollapse: 'collapse', width: '100%' }}>
            <thead><tr>
              {['Set', 'Lands on count', 'Counts', 'Measures', 'Tempo', 'Biggest step', 'Warnings', 'Notes'].map((h) => <th key={h} style={head}>{h}</th>)}
            </tr></thead>
            <tbody>
              {rows.map(({ s, i, worst, warn }) => {
                const before = i > 1 ? tempoInto(show, i - 1) : openingTempo(show);
                return (
                  <tr key={s.id}>
                    <td style={cell}><button onClick={() => { onGo(i); onClose(); }} title={`Go to set ${s.name}`} aria-label={`Go to set ${s.name}`} style={{ minWidth: 44 }}>{s.name}</button></td>
                    <td style={cell}>{starts[i]}</td>
                    <td style={cell}>{i === 0 ? '' : <NumberField min={1} integer whenDone aria-label={`Counts into set ${s.name}`} value={s.counts} style={{ width: 52 }}
                      onValue={(n) => setShow((sh) => setCounts(sh, i, n))} />}</td>
                    <td style={cell}><input aria-label={`Measures for set ${s.name}`} value={s.measures ?? ''} placeholder="e.g. 9–12" style={{ width: 76 }}
                      onChange={(e) => setShow((sh) => setMeasures(sh, i, e.target.value))} /></td>
                    <td style={cell}>{i === 0 ? <span title="The opening tempo, beside Play">{before}</span> : <NumberField min={MIN_TEMPO} max={MAX_TEMPO} integer whenDone
                      aria-label={`Tempo into set ${s.name}`} placeholder={String(before)} value={s.tempo ?? ''} style={{ width: 52 }}
                      onValue={(n) => setShow((sh) => setTempo(sh, i, n))} />}</td>
                    <td style={{ ...cell, color: worst ? STEP_TEXT[worst.tier] : undefined, fontWeight: worst && worst.tier !== 'ok' ? 700 : 400, whiteSpace: 'nowrap' }}>
                      {i === 0 ? '' : worst ? `${fmtStep(worst.per5)}${words[worst.tier]}` : 'hold'}</td>
                    <td style={{ ...cell, color: warn ? 'var(--danger)' : undefined, fontWeight: warn ? 700 : 400 }}>{warn ? `${warn} to check` : ''}</td>
                    <td style={{ ...cell, width: '35%' }}><input aria-label={`Ensemble notes for set ${s.name}`} value={s.note ?? ''} placeholder="Printed under this set's chart"
                      style={{ width: '100%', boxSizing: 'border-box' }} onChange={(e) => setShow((sh) => setNote(sh, i, e.target.value))} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <small style={{ opacity: 0.8 }}>Edits go straight into the show, like the Set tab, and Undo takes them back. Counts and Tempo are for the move <em>into</em> each set. Click a set's name to go to it.</small>
      </div>
    </div>
  );
}
