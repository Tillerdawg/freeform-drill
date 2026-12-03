// The how-to guide as a page on the site (freeformdrill.org/guide/), made from docs/HOW-TO.md at build time (vite.config.ts).
// HOW-TO.md stays the only copy, so the page and the guide on GitHub can't drift apart.
import { Marked, type Tokens } from 'marked';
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

// The sun/moon button, as in the editor (ThemeButton, the same icons as src/ui/icons.tsx) and on the front page: it keeps
// the choice in the setting the editor uses. The sun shows in dark mode, the moon in light mode.
const SUN = 'M8 5.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0-5M8 1v1.5M8 13.5V15M1 8h1.5M13.5 8H15M3.05 3.05l1.06 1.06M11.89 11.89l1.06 1.06M3.05 12.95l1.06-1.06M11.89 4.11l1.06-1.06';
const MOON = 'M13.5 9.5A5.5 5.5 0 1 1 6.5 2.5a4.5 4.5 0 0 0 7 7z';
const THEME_WORDS = { en: ['Switch to light mode', 'Switch to dark mode'], es: ['Cambiar a modo claro', 'Cambiar a modo oscuro'] };
const icon = (cls: string, d: string) => `<svg class="${cls}" width="18" height="18" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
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
  img { max-width: 100%; height: auto; border: 1px solid var(--line); border-radius: 6px; }
  table { border-collapse: collapse; width: 100%; font-size: 15px; }
  th, td { border: 1px solid var(--line); padding: 6px 8px; text-align: left; vertical-align: top; }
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
