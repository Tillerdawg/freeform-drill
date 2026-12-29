// Browser checks of the things a director trusts FreeFORM Drill with: that a draft survives My shows, that removed music
// comes back with Undo, and that a phone keeps working with no signal. They run against the production build (offline
// use only works there), each in a fresh browser profile.
// Run after a build:  npm run build && npm run journeys
// Needs Playwright once:  npm i --no-save playwright && npx playwright install chromium  (or set CHROME to an installed Chrome)
import { preview } from 'vite';
import { createRequire } from 'node:module';

const { chromium, devices } = createRequire(import.meta.url)('playwright'); // require: also finds a global install

const server = await preview({ preview: { port: 5198, strictPort: true }, logLevel: 'error' });
const BASE = 'http://localhost:5198/';
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
let failed = 0;

/** A show with no performers yet: two sets and a podium. Only the blank first-visit show may be dropped; this is a draft. */
const draft = {
  format: 'freeform-show', version: 1, id: 'journey-draft', title: 'Prop draft', hash: 'highSchool',
  sections: [{ id: 's1', name: 'Trumpets', letter: 'T' }], performers: [], props: [{ id: 'pr1', name: 'Podium', w: 4, h: 2 }],
  sets: [{ id: 'set1', name: '1', counts: 0, pos: {}, props: { pr1: { x: 0, y: 30, angle: 0 } } },
    { id: 'set2', name: '2', counts: 8, pos: {}, props: { pr1: { x: 0, y: 30, angle: 0 } } }],
};
/** One trumpet, with a recording (its bytes go into this browser's storage under audioId). */
const withMusic = {
  format: 'freeform-show', version: 1, id: 'journey-music', title: 'With music', hash: 'highSchool',
  sections: [{ id: 's1', name: 'Trumpets', letter: 'T' }], performers: [{ id: 'p1', section: 's1', number: 1 }],
  sets: [{ id: 'set1', name: '1', counts: 0, pos: { p1: { x: 0, y: 28 } } }, { id: 'set2', name: '2', counts: 8, pos: { p1: { x: -8, y: 28 } } }],
  music: { name: 'click.wav', audioId: 'journey-audio', taps: [] },
};

async function journey(name, f) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  try { await f(ctx); console.log(`✓ ${name}`); } catch (e) { failed++; console.error(`✗ ${name}\n`, e); } finally { await ctx.close(); }
}
const check = (ok, what) => { if (!ok) throw new Error(what); };
/** Open the editor with `show` as the autosaved show, as if it were the one open last visit. */
async function editorWith(ctx, show, audio) {
  const page = await ctx.newPage();
  await page.goto(`${BASE}app/`);
  await page.evaluate(async ({ show, audio }) => {
    localStorage.clear();
    sessionStorage.clear(); // this tab opened the blank first-visit show: open `show`, not that one, after the reload
    localStorage.setItem('freeform:autosave', JSON.stringify(show));
    if (audio) await new Promise((ok, fail) => {
      const r = indexedDB.open('freeform', 2);
      r.onupgradeneeded = () => { for (const s of ['audio', 'shows', 'versions']) r.result.createObjectStore(s); };
      r.onsuccess = () => { const tx = r.result.transaction('audio', 'readwrite'); tx.objectStore('audio').put(new Blob(['RIFF'], { type: 'audio/wav' }), audio); tx.oncomplete = () => { r.result.close(); ok(); }; tx.onerror = fail; };
      r.onerror = fail;
    });
  }, { show, audio });
  await page.reload();
  await page.waitForSelector('canvas');
  await page.waitForTimeout(1500); // the autosave reaches the library
  return page;
}
const shows = (page) => page.evaluate(() => new Promise((ok) => {
  const r = indexedDB.open('freeform', 2);
  r.onsuccess = () => { const q = r.result.transaction('shows').objectStore('shows').getAllKeys(); q.onsuccess = () => { r.result.close(); ok(q.result.map(String)); }; };
}));
const stored = (page, id) => page.evaluate((id) => new Promise((ok) => {
  const r = indexedDB.open('freeform', 2);
  r.onsuccess = () => { const q = r.result.transaction('audio').objectStore('audio').get(id); q.onsuccess = () => { r.result.close(); ok(!!q.result); }; };
}), id);

await journey('A draft with a prop and no performers stays in My shows after opening the list and another show', async (ctx) => {
  const page = await editorWith(ctx, draft);
  check((await shows(page)).includes('journey-draft'), 'the draft never reached the library');
  await page.getByRole('button', { name: /^Show: / }).first().click(); // the show menu, under the show's name
  await page.getByRole('button', { name: 'My shows…' }).click();
  await page.waitForTimeout(800);
  check((await shows(page)).includes('journey-draft'), 'opening My shows deleted the draft');
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Help' }).first().click();
  await page.getByRole('button', { name: /^Try the sample show/ }).first().click();
  await page.waitForTimeout(1500);
  check((await shows(page)).includes('journey-draft'), 'opening the sample deleted the draft');
});

await journey("When this browser can't save, opening another show waits for the director's choice", async (ctx) => {
  const page = await editorWith(ctx, { ...draft, performers: [{ id: 'p1', section: 's1', number: 1 }], sets: draft.sets.map((x) => ({ ...x, pos: { p1: { x: 0, y: 28 } } })) });
  await page.evaluate(() => { // the library refuses from now on, like a full disk
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (...a) { if (this.name === 'shows') throw new DOMException('full', 'QuotaExceededError'); return put.apply(this, a); };
  });
  await page.getByRole('button', { name: /^Show: / }).first().click();
  await page.getByRole('button', { name: 'Show settings…' }).click();
  await page.getByLabel('Show title').fill('Prop draft, edited'); // a change the library hasn't got
  await page.getByRole('button', { name: 'Done' }).click();
  await page.waitForTimeout(1200);
  await page.getByRole('button', { name: 'Help' }).first().click();
  await page.getByRole('button', { name: /^Try the sample show/ }).first().click();
  await page.getByText("This browser couldn't save").waitFor({ timeout: 5000 });
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
  await page.getByRole('button', { name: 'Stay here' }).click();
  check(await page.getByRole('button', { name: 'Show: Prop draft, edited' }).count() === 1, 'the show switched even though it could not be saved');
});

await journey("Two tabs with different shows: a reload opens each tab's own, not whichever saved last", async (ctx) => {
  const a = await editorWith(ctx, draft);
  await editorWith(ctx, withMusic); // the second tab's show is now the browser's autosave
  await a.reload();
  await a.waitForSelector('canvas');
  await a.waitForTimeout(1500);
  check(await a.locator('button', { hasText: 'Prop draft' }).count() > 0, "the first tab reopened the other tab's show");
});

await journey('Remove music, then Undo: the recording is still there to play', async (ctx) => {
  const page = await editorWith(ctx, withMusic, 'journey-audio');
  await page.getByRole('button', { name: /Music$/ }).first().click();
  await page.getByRole('button', { name: 'Remove music' }).click();
  await page.keyboard.press('Escape');
  await page.locator('canvas').click({ position: { x: 20, y: 20 } }); // the field has the keyboard, as after any edit
  await page.keyboard.press('Control+z');
  await page.waitForTimeout(300);
  check(await stored(page, 'journey-audio'), 'Remove music deleted the recording, so Undo brought back a silent show');
  await page.getByRole('button', { name: /Music$/ }).first().click();
  check(await page.getByText('click.wav').isVisible(), 'Undo did not bring the music back');
  check(!(await page.getByText("The recording isn't in this browser").isVisible()), 'the recording is missing after Undo');
});

await journey('Keyboard activation opens timeline sets and restores focus from a Review warning', async (ctx) => {
  const page = await editorWith(ctx, draft);
  const first = page.getByRole('button', { name: 'Go to set 1', exact: true });
  const second = page.getByRole('button', { name: 'Go to set 2', exact: true });
  await second.press('Enter');
  check(await second.getAttribute('aria-current') === 'step', 'Enter did not open set 2');
  await first.press('Space');
  check(await first.getAttribute('aria-current') === 'step', 'Space did not open set 1');
  await page.getByRole('button', { name: 'Help', exact: true }).click();
  await page.getByRole('button', { name: /^Try the practice show/ }).click();
  await page.getByRole('tab', { name: /^Review/ }).click();
  const review = page.getByRole('region', { name: 'Review', exact: true });
  const warning = review.locator('li button').first();
  const warningText = await warning.innerText();
  await warning.press('Enter');
  check(await review.locator('[tabindex="-1"]:focus').count() === 1, 'opening a warning lost focus');
  await review.getByRole('button', { name: 'Show list' }).press('Enter');
  check(await review.locator('li button:focus').innerText() === warningText, 'focus did not return to the warning');
});

await journey("Arrows on a tab reached by keyboard switch tabs, and never nudge the selected performers or the playhead", async (ctx) => {
  const page = await editorWith(ctx, { ...withMusic, id: 'journey-keys', music: undefined });
  await page.getByRole('button', { name: 'Go to set 2', exact: true }).press('Enter');
  await page.keyboard.press('Control+a');
  const setTab = page.getByRole('tab', { name: /^Set/ }), selectTab = page.getByRole('tab', { name: /^Select/ });
  await setTab.focus();
  await page.keyboard.press('ArrowRight');
  check(await selectTab.getAttribute('aria-selected') === 'true', 'ArrowRight did not move to the Select tab');
  check(await selectTab.evaluate((el) => el === document.activeElement), 'focus did not follow the tab');
  await page.keyboard.press('ArrowLeft');
  check(await setTab.getAttribute('aria-selected') === 'true', 'ArrowLeft did not move back to the Set tab');
  check(await page.getByRole('button', { name: 'Undo' }).isDisabled(), 'an arrow on a tab nudged the selected performer');
  check(await page.getByRole('button', { name: 'Go to set 2', exact: true }).getAttribute('aria-current') === 'step', 'an arrow on a tab moved the playhead');
});

await journey('On iPad the tools are reachable and the portrait inspector leaves the shape handles on the field', async (ctx0) => {
  await ctx0.close();
  const ctx = await browser.newContext({ ...devices['iPad Mini'], colorScheme: 'dark' });
  try {
    const show = {
      ...draft, props: [], performers: [{ id: 'p1', section: 's1', number: 1 }, { id: 'p2', section: 's1', number: 2 }],
      sets: draft.sets.map((s) => ({ ...s, pos: { p1: { x: -32, y: 38 }, p2: { x: 32, y: 38 } }, props: {} })),
    };
    const page = await editorWith(ctx, show);
    await page.getByRole('button', { name: 'Go to set 2', exact: true }).tap();
    await page.getByRole('button', { name: 'More tools' }).tap();
    const tools = page.locator('#more-drill-tools');
    await tools.getByRole('button', { name: 'Markup', exact: true }).tap();
    await page.getByRole('menuitemradio', { name: 'Arrow', exact: true }).waitFor();
    await page.getByRole('button', { name: 'More tools' }).tap();
    check(await page.getByRole('button', { name: 'Sidebar' }).getAttribute('aria-pressed') === 'true', 'an upright iPad should start with the sidebar open');
    await page.getByRole('tab', { name: 'Select', exact: true }).tap();
    await page.getByRole('button', { name: 'Select all', exact: true }).tap();
    await page.getByRole('button', { name: 'More tools' }).tap();
    for (const name of [/^Delete/, 'Mirror', 'Rotate and scale', 'Path', 'Labels', /^Snap/, /^Reset to set/, 'Move']) {
      const button = tools.getByRole('button', { name });
      check(await button.isVisible(), `More tools is missing ${name}`);
    }
    await tools.getByRole('button', { name: 'Path', exact: true }).tap();
    await page.getByRole('region', { name: 'Path', exact: true }).waitFor();
    await page.getByRole('button', { name: 'More tools' }).tap();
    const shapeMenu = page.getByRole('button', { name: 'Shape', exact: true });
    await shapeMenu.tap();
    await page.getByRole('radio', { name: 'Bézier', exact: true }).tap();
    await page.getByRole('button', { name: 'Independent handles', exact: true }).waitFor();
    await shapeMenu.tap();
    await page.getByRole('radio', { name: 'Arc', exact: true }).tap();
    const canvas = page.locator('canvas');
    const field = await canvas.boundingBox();
    const inspector = await page.locator('.editor-inspector').boundingBox();
    check(inspector.y >= field.y + field.height, 'the portrait inspector overlays the canvas');
    // Blue handle fills must receive pointer events on the canvas itself.
    const readHandles = () => canvas.evaluate(async (c) => {
      await new Promise(requestAnimationFrame);
      const r = c.getBoundingClientRect(), image = c.getContext('2d').getImageData(0, 0, c.width, c.height);
      const blue = getComputedStyle(document.documentElement).getPropertyValue('--blue').trim();
      const rgb = blue.slice(1).match(/../g).map((s) => parseInt(s, 16));
      const hits = [];
      for (let y = 0; y < image.height; y += 5) {
        for (let x = 0; x < image.width; x += 5) {
          const i = (y * image.width + x) * 4;
          if (!rgb.every((v, j) => image.data[i + j] === v)) continue;
          const screenX = r.left + x * r.width / c.width, screenY = r.top + y * r.height / c.height;
          hits.push({ x: screenX, y: screenY, reachable: document.elementFromPoint(screenX, screenY) === c });
        }
      }
      return hits;
    });
    const handles = await readHandles();
    check(handles.length > 3 && handles.every((p) => p.reachable), 'blue shape handles are missing or covered');
    const right = handles.reduce((a, b) => a.x > b.x ? a : b);
    const touch = await ctx.newCDPSession(page);
    await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: right.x, y: right.y }] });
    await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: right.x + 28, y: right.y }] });
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    check((await readHandles()).some((p) => p.x > right.x + 12), 'a finger drag did not move the right arc handle');
  } finally { await ctx.close(); }
});

await journey('Find a measure and performer, focus a move warning, and preview a later print page', async (ctx) => {
  const page = await editorWith(ctx, draft);
  await page.getByRole('button', { name: 'Help', exact: true }).click();
  await page.getByRole('button', { name: /^Try the practice show/ }).click();
  const find = page.getByRole('button', { name: /^Find( set or performer)?…$/ });
  await find.click();
  const measure = page.getByRole('searchbox', { name: 'Search by set or measure' });
  await measure.fill('m. 7');
  await measure.press('Enter');
  await page.locator('button[aria-current=step][aria-label="Go to set 3"]').waitFor();
  const inspector = page.locator('.editor-inspector');
  await inspector.getByText('Move 2 → 3', { exact: true }).waitFor();
  await page.getByRole('tab', { name: /^Review/ }).click();
  await page.getByRole('button', { name: 'This move' }).click();
  const review = page.getByRole('region', { name: 'Review', exact: true });
  check(await review.getByRole('heading').allTextContents().then((a) => a.join() === 'Move 2 → 3'), 'Review showed a warning outside the chosen move');
  await review.locator('li button').first().click();
  const focus = review.getByRole('button', { name: 'Focus on these performers' });
  await focus.click();
  check(await focus.getAttribute('aria-pressed') === 'true', 'the warning did not focus its performers');
  await review.getByRole('button', { name: 'Show list' }).click();
  await find.click();
  await page.getByRole('button', { name: 'Find performer', exact: true }).click();
  const performer = page.getByRole('searchbox', { name: 'Search by name, dot, or group' });
  await performer.fill('P1');
  await performer.press('Enter');
  await inspector.getByText(/^P1\b/).first().waitFor();
  check(await page.locator('.zoom-pct').textContent() !== '100%', 'Find did not frame the performer');
  await page.getByRole('button', { name: 'Export', exact: true }).click();
  await page.getByRole('button', { name: 'Print…', exact: true }).click();
  const print = page.getByRole('dialog', { name: 'Print', exact: true });
  await print.getByText('1 performer · 1 page', { exact: true }).waitFor();
  await print.getByRole('radio', { name: /^Everyone/ }).check();
  const first = await print.locator('.dot-card header').first().innerText();
  await print.getByRole('button', { name: 'Next page' }).click();
  await print.getByText(/^Page 2 of/).waitFor();
  check((await print.locator('.dot-card header').first().innerText()) !== first, 'print preview still showed the first page');
  await print.getByRole('radio', { name: /^Drill charts/ }).check();
  await print.getByRole('button', { name: 'Next page' }).click();
  await print.getByRole('img', { name: /Drill chart.*Set 2/ }).waitFor();
  await print.getByRole('button', { name: 'Cancel' }).click();
  await page.getByRole('button', { name: 'Share…', exact: true }).click();
  const share = page.getByRole('dialog', { name: 'Share with performers' });
  await share.getByText(/Link is too long for a QR code|QR code is hard to scan from a distance/).waitFor();
  check(await share.getByRole('button', { name: 'Copy link' }).isEnabled(), 'the snapshot has no copy action');
  await share.getByRole('button', { name: 'Use Keep phones up to date' }).click();
  await share.getByRole('button', { name: 'Publish to phones' }).waitFor();
});

await journey('Leave names out: a published show can go to phones with drill numbers only, and the choice stays with the show', async (ctx) => {
  const page = await editorWith(ctx, draft);
  await page.getByRole('button', { name: 'Help', exact: true }).click();
  await page.getByRole('button', { name: /^Try the sample show/ }).click();
  const open = async () => {
    await page.getByRole('button', { name: 'Share…', exact: true }).click();
    const share = page.getByRole('dialog', { name: 'Share with performers' });
    await share.getByRole('button', { name: 'Keep phones up to date', exact: true }).click();
    return share;
  };
  let share = await open();
  const box = share.getByRole('checkbox', { name: /^Leave names out/ });
  check(!(await box.isChecked()), 'Leave names out started checked');
  await box.check();
  await share.getByText("Not included: the roster's names.", { exact: false }).waitFor();
  await share.getByRole('button', { name: 'Close' }).click();
  share = await open();
  check(await share.getByRole('checkbox', { name: /^Leave names out/ }).isChecked(), 'Leave names out was forgotten when the dialog opened again');
});

await journey('Opening a saved file says what it brought back, and what it left out', async (ctx) => {
  const page = await editorWith(ctx, draft);
  const plain = { ...withMusic, id: 'opened-copy', title: 'Opened Copy' }; // a plain save: the show names its recording, the file doesn't carry it
  await page.locator('input[type=file][accept*=".freeform"]').setInputFiles({ name: 'Opened Copy.freeform', mimeType: 'application/octet-stream', buffer: Buffer.from(JSON.stringify(plain)) });
  await page.getByText(/^In this file: .*Not in it: the recording/).waitFor();
});

await journey('Named groups overlap: Brass plus Woodwinds saved as one group, found with Find, and dimmed from the Show tab', async (ctx) => {
  const page = await editorWith(ctx, draft);
  await page.getByRole('button', { name: 'Help', exact: true }).click();
  await page.getByRole('button', { name: /^Try the sample show/ }).click();
  const inspector = page.locator('.editor-inspector'), selectedLine = () => inspector.getByText(/^\d+ selected/).first().innerText();
  await page.getByRole('tab', { name: /^Select/ }).click();
  const groups = page.getByRole('group', { name: 'Groups' });
  await groups.getByRole('button', { name: /^Brass/ }).click();
  await groups.getByRole('button', { name: /^Woodwinds/ }).click({ modifiers: ['Shift'] });
  check((await selectedLine()).startsWith('30 selected'), 'Shift-click did not add Woodwinds to Brass');
  await groups.getByRole('button', { name: 'Save as group…' }).click();
  await page.getByRole('dialog').getByRole('textbox').fill('Horns and reeds');
  await page.getByRole('dialog').getByRole('button', { name: 'Save' }).click();
  await groups.getByRole('button', { name: 'Horns and reeds (30)' }).waitFor();
  await page.keyboard.press('Escape'); // nothing selected
  await page.getByRole('button', { name: /^Find( set or performer)?…$/ }).click();
  await page.getByRole('button', { name: 'Find performer', exact: true }).click();
  const search = page.getByRole('searchbox', { name: 'Search by name, dot, or group' });
  await search.fill('horns and');
  await search.press('Enter');
  check((await selectedLine()).startsWith('30 selected'), 'Find did not select the group');
  await page.getByRole('tab', { name: /^Show/ }).click();
  await page.getByText('Groups', { exact: true }).click();
  await page.getByRole('button', { name: 'Brass: shown in the editor' }).click();
  await page.getByRole('button', { name: 'Horns and reeds: some dimmed or hidden in the editor' }).waitFor();
  await page.getByRole('tab', { name: /^Select/ }).click();
  check(await groups.getByRole('button', { name: 'Brass (0)' }).isDisabled(), 'a dimmed group can still be picked');
});

await journey('Review flags a performer off the field, and a dismissed entrance stays dismissed', async (ctx) => {
  const off = { ...withMusic, id: 'journey-off', music: undefined, sets: [withMusic.sets[0], { ...withMusic.sets[1], pos: { p1: { x: 100, y: 28 } } }] };
  const page = await editorWith(ctx, off);
  await page.getByRole('tab', { name: /^Review/ }).click();
  const review = page.getByRole('region', { name: 'Review', exact: true });
  await review.getByText(/1 performer off the field: T1/).waitFor();
  await review.getByRole('checkbox', { name: /^Select: Off the edge/ }).check(); // an entrance, say (the move is also too big; that one stays)
  await review.getByRole('button', { name: 'Dismiss 1' }).click();
  await review.getByRole('tab', { name: 'Dismissed (1)' }).waitFor();
  check(await review.getByText(/off the field/).count() === 0, 'the dismissed off-the-field warning is still in the list');
});

await journey('This set only: a nudge in set 2 leaves set 3, where the performer held, where it was', async (ctx) => {
  const sets = [{ id: 'set1', name: '1', counts: 0, pos: { p1: { x: 0, y: 28 } } }, { id: 'set2', name: '2', counts: 8, pos: { p1: { x: -8, y: 28 } } },
    { id: 'set3', name: '3', counts: 8, pos: { p1: { x: -8, y: 28 } } }];
  const page = await editorWith(ctx, { ...withMusic, id: 'journey-only', music: undefined, sets });
  await page.getByRole('button', { name: 'Go to set 2', exact: true }).click();
  await page.keyboard.press('Control+a');
  await page.getByRole('tab', { name: /^Select/ }).click();
  await page.getByText('Changes here carry into set 3, where they hold.').waitFor();
  await page.getByRole('checkbox', { name: 'This set only' }).check();
  await page.getByText('Changes stay in set 2; set 3 keeps its spots.').waitFor();
  check((await page.locator('.editor-inspector').innerText()).includes('this set only'), 'the inspector strip does not say This set only is on');
  await page.evaluate(() => document.activeElement?.blur?.());
  await page.keyboard.press('ArrowUp'); // one step toward the back, in set 2 only
  await page.waitForTimeout(200);
  check(await page.getByText(/set 3 keeps its spots|carry into set 3/).count() === 0, 'the nudge carried into set 3 (it still holds the same spot)');
});

await journey('Sets list: type measures and counts straight down the table, sort by biggest step, and Undo', async (ctx) => {
  const sets = [{ id: 'set1', name: '1', counts: 0, pos: { p1: { x: 0, y: 28 } } }, { id: 'set2', name: '2', counts: 8, pos: { p1: { x: -2, y: 28 } } },
    { id: 'set3', name: '3', counts: 8, pos: { p1: { x: -30, y: 28 } } }];
  const page = await editorWith(ctx, { ...withMusic, id: 'journey-sets-list', music: undefined, sets });
  await page.getByRole('tab', { name: /^Set/ }).click();
  await page.getByRole('button', { name: 'Sets list…' }).click();
  const list = page.getByRole('dialog', { name: 'Sets list' });
  check(await list.evaluate((el) => el === document.activeElement), "focus started on a control (an iPad opens the Sort by menu when it gets focus)");
  await page.keyboard.press('Tab');
  check(await list.getByRole('combobox', { name: 'Sort by' }).evaluate((el) => el === document.activeElement), 'Tab did not go to the first control');
  await list.getByRole('textbox', { name: 'Measures for set 2' }).fill('5–6');
  await page.waitForTimeout(600); // edits within half a second are one Undo step, like typing
  const counts = list.getByRole('spinbutton', { name: 'Counts into set 3' }).or(list.getByRole('textbox', { name: 'Counts into set 3' }));
  await counts.fill('16'); await counts.press('Tab');
  await list.getByText('Lands on count').waitFor();
  check(/\b24\b/.test(await list.locator('tbody tr').nth(2).innerText()), 'set 3 does not land on count 24 after 16 counts');
  await list.getByRole('combobox', { name: 'Sort by' }).selectOption('step');
  check((await list.locator('tbody tr').first().innerText()).startsWith('3'), 'sorting by biggest step did not put set 3 (the big move) first');
  await list.getByRole('button', { name: 'Close' }).click();
  await page.getByRole('button', { name: 'Undo' }).click();
  await page.getByRole('button', { name: 'Sets list…' }).click();
  check(await list.getByRole('textbox', { name: 'Measures for set 2' }).inputValue() === '5–6', 'one Undo took back more than the last edit');
  check(await list.getByRole('textbox', { name: 'Counts into set 3' }).or(list.getByRole('spinbutton', { name: 'Counts into set 3' })).inputValue() === '8', 'Undo did not take back the counts');
});

await journey('Move menu: a gate turn goes the long way around, and half time changes the step readout', async (ctx) => {
  const performers = [0, 1, 2].map((k) => ({ id: `g${k}`, section: 's1', number: k + 1 }));
  const sets = [{ id: 'set1', name: '1', counts: 0, pos: { g0: { x: 0, y: 28 }, g1: { x: 4, y: 28 }, g2: { x: 8, y: 28 } } },
    { id: 'set2', name: '2', counts: 16, pos: { g0: { x: 0, y: 28 }, g1: { x: 0, y: 32 }, g2: { x: 0, y: 36 } } }];
  const page = await editorWith(ctx, { ...withMusic, id: 'journey-long-way', music: undefined, performers, sets });
  await page.getByRole('button', { name: 'Go to set 2', exact: true }).click();
  await page.keyboard.press('Control+a');
  await page.getByRole('button', { name: /^Move$/ }).click();
  await page.getByRole('button', { name: 'Turn as a group' }).click();
  await page.getByText(/^Turning 90° counterclockwise/).waitFor();
  await page.getByRole('button', { name: 'Long way around' }).click();
  await page.getByText(/^Turning 270° clockwise/).waitFor();
  await page.getByRole('button', { name: 'Short way around' }).waitFor();
  const half = page.getByRole('checkbox', { name: /^Half time/ });
  await half.check();
  check(await half.isChecked(), 'Half time did not stay checked');
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Find set or performer…' }).or(page.getByRole('button', { name: 'Find…' })).first().click();
  await page.getByRole('button', { name: 'Find performer' }).click();
  await page.getByRole('searchbox').fill('T3');
  await page.keyboard.press('Enter');
  await page.getByRole('tab', { name: /^Select/ }).click();
  await page.getByText(/^Move into set 2, half time: /).waitFor();
});

await journey('A new writer gets from the opening dots to the next set and Shape', async (ctx) => {
  const show = { ...draft, id: 'journey-first-move', props: [],
    performers: [{ id: 'p1', section: 's1', number: 1 }, { id: 'p2', section: 's1', number: 2 }],
    sets: [{ ...draft.sets[0], props: {}, pos: { p1: { x: -4, y: 30 }, p2: { x: 4, y: 30 } } }],
  };
  const page = await editorWith(ctx, show);
  await page.getByRole('button', { name: 'Add your next set' }).click();
  await page.keyboard.press('Control+a');
  const tip = page.getByRole('complementary', { name: 'First move' });
  await tip.getByText('Use Shape in the toolbar to form this group.').waitFor();
  await page.getByRole('button', { name: 'Shape', exact: true }).click();
  await page.getByRole('radio', { name: 'Arc', exact: true }).click();
  await tip.waitFor({ state: 'hidden' });
});

await journey('Who goes where: Keep order puts T1 first along a line even when the shortest moves would not, and Swap spots trades them', async (ctx) => {
  const show = { ...draft, id: 'journey-order', props: [],
    performers: [{ id: 'p1', section: 's1', number: 1 }, { id: 'p2', section: 's1', number: 2 }],
    sets: [{ ...draft.sets[0], props: {}, pos: { p1: { x: 4, y: 30 }, p2: { x: -4, y: 30 } } }], // T2 on the left, T1 on the right
  };
  const page = await editorWith(ctx, show);
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('freeform:autosave')).sets[1]?.pos);
  const until = async (ok, what) => { for (let k = 0; k < 40; k++) { const pos = await saved(); if (pos && ok(pos)) return; await page.waitForTimeout(150); } throw new Error(what); };
  await page.getByRole('button', { name: 'Add your next set' }).click();
  await page.keyboard.press('Control+a');
  await page.getByRole('button', { name: 'Shape', exact: true }).click();
  await page.getByRole('radio', { name: 'Line', exact: true }).click();
  await page.getByRole('combobox', { name: 'Who goes where' }).selectOption('order');
  await page.getByText(/^Biggest step into set 2: /).waitFor(); // what the shape does to the move, live in its options
  await page.getByText(/^(Too close on the way|No one passes closer than a step)/).waitFor();
  await page.getByRole('button', { name: 'Done (Esc)' }).click();
  await until((pos) => pos.p1.x < pos.p2.x, 'Keep order did not put T1 at the start of the line');
  await page.keyboard.press('Control+a');
  await page.getByRole('button', { name: 'Swap spots' }).click();
  await until((pos) => pos.p1.x > pos.p2.x, 'Swap spots did not trade T1 and T2');
});

await journey('Pin during a shape: drag a performer onto a spot, and with Pin on, one standing under a handle', async (ctx) => {
  const at = { p1: { x: -8, y: 30 }, p2: { x: 0, y: 30 }, p3: { x: 8, y: 30 } };
  const show = { ...draft, id: 'journey-pin', props: [], performers: [1, 2, 3].map((n) => ({ id: 'p' + n, section: 's1', number: n })),
    sets: [{ ...draft.sets[0], props: {}, pos: at }, { ...draft.sets[1], props: {}, pos: at }] };
  const page = await editorWith(ctx, show);
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('freeform:autosave')).sets[1].pos);
  const until = async (ok, what) => { for (let k = 0; k < 40; k++) { if (ok(await saved())) return; await page.waitForTimeout(150); } throw new Error(what); };
  await page.getByRole('button', { name: 'Go to set 2', exact: true }).click();
  await page.keyboard.press('Control+a');
  await page.getByRole('button', { name: 'Shape', exact: true }).click();
  await page.getByRole('radio', { name: 'Line', exact: true }).click();
  await page.waitForTimeout(300);
  // The shape panel leads with what's being shaped; pinning and the selection's other tools wait, folded, until asked for.
  await page.getByText('Shaping T1–3 into set 2 · 8 counts from set 1').waitFor();
  check(!(await page.getByRole('button', { name: 'Pin', exact: true }).isVisible()), 'Pin shows before anyone asked for it');
  check(!(await page.getByRole('button', { name: 'Lasso' }).isVisible()), 'the Selection tools are open while shaping');
  await page.getByText('Selection tools', { exact: true }).click();
  check(await page.getByRole('button', { name: 'Lasso' }).isVisible(), 'Selection tools did not open');
  // Where things are, by color: the selected middle performer is gold, the two end handles (over T1 and T3) are blue.
  const spots = await page.evaluate(() => {
    const c = document.querySelector('canvas'), g = c.getContext('2d'), { width: w, height: h } = c, d = g.getImageData(0, 0, w, h).data, k = c.clientWidth / w;
    const near = (i, [r, gg, b]) => Math.abs(d[i] - r) < 30 && Math.abs(d[i + 1] - gg) < 30 && Math.abs(d[i + 2] - b) < 30;
    const gold = [], blue = [];
    for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) { const i = (y * w + x) * 4; if (near(i, [255, 209, 102])) gold.push([x, y]); else if (near(i, [90, 209, 255])) blue.push([x, y]); }
    const mean = (ps) => [ps.reduce((s, p) => s + p[0], 0) / ps.length * k, ps.reduce((s, p) => s + p[1], 0) / ps.length * k];
    const m = mean(gold);
    return { m, l: mean(blue.filter((p) => p[0] * k < m[0])), r: mean(blue.filter((p) => p[0] * k > m[0])) };
  });
  const box = await page.locator('canvas').boundingBox();
  const drag = async (a, b) => {
    await page.mouse.move(box.x + a[0], box.y + a[1]); await page.mouse.down();
    for (let k = 1; k <= 8; k++) await page.mouse.move(box.x + a[0] + (b[0] - a[0]) * k / 8, box.y + a[1] + (b[1] - a[1]) * k / 8);
    await page.mouse.up();
  };
  await drag(spots.m, spots.r); // T2 onto the right end
  await until((pos) => pos.p2.x === 8 && pos.p3.x === 0, 'dragging T2 onto the end spot did not pin it there');
  await page.getByText('Pinned: T2').waitFor(); // a drag-pin opens the pin section by itself
  await page.getByRole('button', { name: 'Pin', exact: true }).click();
  await drag(spots.l, spots.m); // T1, under the left handle, onto the middle
  await until((pos) => pos.p1.x === 0, 'with Pin on, T1 (under a handle) did not pin to the middle spot');
  await page.getByText('Pinned: T2, T1').waitFor();
  // Without dragging: choose T3 and a spot number, then Pin there (keyboard and touch).
  await page.getByRole('combobox', { name: 'Performer to pin' }).selectOption('p3');
  const spot = page.getByRole('spinbutton', { name: 'Spot to pin them on' });
  await spot.fill('1'); await spot.press('Tab');
  await page.getByRole('button', { name: 'Pin there' }).click();
  await until((pos) => pos.p3.x === -8, 'Pin there did not put T3 on spot 1');
  await page.getByText(/^Pinned: .*T3/).waitFor();
});

await journey('Share: a roster name typed into a note gets a warning before the plain link', async (ctx) => {
  const performers = [{ id: 'p1', section: 's1', number: 1, name: 'Maria Lopez' }];
  const sets = [{ id: 'set1', name: '1', counts: 0, pos: { p1: { x: 0, y: 28 } } }, { id: 'set2', name: '2', counts: 8, pos: { p1: { x: -8, y: 28 } }, note: 'Maria leads the arc' }];
  const page = await editorWith(ctx, { ...withMusic, id: 'journey-names', music: undefined, performers, sets });
  await page.getByRole('button', { name: 'Share…', exact: true }).click();
  const share = page.getByRole('dialog', { name: 'Share with performers' });
  await share.getByRole('button', { name: 'Send this version' }).click();
  await share.getByRole('alert').getByText(/Names in the notes:/).waitFor();
  check((await share.getByRole('alert').innerText()).includes('Maria Lopez'), 'the warning does not name Maria Lopez');
});

await journey("Delete asks in FreeFORM's own dialog: Escape and Cancel keep everyone, the red button deletes, Undo brings them back", async (ctx) => {
  const show = { ...draft, id: 'journey-delete', props: [],
    performers: [{ id: 'p1', section: 's1', number: 1 }, { id: 'p2', section: 's1', number: 2 }],
    sets: [{ ...draft.sets[0], props: {}, pos: { p1: { x: -4, y: 30 }, p2: { x: 4, y: 30 } } }],
  };
  const page = await editorWith(ctx, show);
  let browserBox = false;
  page.on('dialog', (d) => { browserBox = true; void d.dismiss(); });
  const ask = page.getByRole('alertdialog', { name: 'Delete 2 performers?' });
  const toolbarDelete = page.getByRole('toolbar', { name: 'Drill tools' }).getByRole('button', { name: /^Delete/ });
  await page.keyboard.press('Control+a');
  await page.keyboard.press('Delete');
  await ask.waitFor();
  check(await ask.getByRole('button', { name: 'Cancel' }).evaluate((b) => b === document.activeElement), 'focus did not start on Cancel');
  await page.keyboard.press('Escape');
  await ask.waitFor({ state: 'hidden' });
  check(await toolbarDelete.isEnabled(), 'Escape deleted or dropped the selection');
  await toolbarDelete.click();
  await ask.getByRole('button', { name: 'Cancel' }).click();
  await ask.waitFor({ state: 'hidden' });
  check(await toolbarDelete.isEnabled(), 'Cancel deleted or dropped the selection');
  await toolbarDelete.click();
  await ask.getByRole('button', { name: 'Delete 2', exact: true }).click();
  await ask.waitFor({ state: 'hidden' });
  check(await toolbarDelete.isDisabled(), 'the red button did not delete');
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await page.keyboard.press('Control+a');
  check(await toolbarDelete.getAttribute('aria-label') === 'Delete the 2 selected performers from the whole show', 'Undo did not bring both back');
  check(!browserBox, "the browser's own confirm box opened");
});

await journey('On a phone, playback stays in reach with long notes and Watch returns to the set card', async (ctx0) => {
  await ctx0.close();
  const ctx = await browser.newContext({ ...devices['iPhone 13'] });
  try {
    const page = await ctx.newPage();
    await page.goto(`${BASE}app/#perform`);
    await page.evaluate((fixture) => {
      const show = { ...fixture, music: undefined, sets: fixture.sets.map((s) => ({ ...s, note: 'Keep the bell up through the turn. '.repeat(130) })) };
      localStorage.setItem('freeform:performer', JSON.stringify({ shows: [{ show, me: 'p1', facingFront: false, follow: true }], current: 0 }));
    }, withMusic);
    await page.reload();
    await page.getByRole('button', { name: /Next set/ }).click();
    await page.getByRole('button', { name: /Watch move/ }).click();
    await page.setViewportSize({ width: 844, height: 390 });
    const transport = page.getByRole('group', { name: 'Playback controls' });
    const reachable = await transport.evaluate(async (el) => {
      const side = el.closest('.perform-side');
      side.scrollTop = side.scrollHeight;
      await new Promise(requestAnimationFrame);
      const loop = [...el.querySelectorAll('button')].find((b) => b.textContent === 'Loop');
      const r = loop.getBoundingClientRect();
      return loop.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
    });
    check(reachable, 'long ensemble notes pushed Loop out of reach');
    await transport.getByRole('button', { name: 'Loop', exact: true }).click();
    await page.getByRole('dialog', { name: 'Loop sets' }).getByRole('button', { name: 'Cancel' }).click();
    await page.getByRole('button', { name: 'Back to my dot' }).click();
    await page.locator('.dot-card .set-name').getByText('Set 2', { exact: true }).waitFor();
  } finally { await ctx.close(); }
});

await journey('An upright phone opens a new show on Find my dot, not the sideways field, and remembers the choice', async (ctx0) => {
  await ctx0.close();
  const ctx = await browser.newContext({ ...devices['iPhone 13'] });
  try {
    const page = await ctx.newPage();
    await page.goto(`${BASE}app/#perform`);
    const fresh = () => page.evaluate((show) => localStorage.setItem('freeform:performer', JSON.stringify({ shows: [{ show, me: null, facingFront: false, follow: true }], current: 0 })), withMusic);
    await fresh();
    await page.reload();
    await page.locator('main.perform-first').waitFor(); // no one picked yet: upright, with the show's name
    check(!(await page.locator('main.perform[data-sideways]').count()), 'the sideways field came first');
    await page.getByRole('button', { name: /Find my dot/ }).click();
    const box = await page.getByRole('searchbox').boundingBox();
    check(box.width > box.height * 3, `the search box is sideways (${Math.round(box.width)} × ${Math.round(box.height)})`);
    await page.getByRole('searchbox').fill('T1');
    await page.keyboard.press('Enter');
    check(await page.getByRole('dialog').count() === 0, 'picking from the upright list did not close it');
    await page.locator('.dot-card').first().waitFor(); // my dots, upright
    // The guide link under the card isn't hidden under Previous / Next (scrolled to the bottom, a tap lands on it).
    const help = page.getByRole('link', { name: /How it works for performers/ });
    await help.evaluate((a) => a.closest('.perform-dots').scrollTo(0, 1e6)); await page.waitForTimeout(200);
    check(await help.evaluate((a) => { const r = a.getBoundingClientRect(); return a.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)); }), 'Previous / Next covers the How it works link');
    // Turned sideways after the first screen, the field is sized and drawn (it didn't exist when the show loaded).
    await page.setViewportSize({ width: 844, height: 390 }); await page.waitForTimeout(800);
    const field = await page.evaluate(() => { const c = document.querySelector('canvas'); if (!c) return null;
      const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let ink = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) ink++; return { w: c.width, ink }; });
    check(field && field.w !== 300 && field.ink > 0, `the field is blank after turning the phone sideways (${JSON.stringify(field)})`);
    await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(400);
    await page.reload();
    await page.locator('.dot-card').first().waitFor().catch(() => { throw new Error('the pick was forgotten after a reload'); });
    // Staff: the whole field (laid out sideways), kept too.
    await fresh();
    await page.reload();
    await page.getByRole('button', { name: "I'm staff: show the whole field" }).click();
    await page.locator('main.perform[data-sideways]').waitFor();
    await page.reload();
    await page.locator('main.perform[data-sideways]').waitFor();
    check(!(await page.locator('main.perform-first').count()), 'staff saw Find my dot again after a reload');
  } finally { await ctx.close(); }
});

await journey('On a phone, Aa makes the cards bigger and turns on Sunlight, and the phone remembers both', async (ctx0) => {
  await ctx0.close();
  const ctx = await browser.newContext({ ...devices['iPhone 13'] });
  try {
    const page = await ctx.newPage();
    await page.goto(`${BASE}app/#perform`);
    await page.evaluate((show) => localStorage.setItem('freeform:performer', JSON.stringify({ shows: [{ show, me: show.performers[0].id, facingFront: false, follow: true }], current: 0 })), withMusic);
    await page.reload();
    const coord = () => page.locator('.dot-card .dot-coord').first().evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
    const before = await coord();
    await page.getByRole('button', { name: /^Display/ }).click();
    await page.getByRole('button', { name: 'Larger' }).click();
    await page.getByRole('checkbox', { name: /^Sunlight/ }).check();
    await page.getByRole('button', { name: 'Done' }).click();
    check(await coord() > before, 'Larger did not make the spot bigger');
    await page.reload();
    await page.locator('main.perform[data-text=xl][data-sun]').waitFor({ timeout: 5000 }).catch(() => { throw new Error('the phone forgot the text size or Sunlight after a reload'); });
  } finally { await ctx.close(); }
});

await journey('A phone opens the show, says Ready offline, and still works after losing signal', async (ctx0) => {
  await ctx0.close();
  const ctx = await browser.newContext({ ...devices['iPhone 13'] });
  try {
    const page = await ctx.newPage();
    await page.goto(`${BASE}app/#perform`);
    await page.evaluate((show) => localStorage.setItem('freeform:performer', JSON.stringify({ shows: [{ show, me: null, facingFront: false, follow: true }], current: 0 })), withMusic);
    await page.reload();
    const says = (text, timeout) => page.waitForFunction((t) => document.body.innerText.includes(t), text, { timeout });
    await says('Ready offline', 20_000); // the show and FreeFORM itself are saved on the phone
    await ctx.setOffline(true);
    await page.reload();
    await says('Ready offline', 10_000).catch(() => { throw new Error('offline, the phone no longer says Ready offline'); });
    check((await page.innerText('body')).includes('With music'), 'the show is gone offline');
  } finally { await ctx.close(); }
});

await journey('Adjust spacing closes a hole: Spread keeps the ends, modes start over from before, one Undo puts it back', async (ctx) => {
  const xs = [0, 2, 4, 6, 10, 12], at = Object.fromEntries(xs.map((x, k) => ['p' + (k + 1), { x, y: 30 }]));
  const show = { ...draft, id: 'journey-spacing', props: [], sections: [{ id: 's1', name: 'Trumpets', letter: 'T' }, { id: 's2', name: 'Horns', letter: 'H' }],
    performers: xs.map((_, k) => ({ id: 'p' + (k + 1), section: k < 4 ? 's1' : 's2', number: k + 1 })),
    sets: [{ ...draft.sets[0], props: {}, pos: at }, { ...draft.sets[1], props: {}, pos: at }] };
  const page = await editorWith(ctx, show);
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('freeform:autosave')).sets[1].pos);
  const until = async (ok, what) => { for (let k = 0; k < 40; k++) { if (ok(await saved())) return; await page.waitForTimeout(150); } throw new Error(what); };
  const panel = page.getByRole('region', { name: 'Adjust spacing' });
  await page.getByRole('button', { name: 'Go to set 2', exact: true }).click();
  await page.keyboard.press('Control+a');
  await page.getByRole('tab', { name: 'Select', exact: true }).click();
  await page.getByRole('button', { name: 'Adjust spacing' }).click();
  await panel.getByText(/1-spot hole/).waitFor();
  await panel.getByRole('button', { name: 'Spread' }).click();
  await until((pos) => pos.p1.x === 0 && pos.p6.x === 12 && Math.abs(pos.p2.x - 2.4) < 0.01, 'Spread did not keep the ends and even the rest');
  const spread = await saved();
  await panel.getByRole('button', { name: /^Slide .+'s end$/ }).first().click();
  await until((pos) => JSON.stringify(pos) !== JSON.stringify(spread), 'Slide changed nothing');
  await panel.getByRole('button', { name: 'Spread' }).click();
  await until((pos) => JSON.stringify(pos) === JSON.stringify(spread), 'Spread after Slide did not start over from before');
  await panel.getByText(/^[TH]\d: [\d.]+ steps? toward /).first().waitFor(); // who moves
  await page.waitForTimeout(600);
  await page.keyboard.press('Control+z'); // Undo with the panel open closes it (found on the iPad: a stale panel spaced from before the Undo)
  await panel.waitFor({ state: 'hidden' });
  await until((pos) => xs.every((x, k) => pos['p' + (k + 1)].x === x), 'one Undo did not put every spot back');
  await page.getByRole('combobox', { name: 'Select a section' }).selectOption({ label: 'T · Trumpets' }); // 0, 2, 4, 6: evenly spaced
  await page.getByRole('button', { name: 'Adjust spacing' }).click();
  await panel.getByText('No hole found in this form.').waitFor();
});

await journey('Pan: with Pan on, a one-finger or mouse drag moves the field instead of selecting', async (ctx) => {
  const at = { p1: { x: 0, y: 30 } };
  const show = { ...draft, id: 'journey-pan', props: [], performers: [{ id: 'p1', section: 's1', number: 1 }], sets: [{ ...draft.sets[0], props: {}, pos: at }, { ...draft.sets[1], props: {}, pos: at }] };
  const page = await editorWith(ctx, show);
  const box = await page.locator('canvas').first().boundingBox(), cx = box.x + box.width / 2, cy = box.y + box.height / 2;
  const pointer = async () => { await page.mouse.move(cx, cy); await page.mouse.move(cx + 1, cy); return page.getByText(/^Pointer: /).innerText(); };
  await page.getByRole('button', { name: 'Zoom in', exact: true }).click();
  const before = await pointer();
  const pan = page.getByRole('button', { name: 'Pan', exact: true });
  await pan.click();
  check(await pan.getAttribute('aria-pressed') === 'true', 'Pan did not turn on');
  await page.mouse.move(cx, cy); await page.mouse.down(); await page.mouse.move(cx - 200, cy, { steps: 8 }); await page.mouse.up();
  check(await pointer() !== before, 'the field did not move');
  check(await page.getByText('Nothing selected').count() > 0, 'the drag selected something');
  await pan.click();
  check(await pan.getAttribute('aria-pressed') === 'false', 'Pan did not turn off');
});

await journey('Find a tool: drill words find the tool and where it is, and Enter opens it', async (ctx) => {
  const at = { p1: { x: 0, y: 30 } };
  const show = { ...draft, id: 'journey-tools', props: [], performers: [{ id: 'p1', section: 's1', number: 1 }], sets: [{ ...draft.sets[0], props: {}, pos: at }, { ...draft.sets[1], props: {}, pos: at }] };
  const page = await editorWith(ctx, show);
  await page.getByRole('button', { name: /^Find/ }).click();
  await page.getByRole('button', { name: 'Find a tool', exact: true }).click();
  const box = page.getByRole('searchbox', { name: 'Search by what you want to do' });
  await box.fill('gate turn');
  const results = page.getByRole('list', { name: 'Search results' });
  await results.getByText('Rotate around a performer').waitFor();
  await results.getByText('More tools, then Rotate, Around').waitFor();
  await box.fill('print charts');
  await box.press('Enter');
  await page.getByRole('dialog', { name: 'Print', exact: true }).waitFor();
});

await journey('Tempo from here: a tempo starts at its set, and a show saved the old way plays as it did', async (ctx) => {
  const sets = [0, 8, 8, 8].map((counts, i) => ({ id: `set${i + 1}`, name: String(i + 1), counts, pos: {}, props: { pr1: { x: 0, y: 30, angle: 0 } } }));
  sets[2].tempo = 132; // saved when a tempo was for the move into its set: 2 to 3 at 132
  const page = await editorWith(ctx, { ...draft, id: 'journey-tempo', sets });
  const move = (from, to) => page.getByTitle(new RegExp(`^Set ${from} to set ${to}\\b`)).innerText();
  check(/132 bpm/.test(await move(2, 3)) && !/bpm/.test(await move(3, 4)), 'the old tempo left the move from 2 to 3');
  await page.getByRole('button', { name: 'Go to set 2', exact: true }).click();
  check(await page.getByRole('spinbutton', { name: 'Tempo from set 2' }).inputValue() === '132', "the old tempo isn't on set 2");
  await page.getByText('Starts with 2 → 3').waitFor();
  await page.getByRole('button', { name: 'Go to set 3', exact: true }).click();
  const box = page.getByRole('spinbutton', { name: 'Tempo from set 3' });
  check(await box.getAttribute('placeholder') === '132', "set 3 doesn't carry on at 132");
  await box.fill('96'); await box.press('Tab'); await page.waitForTimeout(300);
  check(/96 bpm/.test(await move(3, 4)), 'a tempo typed on set 3 is not on the move from 3 to 4');
  check(/132 bpm/.test(await move(2, 3)), 'typing on set 3 changed the move into it');
  await page.waitForTimeout(1200); await page.reload(); await page.waitForSelector('canvas'); await page.waitForTimeout(1000);
  check(/132 bpm/.test(await move(2, 3)) && /96 bpm/.test(await move(3, 4)), 'the tempos moved again after a reload');
});

await journey('Lands on count: type where a set lands, moving the later sets or keeping them', async (ctx) => {
  const at = { p1: { x: 0, y: 30 } };
  const show = { ...draft, id: 'journey-lands', props: [], performers: [{ id: 'p1', section: 's1', number: 1 }],
    sets: [{ ...draft.sets[0], props: {}, pos: at }, { ...draft.sets[1], props: {}, pos: at }, { id: 'set3', name: '3', counts: 8, pos: at }] }; // lands on 0, 8, 16
  const page = await editorWith(ctx, show);
  const counts = () => page.evaluate(() => JSON.parse(localStorage.getItem('freeform:autosave')).sets.map((s) => s.counts));
  const until = async (want, what) => { for (let k = 0; k < 40; k++) { if (JSON.stringify(await counts()) === JSON.stringify(want)) return; await page.waitForTimeout(150); } throw new Error(`${what}: ${JSON.stringify(await counts())}`); };
  await page.getByRole('button', { name: 'Go to set 2', exact: true }).click();
  const lands = page.getByRole('spinbutton', { name: 'Lands on count' });
  await lands.fill('12'); await lands.press('Enter');
  await until([0, 12, 8], 'set 2 did not land on 12 with set 3 moving along');
  await page.getByRole('checkbox', { name: 'Later sets move too' }).uncheck();
  await lands.fill('10'); await lands.press('Enter');
  await until([0, 10, 10], 'set 3 did not stay on count 20');
});

await journey('Checkpoints: name one, change the show, then compare and restore it', async (ctx) => {
  const at = { p1: { x: 0, y: 30 } };
  const show = { ...draft, id: 'journey-checkpoint', props: [], performers: [{ id: 'p1', section: 's1', number: 1 }], sets: [{ ...draft.sets[0], props: {}, pos: at }, { ...draft.sets[1], props: {}, pos: at }] };
  const page = await editorWith(ctx, show);
  const counts = () => page.evaluate(() => JSON.parse(localStorage.getItem('freeform:autosave')).sets[1].counts);
  const versions = async () => {
    await page.getByRole('button', { name: /^Show: / }).click();
    await page.getByRole('button', { name: 'My shows…' }).click();
    await page.getByRole('button', { name: /^Versions of / }).click();
  };
  await versions();
  await page.getByRole('button', { name: 'Save a checkpoint…' }).click();
  await page.getByRole('textbox', { name: 'Checkpoint name' }).fill('Before the rewrite');
  await page.getByRole('button', { name: 'Save checkpoint' }).click();
  await page.getByText('Before the rewrite').waitFor();
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  await page.getByRole('button', { name: 'Go to set 2', exact: true }).click();
  const box = page.getByRole('spinbutton', { name: 'Counts' });
  await box.fill('12'); await box.press('Enter');
  for (let k = 0; k < 40 && (await counts()) !== 12; k++) await page.waitForTimeout(150);
  await versions();
  await page.getByRole('button', { name: 'Preview checkpoint Before the rewrite' }).click();
  await page.getByText('Counts changed in set 2.').waitFor();
  await page.getByRole('button', { name: 'Restore this version' }).click();
  for (let k = 0; k < 40 && (await counts()) !== 8; k++) await page.waitForTimeout(150);
  check(await counts() === 8, 'restoring the checkpoint did not bring back 8 counts');
});

await journey('Printed measures: through a repeat, the Set tab says which printed bars and which time', async (ctx) => {
  const at = { p1: { x: 0, y: 30 } };
  const show = { ...draft, id: 'journey-printed', props: [], printedBars: [1, 2, 3, 4, 1, 2, 3, 4], performers: [{ id: 'p1', section: 's1', number: 1 }],
    sets: [{ ...draft.sets[0], props: {}, pos: at }, { ...draft.sets[1], props: {}, measures: '5–8', pos: at }] };
  const page = await editorWith(ctx, show);
  await page.getByRole('button', { name: 'Go to set 2', exact: true }).click();
  await page.getByText('In the printed music: m. 1–4, second time').waitFor();
});

await journey('Support FreeFORM sits beside the sun/moon button, opens Ko-fi in a new tab, and keeps its name when it shrinks to the mug', async (ctx) => {
  const page = await editorWith(ctx, { ...draft, id: 'journey-support' });
  await page.evaluate(() => { window.open = (url, target) => { window.__opened = [url, target]; return null; }; }); // no real trip to Ko-fi
  const support = page.locator('.topbar').getByRole('button', { name: 'Support FreeFORM', exact: true });
  check(await support.isVisible(), 'no Support FreeFORM button in the top bar');
  const next = await support.evaluate((b) => b.parentElement.nextElementSibling?.querySelector('button')?.getAttribute('aria-label') ?? '');
  check(/light mode|dark mode/i.test(next), `the sun/moon button isn't next to Support (found "${next}")`);
  await support.click();
  const opened = await page.evaluate(() => window.__opened);
  check(opened?.[0] === 'https://ko-fi.com/tillerdawg' && opened?.[1] === '_blank', `Support opened ${JSON.stringify(opened)}`);
  await page.setViewportSize({ width: 860, height: 700 }); await page.waitForTimeout(300);
  check(await support.isVisible(), 'Support left the top bar in a narrow window');
  check((await support.innerText()).trim() === '', 'Support still shows words in a narrow window, not just the mug');
  const [l, r] = await support.evaluate((el) => { const a = el.getBoundingClientRect(), i = el.querySelector('svg').getBoundingClientRect(); return [i.left - a.left, a.right - i.right]; });
  check(Math.abs(l - r) <= 1, `the mug is off center in its button (${l.toFixed(1)} px left, ${r.toFixed(1)} px right)`);
});

await journey('Button spacing: 4 px between buttons that go together, 12 px between groups, and Play is green like Support', async (ctx) => {
  const page = await editorWith(ctx, { ...draft, id: 'journey-spacing' }); // the default 1440-wide window, where every button fits
  const gap = (a, b) => page.evaluate(([a, b]) => {
    const el = (n) => [...document.querySelectorAll('button')].find((x) => x.offsetParent && (x.getAttribute('aria-label') ?? x.textContent.trim()) === n);
    return Math.round(el(b).getBoundingClientRect().left - el(a).getBoundingClientRect().right);
  }, [a, b]);
  for (const [a, b, want] of [['Share…', 'Export', 4], ['Export', 'Find set or performer…', 12], ['Help', 'View', 4], ['View', 'Support FreeFORM', 12],
    ['Undo', 'Redo', 4], ['Redo', 'Timeline', 12], ['Timeline', 'Sidebar', 4], ['Back to start', 'Previous count', 4], ['Previous count', 'Play', 4], ['Play', 'Next count', 4]]) {
    const g = await gap(a, b);
    check(g === want, `${a} to ${b}: ${g} px apart, not ${want}`);
  }
  const bg = (name) => page.getByRole('button', { name, exact: true }).first().evaluate((b) => getComputedStyle(b).backgroundColor);
  check(await bg('Play') === await bg('Support FreeFORM'), "Play isn't the same green as Support FreeFORM");
});

await journey('The top bar never hides a button off its edge: what does not fit is in More, by name', async (ctx) => {
  const page = await editorWith(ctx, { ...draft, id: 'journey-more', title: 'A show with a fairly long title' });
  const offEdge = () => page.evaluate(() => {
    const bar = document.querySelector('.topbar'), right = bar.getBoundingClientRect().right;
    return [...bar.querySelectorAll('button')].filter((b) => b.offsetParent && b.getBoundingClientRect().right > right + 1).map((b) => b.getAttribute('aria-label') || b.textContent);
  });
  const more = page.locator('.topbar').getByRole('button', { name: 'More', exact: true });
  check(!(await more.count()), 'More shows in a wide window, where everything fits');
  for (const width of [1400, 1300, 1024, 768, 640, 320]) {
    await page.setViewportSize({ width, height: 700 }); await page.waitForTimeout(300);
    const off = await offEdge();
    check(!off.length, `at ${width} px these are off the edge: ${off.join(', ')}`);
    if (await more.count()) check(!/set or performer/.test(await page.locator('.topbar').innerText()), `at ${width} px a button went into More while Find still had its long label`);
    if (width >= 640) check(await page.locator('.topbar').getByRole('button', { name: 'Support FreeFORM', exact: true }).isVisible(), `Support left the bar at ${width} px`);
  }
  check(await more.isVisible(), 'no More button in a 320 px window');
  await more.click();
  const panel = page.getByRole('region', { name: 'More' });
  for (const name of ['Find set or performer…', 'How-to guide', 'Sidebar on the left', 'Support FreeFORM']) check(await panel.getByRole('button', { name }).first().isVisible(), `More has no ${name}`);
  const before = await page.evaluate(() => document.documentElement.dataset.theme ?? '');
  await panel.getByRole('button', { name: /^(Dark|Light) mode$/ }).click();
  check(await page.evaluate(() => document.documentElement.dataset.theme ?? '') !== before, 'the theme button in More did nothing');
  await page.setViewportSize({ width: 1440, height: 900 }); await page.waitForTimeout(300);
  check(!(await more.count()), 'More stayed after the window got wide again');
});

await browser.close();
await new Promise((ok) => server.httpServer.close(ok));
if (failed) { console.log(`${failed} journey(s) failed`); process.exit(1); }
