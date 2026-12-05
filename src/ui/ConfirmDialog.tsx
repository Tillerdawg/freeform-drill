import { useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { useDialog } from './useDialog';

// FreeFORM's own questions, in place of the browser's confirm() and prompt() boxes (Jason): they look like the rest of
// the app, follow dark and light mode, and don't show the site's address. askConfirm() and askText() open one;
// <ConfirmHost /> draws it (in the editor, on the phone, and on the error screen).

export type Ask = {
  title: string;
  text?: string;
  ok: string; // what the main button does, in words: "Delete N3", "Rename"
  cancel?: string; // "Cancel" (the phone passes its Spanish)
  danger?: boolean; // the main button is red (deleting, removing), else green
};
type Pending = Ask & { field?: { label: string; value: string }; answer: (yes: boolean, text?: string) => void };

let pending: Pending | null = null;
const listeners = new Set<() => void>();
const changed = () => listeners.forEach((f) => f());

function open(q: Omit<Pending, 'answer'>, resolve: (yes: boolean, text?: string) => void) {
  pending?.answer(false); // a second question cancels the first, so nothing happens on an old answer
  const me: Pending = { ...q, answer: (yes, text) => { if (pending === me) { pending = null; changed(); } resolve(yes, text); } };
  pending = me; changed();
}

/** Ask, and get true for the main button, false for Cancel, Escape, or a click outside. */
export function askConfirm(q: Ask): Promise<boolean> {
  return new Promise((resolve) => open(q, (yes) => resolve(yes)));
}

/** Ask for a line of text (a new name): the trimmed text, or null for Cancel or an empty box. */
export function askText(q: Ask & { label: string; value: string }): Promise<string | null> {
  const { label, value, ...rest } = q;
  return new Promise((resolve) => open({ ...rest, field: { label, value } }, (yes, text) => resolve(yes && text?.trim() ? text.trim() : null)));
}

/** For tests and the host: the question open now, if any. */
export const openQuestion = () => pending;

export function ConfirmHost() {
  const q = useSyncExternalStore((f) => { listeners.add(f); return () => listeners.delete(f); }, () => pending);
  // On document.body: a parent with its own layout (the phone view) can't trap or squeeze it.
  return q ? createPortal(<ConfirmDialog key={q.title + q.ok} q={q} />, document.body) : null;
}

function ConfirmDialog({ q }: { q: Pending }) {
  const dialog = useDialog(() => q.answer(false)); // Escape is Cancel. Focus starts on Cancel (or in the text box): the safe place
  const [text, setText] = useState(q.field?.value ?? '');
  return (
    <div ref={dialog} tabIndex={-1} className="ask" role={q.field ? 'dialog' : 'alertdialog'} aria-modal="true" aria-labelledby="ask-title" aria-describedby={q.text ? 'ask-text' : undefined}
      style={{ position: 'fixed', inset: 0, background: 'var(--backdrop)', display: 'grid', placeItems: 'center', zIndex: 40 }}
      onPointerDown={(e) => { if (e.target === e.currentTarget) q.answer(false); }}>
      <form onSubmit={(e) => { e.preventDefault(); if (!q.field || text.trim()) q.answer(true, text); }}
        style={{ background: 'var(--bg)', color: 'var(--text)', border: '1px solid var(--muted)', boxShadow: 'var(--lift)', padding: 20, width: 400, maxWidth: 'calc(100vw - 32px)', boxSizing: 'border-box', display: 'grid', gap: 12 }}>
        <h2 id="ask-title" style={{ margin: 0, fontSize: 18 }}>{q.title}</h2>
        {q.text && <p id="ask-text" style={{ margin: 0 }}>{q.text}</p>}
        {q.field && <label style={{ display: 'grid', gap: 4 }}>{q.field.label}
          <input autoFocus value={text} onChange={(e) => setText(e.target.value)} onFocus={(e) => e.target.select()} />
        </label>}
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <button type="button" onClick={() => q.answer(false)}>{q.cancel ?? 'Cancel'}</button>
          <button type="submit" className={q.danger ? 'danger' : 'primary'} disabled={!!q.field && !text.trim()}>{q.ok}</button>
        </div>
      </form>
    </div>
  );
}
