import { useEffect, useRef, useState } from 'react';
import { matchesSearch } from '../engine/roster';
import { label, type Show } from '../engine/show';
import { useDialog } from './useDialog';
import { groupMembers } from '../engine/groups';
import { groupText, lookOf } from './Groups';
import { findTools } from '../engine/tools';

export type FindMode = 'set' | 'performer' | 'tool';

function matchesMeasure(query: string, measures = '') {
  const match = /^(?:m(?:easure)?\.?\s*)?(\d+)$/i.exec(query.trim());
  if (!match) return false;
  const n = Number(match[1]);
  return measures.split(/[,;]/).some((range) => {
    const m = /^(?:m\.?\s*)?(\d+)(?:\s*[-–—]\s*(\d+))?$/i.exec(range.trim());
    return !!m && n >= Number(m[1]) && n <= Number(m[2] ?? m[1]);
  });
}

export function FindDrill({ show, mode, setMode, look, hasSpot, onSet, onPerformer, onGroup, onTool, onClose }: {
  show: Show;
  mode: FindMode;
  setMode: (mode: FindMode) => void;
  look: Record<string, 'dim' | 'hide'>;
  hasSpot: (id: string) => boolean;
  onSet: (i: number) => void;
  onPerformer: (id: string) => void;
  onGroup: (id: string) => void;
  onTool: (id: string) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');
  const dialog = useDialog(onClose);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { input.current?.focus(); }, [mode]);
  const sets = mode === 'set';
  const tools = mode === 'tool';
  const prompt = sets ? 'Search by set or measure' : tools ? 'Search by what you want to do' : 'Search by name, dot, or group';
  const setNameQuery = query.trim().replace(/^set\s+/i, '').toLowerCase();
  const measureOnly = /^m(?:easure)?[.\s]/i.test(query.trim());
  const results = tools ? findTools(query).map((x) => ({ id: x.id, name: x.name, detail: x.where, pick: () => onTool(x.id) })) : sets ? show.sets.flatMap((s, i) => {
    const exact = s.name.toLowerCase() === setNameQuery;
    const measure = matchesMeasure(query, s.measures);
    if (measureOnly ? !measure : !measure && !matchesSearch(query, `Set ${s.name}`, s.measures ?? '')) return [];
    return [{ id: s.id, name: `Set ${s.name}`, detail: s.measures ? `m. ${s.measures}` : '', rank: exact ? 0 : measure ? 1 : 2, pick: () => onSet(i) }];
  }).sort((a, b) => a.rank - b.rank) : [...(show.groups ?? []).flatMap((g) => {
    // Groups first: "winds" should find Winds before every wind player.
    if (!query.trim() || !matchesSearch(query, g.name)) return [];
    const n = groupMembers(show, g).length;
    return [{ id: g.id, name: `${g.name} (group of ${n})`, detail: groupText(show, g), exact: true, pick: () => onGroup(g.id) }];
  }), ...show.performers.flatMap((p) => {
    const dot = label(show, p), section = show.sections.find((s) => s.id === p.section)?.name ?? '';
    if (!matchesSearch(query, dot, p.name ?? '', section)) return [];
    const detail = [section, lookOf(look, p) && 'Reveals section', !hasSpot(p.id) && 'No spot here'].filter(Boolean).join(' · ');
    return [{ id: p.id, name: p.name ? `${dot} · ${p.name}` : dot, detail, exact: dot.toLowerCase() === query.trim().toLowerCase(), pick: () => onPerformer(p.id) }];
  })].sort((a, b) => Number(b.exact) - Number(a.exact));
  const pick = (use: () => void) => { use(); onClose(); };
  return (
    <div ref={dialog} tabIndex={-1} role="dialog" aria-modal="true" aria-label={sets ? 'Go to set' : tools ? 'Find a tool' : 'Find performer'} className="find-drill">
      <section>
        <div className="find-modes">
          <button aria-pressed={sets} onClick={() => { setQuery(''); setMode('set'); }}>Go to set</button>
          <button aria-pressed={mode === 'performer'} onClick={() => { setQuery(''); setMode('performer'); }}>Find performer</button>
          <button aria-pressed={tools} onClick={() => { setQuery(''); setMode('tool'); }}>Find a tool</button>
        </div>
        <input ref={input} type="search" aria-label={prompt} placeholder={prompt} value={query} onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && results[0]) { e.preventDefault(); pick(results[0].pick); } }} />
        <ul aria-label="Search results">
          {results.map((r) => <li key={r.id}><button onClick={() => pick(r.pick)}><strong>{r.name}</strong>{r.detail && <small>{r.detail}</small>}</button></li>)}
        </ul>
        {!results.length && <p role="status">{tools && !query.trim() ? 'Type what you want to do, in your own words: gate turn, print charts, close the hole.' : 'No matches.'}</p>}
        <button onClick={onClose}>Close</button>
      </section>
    </div>
  );
}
