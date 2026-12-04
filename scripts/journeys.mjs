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
  try { await f(ctx); console.log(`✓ ${name}`); } catch (e) { failed++; console.log(`✗ ${name}\n  ${e.message.split('\n')[0]}`); } finally { await ctx.close(); }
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
    await page.getByRole('button', { name: 'Sidebar' }).tap();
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
    await page.getByRole('button', { name: 'Shape', exact: true }).tap();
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
    await page.getByRole('button', { name: 'Shape', exact: true }).tap();
    await page.getByRole('radio', { name: 'Bézier', exact: true }).tap();
    check(await page.getByRole('button', { name: 'Independent handles', exact: true }).isVisible(), 'switching shapes did not update the dock');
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

await browser.close();
await new Promise((ok) => server.httpServer.close(ok));
if (failed) { console.log(`${failed} journey(s) failed`); process.exit(1); }
