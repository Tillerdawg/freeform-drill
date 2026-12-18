import { describe, expect, it } from 'vitest';
import md from '../../docs/HOW-TO.md?raw';
import students from '../../docs/STUDENTS.md?raw';
import estudiantes from '../../docs/STUDENTS.es.md?raw';
import it_ from '../../docs/IT.md?raw';
import { guidePage, itPage, slug, studentPage } from './page';

describe('the guide page', () => {
  const html = guidePage(md);
  it('has an anchor for every "#…" link in the guide', () => {
    const ids = new Set([...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
    const links = [...md.matchAll(/\]\(#([^)]+)\)/g)].map((m) => m[1]);
    expect(links.length).toBeGreaterThan(10);
    expect(links.filter((l) => !ids.has(l))).toEqual([]);
  });
  it('links to published pages instead of local Markdown files', () => {
    for (const page of [html, studentPage(students, 'en'), studentPage(estudiantes, 'es'), itPage(it_)]) {
      expect(page).not.toMatch(/href="(?!https?:)[^"]+\.md(?:[#?][^"]*)?"/);
    }
  });
  it('keeps the pictures beside it and links back to the app', () => {
    expect(html).toContain('src="img/editor.png"');
    expect(html).toContain('href="../"');
  });
  it('shows the FreeFORM Drill logo in both themes, from the site root', () => {
    expect(html).toContain('src="../logo-small.svg" alt="FreeFORM Drill"');
    expect(html).toContain('src="../logo-small-light.svg" alt="FreeFORM Drill"');
    expect(studentPage(estudiantes, 'es')).toContain('<a class="logo" href="../../es/"><img class="dark-only" src="../../logo-small.svg"');
  });
  it('puts every narrow table in a box that scrolls by itself, reachable by keyboard, so a phone page never scrolls sideways', () => {
    const narrow = html.match(/<table>/g)!.length;
    expect(narrow).toBeGreaterThan(1);
    expect(html.match(/<div class="table" tabindex="0"><table>/g)).toHaveLength(narrow);
    expect(html).toContain('.table { overflow-x: auto; }');
  });
  it('labels each cell of a table with five or more columns, so a phone can show every row as a card', () => {
    const page = guidePage('| What | B | C | D | **E** |\n|---|---|---|---|---|\n| one | 2 | 3 | 4 | 5 |\n');
    expect(page).toContain('<table class="cards">');
    expect(page).toContain('<tr><td>one</td><td><span class="label">B: </span>2</td>');
    expect(page).toContain('<span class="label"><strong>E</strong>: </span>5</td></tr>');
    expect(html.match(/<table class="cards">/g)).toHaveLength(2); // "Send the show to your performers", and what each Pyware and OpenMarch version brings in
  });
  it('makes anchors the way GitHub does', () => {
    expect(slug('Shapes: lines, arcs, and letters')).toBe('shapes-lines-arcs-and-letters');
    expect(slug('Saving, backing up, and opening files')).toBe('saving-backing-up-and-opening-files');
  });
});

describe('the student quickstart pages', () => {
  it('use the guide\'s pictures, link to the guide, and switch languages', () => {
    const en = studentPage(students, 'en'), es = studentPage(estudiantes, 'es');
    expect(en).toContain('<html lang="en">');
    expect(en).toContain('src="../guide/img/phone.png"');
    expect(en).toContain('href="../guide/"'); // the "director's guide" link, written for GitHub as HOW-TO.md
    expect(en).toContain('href="../es/students/"');
    expect(es).toContain('<html lang="es">');
    expect(es).toContain('src="../../guide/img/phone-es.png"');
    expect(es).toContain('href="../../students/"');
  });
  it('cover the same steps in both languages, with the same pictures, each in its own language', () => {
    const heads = (m: string) => [...m.matchAll(/^## /gm)].length, pics = (m: string) => [...m.matchAll(/\]\((img\/[^)]+)\)/g)].map((x) => x[1]);
    expect(heads(estudiantes)).toBe(heads(students));
    expect(pics(estudiantes)).toEqual(pics(students).map((p) => p.replace('.png', '-es.png')));
  });
});

describe('the page for school technology departments', () => {
  it('names every address FreeFORM connects to, with the logo linking home', () => {
    const html = itPage(it_);
    for (const host of ['freeformdrill.org', 'api.freeformdrill.org', 'challenges.cloudflare.com']) expect(html).toContain(`<code>${host}</code>`);
    expect(html).toContain('<a class="logo" href="../">');
    expect(html).toContain('<title>FreeFORM Drill for school technology departments');
  });
});
