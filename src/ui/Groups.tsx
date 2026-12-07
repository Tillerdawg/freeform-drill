// Named groups in the sidebar: buttons in the Select tab that pick a group (Shift-click, or Add to selection, adds it),
// and a Groups list in the Show tab, beside Sections, to dim, hide, rename, refill, or delete one.
import { useState } from 'react';
import { groupFrom, groupMembers, startingGroupOf, type Group } from '../engine/groups';
import { label, type Performer, type Show } from '../engine/show';
import { askText } from './ConfirmDialog';
import { keepStartingGroup } from './startingSections';

export type Look = Record<string, 'dim' | 'hide'>;
/** How a performer is drawn in the editor: its own setting (from a group of single dots), else its section's. */
export const lookOf = (look: Look, p: Performer) => look[p.id] ?? look[p.section];

const row: React.CSSProperties = { display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap', marginTop: 6 };

/** A group of whole sections is kept for the next new show (by its name); any other kind isn't. */
function remember(show: Show, g: Group | null, oldName?: string) {
  if (oldName !== undefined && oldName !== g?.name) keepStartingGroup(oldName, null);
  if (g) keepStartingGroup(g.name, startingGroupOf(show, g));
}

/** What a group holds, in words: its sections, then its single performers. */
export function groupText(show: Show, g: Group): string {
  const secs = (g.sections ?? []).flatMap((id) => show.sections.find((s) => s.id === id)?.name ?? []);
  const dots = (g.performers ?? []).flatMap((id) => { const p = show.performers.find((x) => x.id === id); return p ? [label(show, p)] : []; });
  const some = dots.length > 4 ? `${dots.slice(0, 4).join(', ')}, and ${dots.length - 4} more` : dots.join(', ');
  return [...secs, some].filter(Boolean).join(' · ') || 'No one now';
}

/** The Select tab: one button per group, and Save as group. */
export function GroupPicker({ show, setShow, selected, setSelected, look, adding }: {
  show: Show; setShow: (f: (s: Show) => Show) => void; selected: Set<string>; setSelected: (s: Set<string>) => void; look: Look; adding: boolean;
}) {
  const visible = (ids: string[]) => ids.filter((id) => { const p = show.performers.find((x) => x.id === id); return p && !lookOf(look, p); });
  const save = async () => {
    const name = await askText({ title: 'Save the selection as a group', text: 'Whole sections stay whole: someone added to one later is in the group too.', label: 'Group name', value: '', ok: 'Save' });
    if (!name) return;
    const g = groupFrom(show, selected, name);
    setShow((s) => ({ ...s, groups: [...(s.groups ?? []).filter((x) => x.name !== name), g] }));
    remember(show, g);
  };
  return (
    <div style={row} role="group" aria-label="Groups">
      <span aria-hidden="true" style={{ fontSize: 12, opacity: 0.75 }}>Groups</span>
      {(show.groups ?? []).map((g) => {
        const ids = visible(groupMembers(show, g));
        return (
          <button key={g.id} disabled={!ids.length} title={`${groupText(show, g)}. Click to select; Shift-click (or Add to selection) adds them.`}
            onClick={(e) => setSelected(new Set(e.shiftKey || adding ? [...selected, ...ids] : ids))}>{g.name} ({ids.length})</button>
        );
      })}
      <button onClick={save} disabled={!selected.size} title="Name the selected performers as a group, to select them again in one click">Save as group…</button>
    </div>
  );
}

const STATES = { show: 'Show', dim: 'Dim', hide: 'Hide', mixed: 'Mixed' } as const;

/** The Show tab: each group's Show, Dim, or Hide, and Edit (name, refill from the selection, delete). */
export function GroupsEditor({ show, setShow, selected, look, setLook }: {
  show: Show; setShow: (f: (s: Show) => Show) => void; selected: Set<string>; look: Look; setLook: (l: Look) => void;
}) {
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const groups = show.groups ?? [];
  const stateOf = (g: Group): keyof typeof STATES => {
    const vals = new Set(groupMembers(show, g).map((id) => lookOf(look, show.performers.find((p) => p.id === id)!) ?? 'show'));
    return vals.size === 1 ? [...vals][0] : vals.size ? 'mixed' : 'show';
  };
  // Show → Dim → Hide → Show, on the group's own sections and dots. shortcut: a dot whose section is dimmed stays dim on
  // Show (looks can't say "show this one anyway"); give looks a 'show' value if writers trip on it.
  const cycle = (g: Group) => {
    const now = stateOf(g), next = now === 'show' || now === 'mixed' ? 'dim' : now === 'dim' ? 'hide' : null;
    const l = { ...look };
    for (const k of [...(g.sections ?? []), ...(g.performers ?? [])]) { if (next) l[k] = next; else delete l[k]; }
    setLook(l);
  };
  const update = (id: string, f: (g: Group) => Group | null) => {
    const old = groups.find((g) => g.id === id)!, g = f(old);
    setShow((s) => ({ ...s, groups: (s.groups ?? []).flatMap((x) => (x.id === id ? (g ? [g] : []) : [x])) }));
    remember(show, g, old.name);
    if (!g) setEditing(null);
  };
  const rename = (g: Group) => { const name = draft.trim(); if (name && name !== g.name) update(g.id, (x) => ({ ...x, name })); };
  return (
    <details style={{ borderTop: '1px solid var(--line)', padding: '10px 0' }}>
      <summary><strong>Groups</strong> <span style={{ fontSize: 12, opacity: 0.7 }}>({groups.length})</span></summary>
      <p style={{ margin: '6px 0 0', fontSize: 12, opacity: 0.75 }}>
        A group selects its performers in one click, in the <strong>Select</strong> tab or with <strong>Find</strong>. To make one, select its performers and click <strong>Save as group…</strong> in the <strong>Select</strong> tab. Groups can overlap: Winds can hold Brass and Woodwinds. A group of whole sections starts your next new show too.
      </p>
      {groups.map((g) => {
        const st = stateOf(g), n = groupMembers(show, g).length;
        return (
          <div key={g.id}>
            <div style={{ ...row, flexWrap: 'nowrap' }}>
              <button aria-label={`${g.name}: ${st === 'mixed' ? 'some dimmed or hidden' : st === 'show' ? 'shown' : st === 'dim' ? 'dimmed' : 'hidden'} in the editor`} aria-pressed={st !== 'show'}
                onClick={() => cycle(g)} disabled={!n} title="How this group is drawn in the editor: Show, Dim, or Hide. Click to change."
                style={{ width: 52, flexShrink: 0, padding: '4px 0', fontSize: 12 }}>{STATES[st]}</button>
              <span style={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }} title={groupText(show, g)}>
                <strong>{g.name}</strong> <span style={{ opacity: 0.7 }}>({n})</span>
                <span style={{ display: 'block', fontSize: 12, opacity: 0.75 }}>{groupText(show, g)}</span>
              </span>
              <button aria-label={`${editing === g.id ? 'Done editing' : 'Edit'} group ${g.name}`} aria-expanded={editing === g.id} style={{ flexShrink: 0, fontSize: 12 }}
                onClick={() => { if (editing === g.id) { rename(g); setEditing(null); } else { setEditing(g.id); setDraft(g.name); } }}>{editing === g.id ? 'Done' : 'Edit'}</button>
            </div>
            {editing === g.id && (
              <div style={{ background: 'var(--surface)', padding: 6, borderRadius: 6, marginTop: 4, fontSize: 12 }}>
                <div style={{ ...row, marginTop: 0 }}>
                  Name
                  <input aria-label={`Name of group ${g.name}`} value={draft} style={{ flex: 1, minWidth: 120 }} maxLength={100}
                    onChange={(e) => setDraft(e.target.value)} onBlur={() => rename(g)} onKeyDown={(e) => { if (e.key === 'Enter') rename(g); }} />
                </div>
                <div style={row}>
                  <button disabled={!selected.size} onClick={() => update(g.id, (x) => ({ ...groupFrom(show, selected, x.name), id: x.id }))}
                    title="The group becomes the performers selected now">Use the selection ({selected.size})</button>
                  <button onClick={() => update(g.id, () => null)} title="Undo brings it back" style={{ color: 'var(--danger)' }}>Delete group</button>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </details>
  );
}
