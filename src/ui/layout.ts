import { coarse } from '../perform/device';

// Where the sidebar and timeline sit (sidebar left or right, timeline top or bottom), a white field instead of green, and
// large buttons on a computer, kept in this browser.
const KEY = { sideLeft: 'freeform:sidebar-left', timelineTop: 'freeform:timeline-top', whiteField: 'freeform:white-field', bigButtons: 'freeform:big-buttons' } as const;
export type LayoutPref = keyof typeof KEY;
export const layoutPref = (k: LayoutPref) => { try { return localStorage.getItem(KEY[k]) === '1'; } catch { return false; } };
export const setLayoutPref = (k: LayoutPref, on: boolean) => { try { if (on) localStorage.setItem(KEY[k], '1'); else localStorage.removeItem(KEY[k]); } catch { /* storage blocked: this visit only */ } };

/** 44 px buttons and fields (Apple's minimum for a finger): always on a touch screen, and on a computer with Layout → Large
 *  buttons. The CSS follows the class "big" on <html>, which app/index.html sets before the first paint. */
export const big = () => coarse() || layoutPref('bigButtons');
export const setBig = (on: boolean) => { setLayoutPref('bigButtons', on); document.documentElement.classList.toggle('big', big()); };
