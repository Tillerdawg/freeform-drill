<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="brand/freeform-drill-logo-dark.svg">
    <img src="brand/freeform-drill-logo-light.svg" alt="FreeFORM Drill" width="420">
  </picture>
</h1>

<p align="center"><em>Drill, without the bill.</em></p>

**FreeFORM Drill is a free and open-source drill design and learning tool for all marching arts organizations.**

I'm a former band director. Over my career teaching in public and private K-12 schools, I wrote several marching band shows in Pyware, and over the years the software frustrated me more and more: the yearly license fee, the limits on how many performers a show could have, and the tools locked behind higher tiers. I built FreeFORM because I wanted a drill writing tool that was easy to use, gave users every tool from the start, worked for marching ensembles of any size, and eased my organization's financial burden. I made FreeFORM free and open-source because I believe other marching arts directors and drill writers may want a tool that solves these same pain points.

FreeFORM runs in your web browser, or as an app on your home screen. There's nothing to install. Your shows are saved in the browser on your device, and you can work offline once the browser has saved the app. On a phone, wait for **Ready offline** before leaving Wi-Fi. You can quickly add performers to a show, build sets, watch the moves between sets play out count by count, print drill charts and individual dot sheets, and send the show to your students' and staff members' devices.

FreeFORM is released under the [MIT license](LICENSE), so anyone is free to use it, share it, and change it as they need to, as long as the license notice stays with it.

Sharing a show is easy: students and staff scan a QR code (or open a link you text or email them) on their phones or tablets. Once the show is loaded, anyone can look up a performer's coordinates (their "dot") and watch any move from the director's point of view, facing the audience the way a performer would, or following their own dot. That helps students and staff learn the show quickly.

A note on where the ideas came from: FreeFORM is modeled on Pyware and the Ultimate Drill Book (UDB), but no proprietary code went into it (see [Clean room](#clean-room)).

**Use it here:** <https://freeformdrill.org/>

**New to FreeFORM? Start with the [How-to guide](https://freeformdrill.org/guide/)** (also in the app, under **Help**). It walks through everything below, step by step, with pictures.

![The FreeFORM editor](docs/img/editor.png)

> **Status:** early, and I'm working on it actively. Your working copy lives in this browser. Save a file before clearing browser data or switching devices. A phone link shares a version of the show. There are no accounts and no cloud sync yet.

## What it does

**Writing drill**
- A football field with high school, college/DCI, or NFL hashes and an 8-to-5 grid, seen from the press box (Side 1 on the left), or a basketball court (high school, middle school, college, NBA, WNBA, or international lines and size) or custom floor for indoor shows, picked when you start the show.
- Coordinates in standard drill language, like "2 steps outside the Side 2 45, 2 steps in front of Front Hash." Click a performer for their exact step size into the set, and the same move at half time.
- Sections with letters and colors (type a new count to add players or pick who goes), a roster of names (paste it from a spreadsheet), and labels that stay out of each other's way. FreeFORM's own letters are built around a dot at each performer's exact spot, on screen, on paper, and on phones. In the editor, numbers show for the performers you select or point at, or for everyone at 300% zoom and up; printed charts show every number.
- Shapes: line, arc, curve, Bézier, circle, polygon, star, spiral, block, and letters (spell a word). Edit Bézier handles independently with touch or Apple Pencil. A picture under the field to trace. **Who goes where** deals the spots by the shortest moves (the selected performers' straight paths don't cross each other, unless you pin someone), the closest dot, rank order, or even steps (the biggest step as small as it can be), drag a performer onto a spot to pin them there while you shape, and **Swap spots** trades two performers. **Adjust spacing** closes the hole a student leaves midseason: slide one end of a line or curve over a spot, or spread the form evenly, with a list of who moves to read at rehearsal.
- Rotate and stretch a group by dragging handles on the field or with typed numbers, around its center or one performer (a gate turn). Flip across the 50 or front to back, or flip either way in place, or copy one side to the other (step-offs, turns, and follow-the-leader come along).
- Paths: straight, follow the leader (with turns or a smooth curve, and counter-marches), or a custom path for one performer.
- Delayed step-offs (hold 4, move 12), half time, and turning moves, where a rotating group marches arcs instead of straight lines (the short way or the long way around).
- Props (platforms, backdrops, ramps) that sit in a different spot each set and move between sets: rectangles, ovals, or triangles made from any three side lengths, sized in steps or inches.
- Dim or hide sections while you write the others.
- Named groups that select their performers in one click, overlap, and can be dimmed or hidden like a section. New shows start with Woodwinds, Brass, Battery, and Color Guard.
- Moves carry forward through holds, or stay in one set with **This set only**.
- Lasso selection (Option-drag, or the **Lasso** button on a touch screen). Select everyone or a whole section, copy spots from one set and paste them into another, and see how far apart two performers are.
- Step-size warnings (yellow past a 6-to-5, red for very big steps, past a 4-to-5 unless you change it), each with its own sign and words as well as its color, with a red ring on everyone taking a very big step, and warnings for pairs detected less than a step apart during a move. Click a warning to jump to who it's about.
- **Review**: one list, in its own sidebar tab, of the problems it checks for across the show (very big steps, performers too close, paths that went straight after an edit, missing spots, performers off the field or floor, duplicate section letters, and unwritten counts). Warnings are grouped by move. Filter to one move, or focus on the performers in a warning and dim the rest of the paths. With nothing to fix, it still names the show's biggest step and takes you to it.
- Text, arrows, and freehand markup on each set, plus ensemble notes and per-performer notes.
- **Find…** jumps to a set by name or measure, selects and centers a performer by name or dot code, or finds a tool by what you want to do ("gate turn", "print charts").
- **Sets list** shows every set in one table (counts, measures, tempo, biggest step, warnings, and notes), editable in place and sortable by biggest step or warnings.
- Undo and Redo for drill edits, and every keyboard shortcut on one page (press **?**).
- A simple screen: the show's name is a menu for opening, saving, and **Show settings…**; a toolbar that grays out tools until you can use them; and a blank show that starts with **Enter section counts** (placed in rows to start from), **Import a roster**, or placing performers one at a time.
- Your own section letters from the start, in **New show…** and **Enter section counts**, remembered for the next show. Each section has its own letter: FreeFORM won't let two share one.
- Sidebar on the left or right, and the timeline on the top or bottom (**View**, in the top bar). On an upright iPad the inspector docks below the field, clear of the shape handles. **More tools** opens the rest of the drill toolbar on an iPad or in a narrow window.
- Dark mode or light mode (the sun/moon button, in the editor, on the front page, and in the guide), following your computer's own setting until you choose.

**Timing and music**
- A timeline you can scrub count by count, play at 20 to 300 bpm (with a click if you like, on the computer or the phone), or loop over a range of sets. A tempo typed on a set starts there, like a tempo marking at a rehearsal letter, and holds until the next change. Synced music sets the pace when it's playing.
- Lay out a show by counts first (one movement per tune), then add sets at any count.
- Name sets yourself (write the closer first as set 12 and fill in before it), or renumber every set 1, 2, 3 in one click. Color-code sets to group them your own way.
- Sync to a recording: preview how each set fits the score and choose any holds to add. MuseScore, MusicXML, and MIDI follow repeats and endings, and dot sheets and charts say the printed bars beside the heard ones ("printed m. 5–8, second time"). A band or studio recording lines up with its score from a tap on beat 1 of each bar (the score fills in the rest). You can also tap the counts along with any mp3 or make a rehearsal track from the score, with dedicated marching percussion sounds.

**Getting it to the band**
- Dot sheets (four cards per page, one per page with a notes column, or one per page with a small field picture for each set, like a dot book) and drill charts (one per set, with or without the paths into it), printed or saved as PDF, for the whole show, a range of sets, or filtered by changes to dots, counts, measures, routes, notes, and the roster since a publish or earlier version. The print dialog gives a page count and previews each page.
- Video export in supported browsers (MP4, the whole field, optional synced music, and the set and count on screen) for the group chat, staff, or boosters.
- A Share dialog with two choices: **Send this version** (a snapshot link without roster names or audio, with a QR code if it fits) or **Keep phones up to date**. Each says what's included (names, notes, music) before you get a link. When a link fits in a QR code, the code can be copied or saved as a picture (PNG or SVG, labeled with the show's title) for a slide, a handout, or an email. Short links get the FreeFORM Drill logo in the middle of the code.
- **Publish to phones**: one click, no account. The show is encrypted in your browser, and the key is only in the link, so the copy online can't be read without it. Anyone with the published link can read the roster and notes and play any included music, or leave names out and phones show drill numbers only. After **Publish update**, phones check for the new version online. An active link can recover the published drill. To keep updating the same link from another computer, bring a **Full backup…** from the publishing browser or the recovery code. Keep both private. (Or host the file anywhere.) Each publish gets a revision number that shows on phones and printed sheets.
- A white field with black lines, letters, and labels for writers who prefer it (View → White field), or the usual green turf.
- Large buttons on a computer (View → Large buttons): every button and box at least 44 × 44, as on an iPad.
- Spanish is available on the front page, in the performer view, and in the student and privacy guides. The editor and director's guide are in English.
- A performer view for phones: pick who you are. Upright, **My dots** shows one set at a time, like a line of a dot sheet, with counts, the step ("Step: 8-to-5, moving back and to your left", with ⚠ only when it's too big), and notes, and **Previous set** and **Next set** pinned at the bottom; **All sets** is the whole list. **Field** is always laid out sideways (drawn turned on an upright phone, so it works with rotation lock on), with **Director view** or **My view**, following your dot if you like, and playback. A phone keeps several shows (the Opener, Ballad, and Closer as separate files) and switches between them from a menu. Students can loop a range of sets to practice, with a 4-count count-in if they like. A move that isn't a straight line says so, with a **Watch** button that plays just that move. Once one line says **Ready offline**, it works with no signal; the same line says which revision it has, and whether that's the latest (with **Check for updates**). After an update, it says what changed for that performer (their spot, counts, measures, tempo, route, or notes, set by set, or nothing at all), and **Jump to** goes straight to a set by name and measures. It says so plainly if the phone can't save it.
- A two-minute guide for students, in English and Spanish, at freeformdrill.org/students/ (written in [docs/STUDENTS.md](docs/STUDENTS.md)).
- A page for school technology departments at freeformdrill.org/it/: the web addresses to allow, offline use, and where data goes (written in [docs/IT.md](docs/IT.md)).

**Files**
- Autosave in your browser, plus **Save** (to any folder you choose, where the browser allows it) and import of `.freeform` files. FreeFORM says so if the browser can't autosave. A box at the bottom of the sidebar says whether the show is saved in the browser, in a file, and on phones (a line each: "Browser ✓", "File: 2:14 PM", "Phones: rev 6"), with Save and Publish a click away.
- Several shows in one browser (Opener, Ballad, Closer) under **My shows…** (click the show's name): open, rename, duplicate, or delete them, each with its own recording and tracing picture. **Backup due** marks shows with a week of changes that haven't been saved to a file.
- Earlier versions of each show, kept as you work, and named checkpoints that stay until you delete them. Preview the field set by set before restoring, with what's different from now.
- A warning when the same show is changed in two tabs, instead of one quietly saving over the other.
- **Full backup…**: can include the recording (up to 25 MB), tracing picture (up to 10 MB), and this browser's publishing details. Check any warnings about missing files. Keep it private. Saving one, or opening any show file, says in plain words what that file brings back and what it leaves out.
- A sample show to look around in before you write your own, and a practice show: the same drill with three problems to find and fix in Review, each explained in its notes.
- A getting-started checklist, a click away on a blank field's **Add performers** note (or in Help): performers, the next set, a move, play it, and Review, ticking itself off as you go. Then **Help → Send it to your band**: Review, Share, a ready-to-paste message with the link and the student guide, and checking revisions at rehearsal.
- **Help → Get a show back**: what happened (a mistake, an earlier version, a missing show, a new computer, or something else, where a phone link brings it back) and the button that fixes it.
- Shape handles you can move with the keyboard: Tab steps through them, arrows move them.
- Import Pyware 3D shows: `.3dj` files and Pyware 10's `.3dz` packages, which bring the recording timed to the counts. Tested with files from Pyware 8 and older (2008 to 2010) and from Pyware 10. Pyware 11 encrypts its dot positions, so its shows don't open. FreeFORM never opens locked or encrypted drill: it says so plainly, so you can ask the drill writer for an unlocked copy.
- Import OpenMarch (`.dots`) shows: pages, counts, measures, sections, drill numbers and names, curved paths, and the recording. After either import, a summary says what came in, what to check (what FreeFORM worked out or left behind, and what Review finds), with the first problem a click away.
- **Help → Send feedback**: a short form that goes straight to the developer, with no account needed. **Support FreeFORM** (a tip jar on Ko-fi) is the green coffee-mug button beside the sun/moon button, and in Help too. Help also has **About FreeFORM Drill** (the front page), **See the code on GitHub**, and **Open-source credits** (every library FreeFORM ships, with its license).

It runs on a current Chrome, Edge, Firefox, or Safari, and on iPadOS/iOS 16.4 or later. Write drill on a computer or an iPad (hide the timeline and sidebar for more field). Phones get only the performer view.

## Roadmap

The roadmap is in [PLAN.md](PLAN.md): what's done, what's next, and ideas for later. Completed entries include the history of earlier versions.

## Running it yourself

You need [Node.js](https://nodejs.org/) 22.12 or later on the 22 line, or 24 or later (`package.json` says so under `engines`). Earlier 22 releases are too old for the build tools.

```sh
npm ci             # install exactly what package-lock.json lists
npm run dev        # the site, at the address it prints (the editor is at /app/)
npm test           # unit tests
npm run typecheck  # TypeScript checks
npm run build      # production build in dist/
npm run preview    # serve that build, guide and student pages included, with offline use turned on
npm run journeys   # after a build: the browser checks of saving, switching shows, and offline phones (needs Playwright)
```

`npm run dev` doesn't make the guide or student pages, and it turns offline use off, so check those with `npm run build` and `npm run preview`.

Every push to `main` runs the checks and tests and then publishes to GitHub Pages ([`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)). If a test fails, the site doesn't update.

### Screenshots

The pictures in the How-to guide and this README are made by a script, from a sample show in [`src/engine/sample.ts`](src/engine/sample.ts) (and, for the warnings, its practice show). After a change to anything they show, retake them:

```sh
npm i --no-save playwright && npx playwright install chromium   # once
node scripts/screenshots.mjs              # all of them
node scripts/screenshots.mjs ftl print    # or just these
```

### Code map

| Path | What's there |
|---|---|
| `src/engine/` | The drill logic, with no UI: coordinates and readouts, the show model and the checks every show file goes through (`showFile.ts`), shapes, markup, undo, which versions to keep, music timing and tempo changes (`tempo.ts`), share links and locked files, QR codes, the Pyware and OpenMarch readers (with a small SQLite reader), and the whole-show Review. Unit-tested. |
| `src/field/` | Drawing the field, performers, shapes, and markup, plus dot-label placement and the rotate/stretch frame |
| `src/ui/` | The toolbar, the sidebar (an inspector with Set, Select, Show, and Review tabs, and the line saying what's selected, `selectionLine.ts`), the interface icons (`icons.tsx`: Material Symbols Rounded, with its license beside it), the New show box and the field menu it shares (`FieldPicker.tsx`), Show settings (`ShowSettings.tsx`), Enter section counts (`SectionCounts.tsx`), the section list New show types (`SectionListEditor.tsx`), timeline, Review list, music menu (with the rehearsal track's worker, `rehearsalWorker.ts`), show list, color palette, the keyboard handling every dialog shares (`useDialog`), where the sidebar and timeline sit (`layout.ts`), and browser storage (`audioStore.ts`, `showStore.ts`: recordings, pictures, the show library, and versions in IndexedDB, plus the autosave in localStorage) |
| `src/print/` | Dot sheets and drill charts |
| `src/perform/` | The performer view, the Share dialog (with saving its QR code as a picture), and the QR scanner |
| `index.html`, `app/index.html` | The front page (freeformdrill.org) and the app (freeformdrill.org/app/), which old links (`/#show=…`) are forwarded to |
| `es/` | The front page in Spanish (freeformdrill.org/es/) |
| `src/i18n/` | The Spanish for the phone's performer view: `tr('English text')` looks it up in `es.ts`, and a test fails if one is missing |
| `src/guide/` | Turns `docs/HOW-TO.md` into the guide page on the site (`/guide/`) when the site is built |
| `services/api/` | FreeFORM's small web service on Cloudflare (api.freeformdrill.org): the feedback form (emailed to Jason through Resend, with a short note back to the sender) and published shows (encrypted files only, each included recording stored beside its show, in Workers KV, cleaned up after six months unused). Deploy steps in its README |
| `public/` | App icons, logos, the link-preview image, the manifest, the offline service worker (it keeps what the build lists in `precache.json`), and the rehearsal track's instrument sounds (`sounds/`, fetched only when someone makes a track) |
| `docs/` | The How-to guide and its screenshots (the only copy: the site's guide page is made from it), the privacy details in English and Spanish (`PRIVACY.md`, `PRIVACY.es.md`, the site's privacy/ pages; the front page has a short summary), and the student guide in English and Spanish (`STUDENTS.md`, `STUDENTS.es.md`, the site's /students/ pages), the page for school technology departments (`IT.md`, the site's it/ page), and older months of the decisions log (`docs/decisions/`) |
| `scripts/` | Screenshot generation and browser journeys against the production build |
| `brand/` | Logo files, colors, and rules ([brand/README.md](brand/README.md)) |

Positions are stored in 8-to-5 steps (one step is 22.5 inches), measured from where the 50 meets the front sideline. +x points toward Side 2 and +y toward the back sideline. Every readout is worked out from that.

## How decisions get made

Every design decision is logged in [DECISIONS.md](DECISIONS.md): when, who made it, what else was considered, and why (older months are in [docs/decisions/](docs/decisions/)). If you wonder why something works the way it does, look there first. [IDEA.md](IDEA.md) is the original brief.

### Clean room

FreeFORM is written from scratch. I studied Pyware and UDB only through how they behave and what their documentation says, never by decompiling them, and this repo contains none of their code or show files. The libraries FreeFORM uses come from npm (`package.json`), and the build lists each one with its license in `licenses.txt` (**Help → Open-source credits**). The rehearsal sounds and their licenses live in `public/sounds/`. They come from GeneralUser GS by S. Christian Collins and the marching percussion presets from MS Basic. [GeneralUser GS](https://www.schristiancollins.com/generaluser.php) · [MS Basic](https://github.com/mrbumpy409/MS_Basic)

## Supporting FreeFORM Drill

FreeFORM is free and always will be. If it saves your program money, you can [buy me a coffee on Ko-fi](https://ko-fi.com/tillerdawg) to help with hosting. It's never required.

## Contributing

Issues and pull requests are welcome (see [CONTRIBUTING.md](CONTRIBUTING.md)), especially from drill writers and band directors who can say how things *should* work. If you change or add a feature, please update this README, the [How-to guide](docs/HOW-TO.md) (and its screenshots, if they show it) and [DECISIONS.md](DECISIONS.md) in the same change. [CLAUDE.md](CLAUDE.md) has the house rules.

## License

[MIT](LICENSE) © Jason Tiller and FreeFORM Drill contributors.
