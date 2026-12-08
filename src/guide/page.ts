// The how-to guide as a page on the site (freeformdrill.org/guide/), made from docs/HOW-TO.md at build time (vite.config.ts).
// HOW-TO.md stays the only copy, so the page and the guide on GitHub can't drift apart.
import { Marked, Renderer, type Tokens } from 'marked';
import { LIGHT, PALETTE, THEME_KEY } from '../ui/palette';

/** A heading's anchor the way GitHub makes it, so the guide's own "#…" links work in both places. */
export const slug = (text: string) => text.toLowerCase().replace(/[^\w\- ]+/g, '').replace(/ /g, '-');

const vars = (p: Record<string, string>) => Object.entries(p).map(([k, v]) => `--${k}: ${v};`).join(' ');

/** How a page differs from the director's guide: its title, language, where the site's root and the guide's pictures are
 * from the page, and its header links. The student quickstart (docs/STUDENTS.md) uses the same page. */
export interface PageOptions { title: string; lang: 'en' | 'es'; root: string; img: string; header: string; home?: string }
const GUIDE: PageOptions = { title: 'How to use FreeFORM Drill', lang: 'en', root: '../', img: 'img/', header: '<a class="start" href="../app/">Start writing a show</a><span class="start-phone">Write drill on a computer or an iPad</span>' }; // a real button, so readers who land on the guide can find the way in (Jason); a phone gets only the performer view, so it gets a note instead

/** The FreeFORM Drill logo, linking home, the way the front page shows it: the light-mode version when the theme is light. */
const logo = (root: string, home: string) =>
  `<a class="logo" href="${home}"><img class="dark-only" src="${root}logo-small.svg" alt="FreeFORM Drill"><img class="light-only" src="${root}logo-small-light.svg" alt="FreeFORM Drill"></a>`;

/** The student quickstart, at students/ (English) or es/students/ (Spanish), with the guide's pictures and a link to it. */
export const studentPage = (md: string, lang: 'en' | 'es') => {
  const root = lang === 'es' ? '../../' : '../';
  return guidePage(md, {
    title: lang === 'es' ? 'FreeFORM Drill para los integrantes' : 'FreeFORM Drill for performers', lang, root, img: `${root}guide/img/`,
    home: lang === 'es' ? `${root}es/` : root,
    header: `<a href="${lang === 'es' ? `${root}students/` : `${root}es/students/`}" lang="${lang === 'es' ? 'en' : 'es'}">${lang === 'es' ? 'English' : 'Español'}</a>`,
  });
};

/** The privacy details, at privacy/ (English) or es/privacy/ (Spanish): the front page keeps a short summary and links here. */
export const privacyPage = (md: string, lang: 'en' | 'es') => {
  const root = lang === 'es' ? '../../' : '../';
  return guidePage(md, {
    title: lang === 'es' ? 'FreeFORM Drill y tu privacidad' : 'FreeFORM Drill and your privacy', lang, root, img: `${root}guide/img/`,
    home: lang === 'es' ? `${root}es/` : root,
    header: `<a href="${lang === 'es' ? `${root}privacy/` : `${root}es/privacy/`}" lang="${lang === 'es' ? 'en' : 'es'}">${lang === 'es' ? 'English' : 'Español'}</a>`,
  });
};

/** The sheet for school technology departments, at it/ (English only): web addresses, offline use, and where data goes. */
export const itPage = (md: string) => guidePage(md, { title: 'FreeFORM Drill for school technology departments', lang: 'en', root: '../', img: '../guide/img/', home: '../', header: '<a href="../privacy/">Privacy</a>' });

// The sun/moon button, as in the editor (ThemeButton, the same icons as src/ui/icons.tsx) and on the front page: it keeps
// the choice in the setting the editor uses. The sun shows in dark mode, the moon in light mode.
const SUN = 'M565.43-394.61q35.35-34.83 35.35-85.15 0-50.33-35.11-85.67-35.11-35.35-85.43-35.35-50.33 0-85.39 35.11-35.07 35.11-35.07 85.43 0 50.33 34.83 85.39 34.83 35.07 85.15 35.07 50.33 0 85.67-34.83ZM338.5-338.5Q280-397 280-480t58.5-141.5Q397-680 480-680t141.5 58.5Q680-563 680-480t-58.5 141.5Q563-280 480-280t-141.5-58.5ZM70-440.39q-16.71 0-28.16-11.5t-11.45-28.29q0-16.78 11.45-28.1Q53.29-519.61 70-519.61h100q16.71 0 28.16 11.5t11.45 28.29q0 16.78-11.45 28.1-11.45 11.33-28.16 11.33H70Zm720 0q-16.71 0-28.16-11.5t-11.45-28.29q0-16.78 11.45-28.1 11.45-11.33 28.16-11.33h100q16.71 0 28.16 11.5t11.45 28.29q0 16.78-11.45 28.1-11.45 11.33-28.16 11.33H790ZM451.72-761.84q-11.33-11.45-11.33-28.16v-100q0-16.71 11.5-28.16t28.29-11.45q16.78 0 28.1 11.45 11.33 11.45 11.33 28.16v100q0 16.71-11.5 28.16t-28.29 11.45q-16.78 0-28.1-11.45Zm0 720Q440.39-53.29 440.39-70v-100q0-16.71 11.5-28.16t28.29-11.45q16.78 0 28.1 11.45 11.33 11.45 11.33 28.16v100q0 16.71-11.5 28.16t-28.29 11.45q-16.78 0-28.1-11.45Zm-218.5-628.81-57-56q-11.83-11.83-11.46-28.39.37-16.56 11.35-28.85 11.73-11.72 28-11.72 16.28 0 28.67 11.83l56.57 57q10.82 11.82 10.82 27.78t-10.82 27.28q-11.39 11.33-27.85 11.89-16.46.57-28.28-10.82Zm494 494.43-56.57-57q-10.82-11.82-10.82-27.87t11.32-27.69q11.33-11.83 27.57-11.83 16.24 0 28.06 11.83l57 55.43q11.83 11.83 11.46 28.39-.37 16.56-11.35 28.85-11.73 11.72-28 11.72-16.28 0-28.67-11.83Zm-56-494.43q-11.83-11.83-11.83-28.07 0-16.24 11.83-28.06l55.43-57q11.83-11.83 28.39-11.46 16.56.37 28.85 11.35 11.72 11.73 11.72 28 0 16.28-11.83 28.67l-57 56.57q-10.82 10.82-27.14 10.82t-28.42-10.82ZM176.11-176.11q-11.72-11.73-11.72-28 0-16.28 11.83-28.67l57-56.57q11.62-11.82 27.4-11.82 15.77 0 27.77 11.82 12.22 11.83 12.22 28.07 0 16.24-11.83 28.06l-55.43 57q-11.83 11.83-28.39 11.46-16.56-.37-28.85-11.35ZM480-480Z'; // Material Symbols light_mode, rounded, weight 600
const MOON = 'M480.57-113.78q-155.27 0-261.03-105.48Q113.78-324.73 113.78-480q0-128.22 70.18-221.93 70.17-93.72 196.34-129.2 25.09-7.26 42.76-4.39 17.68 2.87 28.79 13.87 10.54 10.56 12.87 27.26 2.32 16.69-3.98 40.65-3.35 21.31-6.37 41.11t-3.02 39.06q0 93.07 65.31 158.21 65.3 65.14 158.6 65.14 19.91 0 39.46-1.67 19.54-1.68 39.28-5.15 25.39-5.74 42.8-2.76 17.42 2.97 27.15 13.8 9.7 10.83 11.57 28.65 1.87 17.83-5.39 43.35-35.48 114.22-127.22 187.22-91.74 73-222.34 73Zm0-79.22q97.69 0 171.62-59.02 73.94-59.02 94.5-138.15-20.47 9.3-44.73 13.67-24.26 4.37-48.18 3.24-113.3-7.35-192.95-85.59-79.66-78.24-87.57-194.93 0-18.92 3.59-42.18 3.58-23.26 14.89-53.73-85.57 28.13-141.87 103.84-56.3 75.72-56.3 165.85 0 120 83.49 203.5 83.5 83.5 203.51 83.5Zm-9.66-278.35Z'; // dark_mode
const THEME_WORDS = { en: ['Switch to light mode', 'Switch to dark mode'], es: ['Cambiar a modo claro', 'Cambiar a modo oscuro'] };
const icon = (cls: string, d: string) => `<svg class="${cls}" width="18" height="18" viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true"><path d="${d}"/></svg>`;
const themeButton = (lang: 'en' | 'es') =>
  `<button type="button" class="theme" id="theme-btn" aria-label="${THEME_WORDS[lang][0]}" title="${THEME_WORDS[lang][0]}">${icon('dark-only', SUN)}${icon('light-only', MOON)}</button>`;
const themeScript = (lang: 'en' | 'es') => `<script>(function () {
  var b = document.getElementById('theme-btn'), root = document.documentElement, w = ${JSON.stringify(THEME_WORDS[lang])};
  var show = function () { var x = w[root.dataset.theme === 'light' ? 1 : 0]; b.setAttribute('aria-label', x); b.title = x; };
  show();
  b.addEventListener('click', function () {
    var t = root.dataset.theme === 'light' ? 'dark' : 'light';
    root.dataset.theme = t;
    try { localStorage.setItem(${JSON.stringify(THEME_KEY)}, t); } catch (e) { /* private mode: this visit only */ }
    show();
  });
})();</script>`;

export function guidePage(md: string, o: PageOptions = GUIDE): string {
  const marked = new Marked({
    renderer: {
      table(this: Renderer, token: Tokens.Table) {
        const cell = (c: Tokens.TableCell) => this.parser.parseInline(c.tokens);
        if (token.header.length >= 5) { // too wide for a phone: there each row is a card, every cell named by its column
          const names = token.header.map(cell);
          const rows = token.rows.map((r) => `<tr>${r.map((c, i) => `<td>${i ? `<span class="label">${names[i]}: </span>` : ''}${cell(c)}</td>`).join('')}</tr>\n`);
          return `<table class="cards">\n<thead><tr>${names.map((n) => `<th>${n}</th>`).join('')}</tr></thead>\n<tbody>\n${rows.join('')}</tbody>\n</table>\n`;
        }
        // any other table too wide for the screen scrolls by itself, not the whole page
        return `<div class="table" tabindex="0">${Renderer.prototype.table.call(this, token)}</div>\n`;
      },
      heading(this: { parser: { parseInline: (t: Tokens.Heading['tokens']) => string } }, { tokens, depth, text }: Tokens.Heading) {
        return `<h${depth} id="${slug(text)}">${this.parser.parseInline(tokens)}</h${depth}>\n`;
      },
    },
  });
  const body = marked.parse(md, { async: false })
    .replaceAll('src="img/', `src="${o.img}`)
    .replaceAll('href="HOW-TO.md"', `href="${o.root}guide/"`); // a link from the quickstart to the guide works on GitHub and on the site
  return `<!doctype html>
<html lang="${o.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${o.title}</title>
<link rel="icon" href="${o.root}favicon.svg" type="image/svg+xml">
<script>var t; try { t = localStorage.getItem(${JSON.stringify(THEME_KEY)}); } catch (e) {}
document.documentElement.dataset.theme = t === 'light' || t === 'dark' ? t : window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';</script>
<style>
  :root { ${vars(PALETTE)} }
  :root[data-theme=light] { ${vars(LIGHT)} }
  body { margin: 0; background: var(--bg); color: var(--text); font: 17px/1.55 system-ui, sans-serif; }
  header { position: sticky; top: 0; background: var(--bg-deep); border-bottom: 1px solid var(--line); padding: 8px 16px; display: flex; align-items: center; gap: 16px; }
  header .start { display: inline-flex; align-items: center; box-sizing: border-box; min-height: 44px; padding: 8px 18px; font-size: 16px; line-height: 1.2; border: 1px solid var(--gold-fill); border-radius: 8px; /* the same size as the front page's */ background: var(--gold-fill); color: var(--on-gold); font-weight: 600; text-decoration: none; white-space: nowrap; }
  header .start-phone { display: none; font-size: 14px; text-align: right; }
  @media (pointer: coarse) and (max-width: 499px), (pointer: coarse) and (max-height: 499px) { header .start { display: none; } header .start-phone { display: block; } } /* = isPhone() in src/perform/device.ts */
  header .start:focus-visible, header .theme:focus-visible { outline: 2px solid var(--gold); outline-offset: 2px; }
  header .theme { flex: none; display: inline-flex; align-items: center; justify-content: center; min-width: 44px; min-height: 44px; border-radius: 8px; border: 1px solid var(--line-strong); background: var(--surface-2); color: var(--text); cursor: pointer; padding: 0; }
  header .logo { margin-right: auto; } /* everything after the logo sits at the right, as on the front page; the same 8 px padding keeps the buttons in the same place */
  header .logo img { height: 28px; width: auto; display: block; border: 0; border-radius: 0; }
  :root[data-theme=light] .dark-only, :root:not([data-theme=light]) .light-only { display: none !important; }
  main { max-width: 820px; margin: 0 auto; padding: 8px 16px 64px; }
  a { color: var(--blue); }
  /* The pictures are taken at 2x or 3x for sharpness: cap the height too, so tall ones don't fill several screens. */
  img { max-width: 100%; max-height: 70vh; width: auto; height: auto; border: 1px solid var(--line); border-radius: 6px; }
  table { border-collapse: collapse; width: 100%; font-size: 15px; }
  .table { overflow-x: auto; }
  .table:focus-visible { outline: 2px solid var(--gold); outline-offset: 2px; }
  th, td { border: 1px solid var(--line); padding: 6px 8px; text-align: left; vertical-align: top; }
  .label { display: none; font-weight: 600; }
  @media (max-width: 599px) {
    .cards, .cards tbody, .cards tr, .cards td { display: block; }
    .cards thead { display: none; }
    .cards tr { border: 1px solid var(--line-strong); border-radius: 8px; padding: 8px 12px; margin-bottom: 12px; }
    .cards td { border: 0; padding: 2px 0; }
    .cards td:first-child { font-weight: 700; }
    .label { display: inline; }
  }
  code { background: var(--surface-2); padding: 1px 4px; border-radius: 4px; }
  h2 { margin-top: 2em; border-bottom: 1px solid var(--line); padding-bottom: 4px; }
  [id] { scroll-margin-top: 64px; } /* clear of the sticky header after a contents link */
</style>
</head>
<body>
<header>${logo(o.root, o.home ?? o.root)}${o.header}${themeButton(o.lang)}</header>
<main>
${body}
</main>
${themeScript(o.lang)}
</body>
</html>
`;
}
