# Decisions

Each entry: timestamp, who decided, context, options considered, decision.

Recent decisions are here. Older ones are in [docs/decisions/](docs/decisions/), one file per month, moved as written: [October 2026](docs/decisions/2026-10.md) and [November 1–9, 2026](docs/decisions/2026-11.md). When this file passes about 100 KB, move whole days older than two weeks into that month's file.

## 2026-11-10 09:56 EST — The review's suggestions go on the plan
- **Who:** Jason, on Claude's review.
- **Context:** Jason asked Claude to go through the docs, the app, and the tests, and say what would make FreeFORM better for drill writers, directors, and students. The review found phone layout problems, small click targets, accessibility gaps, no front door on the site, and the GitHub token as the main barrier to other directors using hosted links.
- **Other options:** take only some of them; open GitHub issues instead of plan items.
- **Decision:** All of them go in PLAN.md under "From the 2026-11-10 review." The order within it (phone layout, front door, upload service, pilot) is Claude's suggestion (*Jason can veto*). Nothing is built yet.

## 2026-11-10 10:45 EST — A front page at /, the editor at /app/
- **Who:** Jason chose the layout (landing at /, editor at /app/); Claude chose the details (*Jason can veto*).
- **Context:** freeformdrill.org opened straight into the editor, and on a phone it said only "Open the show link your director sent you," with nothing about what FreeFORM is.
- **Other options:** a page at /about/ with the editor staying at /; no front page yet.
- **Decision:** `index.html` is the front page; the app is `app/index.html`. Links made before the move (`/#show=…`, `/#load=…`, `/#perform`) and a home-screen app opened at / are forwarded to /app/ before the page draws, so nothing a student has stops working. The manifest keeps its identity (`id: "./"`, the old start address) and starts at app/. Browser storage is per site, not per page, so shows, phones' saved shows, and settings carry over. Privacy and "Coming from Pyware or UDB" are sections of the front page rather than pages of their own (Claude: one page to keep up to date). Its QR code opens the sample show from a file the build writes (`sample.freeform`, the same ids every build), so the code stays short enough to scan off a screen; a share link with the whole show inside made a very dense code. The comparison says only what FreeFORM does and doesn't do, not Pyware's prices or tiers, which change and which Claude couldn't check.

## 2026-11-10 10:45 EST — The editor and the performer view are separate downloads
- **Who:** Claude (*Jason can veto*), from the review.
- **Context:** A phone downloaded the whole editor (216 KB zipped) to show one dot. The single bundle was on purpose: the offline cache kept only files the page linked.
- **Other options:** keep one bundle.
- **Decision:** `main.tsx` loads the editor or the performer view on demand, and the QR scanner loads only when someone scans (a phone now fetches about 107 KB zipped). The build writes `precache.json` (both pages, every built file, the icons and logos); the service worker caches all of it at install and tops it up after each online visit, so the view you haven't opened yet still works offline. Checked offline in Chromium for the editor, the performer view, and the front page.

## 2026-11-10 10:45 EST — Light or dark follows the device
- **Who:** Claude, from the review item Jason approved (*Jason can veto*).
- **Context:** Dark was the default for everyone; the plan had "follow the device's setting" as "later, if wanted."
- **Other options:** keep dark as the default.
- **Decision:** Until someone clicks the sun/moon button, FreeFORM (editor, phone, front page) follows the device's light or dark setting, and changes with it. A click is remembered as before and wins. Most Macs and Windows PCs are set to light, so many directors will now see light mode first. The screenshot script asks for dark, so the guide's pictures don't change.

## 2026-11-10 10:45 EST — The phone view's layout
- **Who:** Claude (*Jason can veto*), from the review.
- **Context:** On an upright phone the view buttons floated over the field and covered the neighbors' labels, and the field was about a fifth of the screen. On its side, the play controls ran off the edge.
- **Other options:** a row of view buttons under the field (costs field height); shorter button labels (Jason chose the current ones on 2026-11-08).
- **Decision:** **From the press box** and the sun/moon button sit beside the show's title, and **Follow my dot** beside the who button, so the header is no taller and nothing covers the field. The readout panel is a share of the screen's height (130 to 230 px) instead of 230 px, and still fixed, so the field never resizes as the text changes. On its side, the field gets the left side at full height and everything else scrolls in one column on the right. The staff view draws dots instead of letters while letters would overlap.

## 2026-11-10 10:45 EST — The step size in plain words on phones
- **Who:** Claude chose the words (*Jason can veto*); Jason approved the idea in the review.
- **Context:** "8.3-to-5" means nothing to many students.
- **Other options:** replace the number; words only for big steps.
- **Decision:** The number stays, with a line under it: smaller steps than normal (past 9-to-5), normal (7 to 9), bigger than normal (6 to 7), or very big (under 6), then the overall direction for a performer facing the front ("moving back and to your left"). A sideways drift under a third of the main direction isn't mentioned. For a follow-the-leader or curved move it's where they end up, not the route.

## 2026-11-10 10:45 EST — Red paths are solid, not only red
- **Who:** Claude (*Jason can veto*).
- **Context:** In a simulation of red-green color blindness, a red (over the limit) path looked like a plain dark one.
- **Other options:** a different warning color.
- **Decision:** Red paths are solid and 1.6 times as wide; the others stay dashed. The red rings and the underlined red "max" on the timeline already work without color.

## 2026-11-10 10:45 EST — Dot sheets with field pictures
- **Who:** Claude (*Jason can veto*), from the review.
- **Context:** A UDB-style dot book shows a little field for each set.
- **Other options:** pictures on the 4-per-page cards (no room); a separate dot-book print type.
- **Decision:** A third dot-sheet layout, **1 per page, with a small field picture for each set**: a 1.3-inch picture of the whole field on each set's row, everyone faint gray and the performer a big black dot, 12 sets a page (checked: 12 rows with two-line notes fit).

## 2026-11-10 10:45 EST — Send feedback goes to GitHub for now
- **Who:** Claude (*Jason can veto*).
- **Context:** The review asked for a way to send feedback without GitHub. Any other channel (an email address, a form service) is Jason's to choose and would put his address or an outside service on the page.
- **Other options:** a mailto link; a form service.
- **Decision:** **Send feedback** (Help menu and front page) opens GitHub's new issue forms (a problem, an idea) until Jason picks a channel for people without a GitHub account. The address is one constant (`FEEDBACK` in `src/App.tsx`) plus the front page's link.

## 2026-11-10 10:45 EST — A smoke test before every deploy
- **Who:** Claude (*Jason can veto*).
- **Context:** Unit tests can't catch a screen that crashes or a button that's gone.
- **Other options:** a separate end-to-end test suite.
- **Decision:** The deploy workflow installs Playwright and runs `scripts/screenshots.mjs`, which already clicks through every screen in the guide; if it fails, the site doesn't update. It adds a few minutes to each deploy. Version 0.1.0, issue forms, and CONTRIBUTING.md came with it.

## 2026-11-10 12:00 EST — Video export
- **Who:** Jason chose what's in it (the whole field from the press box, the music if there is any, the set and count with the show's title and the piece, a range of sets, MP4); Claude chose how it's made (*Jason can veto*).
- **Context:** Directors want to post the drill in a group chat or show it to boosters.
- **Other options:** record the screen while it plays (MediaRecorder: real time, and only WebM in some browsers); a server to make videos.
- **Decision:** **Video…** in the sidebar's Get-it-to-the-band row. Frames are drawn off screen at 1920 by 1080, 30 a second, and encoded in the browser with WebCodecs through **Mediabunny** (MPL-2.0, a new dependency, loaded only when someone makes a video: about 57 KB zipped), so a 7-minute show takes well under 7 minutes. Video is H.264 when the browser has it; sound is AAC when it can encode it, otherwise Opus (plays in browsers and most players, not some older Apple apps). With the recording, frames follow the tapped counts; without, the Tempo. The caption sits in a band above the field so it covers nothing; labels are left off, as during playback, so nothing jumps. The last set holds 1.5 seconds at the end. Version 1.62.1 of Mediabunny, the newest at least two weeks old.
## 2026-11-10 12:30 EST — Spanish, starting with the phone and the front page
- **Who:** Jason asked for Spanish in Claude's order (phone and front page, then the editor, then the guide); Claude chose how (*Jason can veto*).
- **Context:** Many bands have Spanish-speaking students and families. Every string was written straight into the components.
- **Other options:** an i18n library (i18next and the like: more than this needs); keys like `perform.followMyDot` (the code stops reading as English); translating the wordmark.
- **Decision:** `tr('English text', vars)` looks the text up in `src/i18n/es.ts`, so the code still reads in English and every Spanish line is in one file a Spanish-speaking director can check; a test fails if a translated string is missing or drops a {placeholder}. FreeFORM follows the device's language until someone taps **Español** / **English** (start screen, bottom of the who list, front page), which is remembered and reloads the page. Coordinates have their own Spanish wording in `coords.ts` ("3 pasos adentro de la 45 del Lado 2, 2 pasos delante del Hash delantero"); step sizes read "8 a 5"; counts are "tiempos", measures "compases" (c.), a dot a "punto", and "set", "hash", "follow the leader", and "staff" stay as bands say them. The front page has a Spanish twin at /es/, and a Spanish-language device is sent there unless someone picked English. **FreeFORM Drill and the tagline stay in English** (Jason agreed): it's a name, a translated name could collide with others, and "Drill, without the bill." doesn't rhyme in Spanish. The Spanish is Claude's first draft; the Spanish front page asks a Spanish-speaking director to check the terms.

## 2026-11-10 12:20 EST — Not on behalf of UGA
- **Who:** Jason.
- **Context:** Jason works at the University of Georgia, and his Ko-fi page says so.
- **Decision:** The front page (English and Spanish) says FreeFORM Drill is a personal project, not affiliated with or endorsed by the University of Georgia, and that Jason doesn't speak for the University there.

## 2026-11-10 12:45 EST — A Ko-fi tip jar
- **Who:** Jason chose Ko-fi (ko-fi.com/tillerdawg); Claude chose where the links go (*Jason can veto*).
- **Context:** Hosting (the coming upload service) may cost something someday, and FreeFORM must stay free.
- **Other options:** GitHub Sponsors (donors need a GitHub account), Open Collective (a host fee, a public ledger), Buy Me a Coffee (a 5% fee).
- **Decision:** **Support FreeFORM** on the front page (English and Spanish, with "free, and it always will be"), in the editor's **Help** menu, in the README, and as GitHub's Sponsor button (`.github/FUNDING.yml`). Not on the phone view: that's students, and it stays about the drill.

## 2026-11-10 12:55 EST — The repository is freeform-drill
- **Who:** Jason.
- **Context:** The repository was `Freeform_2`, left over from an earlier prototype (`Freeform`, last changed 2026-10-05, superseded).
- **Other options:** keep the name.
- **Decision:** Renamed **freeform-drill**, matching freeformdrill.org. Links in the app, the front pages, the guide, the README, and CONTRIBUTING.md use the new address (GitHub forwards the old one); the site's address doesn't change. The old `Freeform` repository is to be deleted (Claude's access can't delete repositories; Jason does it in GitHub's settings). Claude made a full backup first (a git bundle of all 69 commits), and Jason has it. `freeform-shows` stays until Jason checks whether Publish to phones uses it.

## 2026-11-10 13:05 EST — Old repositories deleted
- **Who:** Jason.
- **Context:** `Freeform` was the superseded prototype; `freeform-shows` held old test files for Publish to phones (no browser on the new address was connected to it).
- **Decision:** Both deleted. `Freeform` was backed up first as a git bundle (Jason has it). Phones that opened a hosted test show from `freeform-shows` keep their saved copy but get no more updates. Publishing will move to the FreeFORM upload service.

## 2026-11-10 13:40 EST — A feedback form, through FreeFORM's own service
- **Who:** Jason chose a form built into FreeFORM, emailed to his Gmail without showing the address; Claude chose how (*Jason can veto*).
- **Context:** **Send feedback** opened GitHub's issue forms, which need a GitHub account; Jason didn't want to publish his email address.
- **Other options:** a Google Form; a forwarding address (feedback@freeformdrill.org); GitHub only.
- **Decision:** A Cloudflare Worker at api.freeformdrill.org (`services/api`), the start of the service the upload feature will use. The editor's **Help → Send feedback** and the front page's form post a message, an optional name and email, and what it's about; the Worker checks it and sends it through Email Routing's free sending (a raw plain-text message, from feedback@freeformdrill.org; Email Sending, the newer product, needs Workers Paid), to a verified destination whose address is a Cloudflare secret (`FEEDBACK_TO`), so it's in neither the code nor the site. Replies go to the sender's address when they give one. Guardrails: CORS and an Origin check (only freeformdrill.org), a hidden honeypot field (bots are told it worked), size caps, 3 messages a minute per IP (Workers rate limiting), plain-text email only, and nothing stored. The front page's privacy section says so. A GitHub issue stays the way to attach a show file. Wrangler 4.153.0, the newest at least two weeks old.

## 2026-11-10 14:45 EST — Pyware import rebuilds a follow-the-leader saved as straight lines
- **Who:** Jason reported it (Mario 2008, set 6 to 7: the brass collapsed into each other and spread out again; "this should not happen"). The fix is Claude's (*Jason can veto*).
- **Context:** The file itself holds the collapse. Set 7's note says "Brasses follow-the-leader toward the 50 at an 8-to-5 step", but the route was never drawn in Pyware, so its 16 in-between pages move every dot straight to its next spot. Each file of four lands on one spot on count 8 (10 spots, 4 dots each). The import was showing what the file says.
- **Other options:** leave it and let Review's too-close list point it out (the writer rebuilds 40 dots by hand with **FTL ▾**); read "follow-the-leader" in the note and guess (notes are free text); rebuild every straight move that fits a file (would turn plain block moves into odd routes).
- **Decision:** On import, performers who share a spot (within 0.3 step) on an in-between page are checked for a follow-the-leader (`hiddenFtl` in `src/engine/pyware.ts`): an order and a leader's route where everyone marches the same distance along the trail and lands exactly on their own spot in the next set. The longest file wins, then the shortest march. It takes nothing under three performers or faster than a 4-to-5, and only a file where nobody comes within a step of anyone else in it on any count. What's found becomes a normal FTL group (`set.ftl`, with the leader's turns), so steps are even and it can be edited with **FTL ▾**. Anything else stays as Pyware had it. Mario set 7 comes in as two files of 20 (one each side of the 50), each an 8-to-5, with no one too close.
- **Known limit:** when a file fits with the turn at either end (Mario's does: the inside file can turn at its back end or its front end, and every dot lands on the same spot both ways), the file can't say which. Jason (2026-11-10 14:39): X2 and X3 led, from the front end of the inside files, 4 steps toward the 50 and then 12 toward the back. So a tie goes to the leader who starts nearest the front sideline (Claude's rule, *Jason can veto*); **FTL ▾** changes it when a show did it the other way.
- **Checked:** Halo, Mario, and Tetris 2008. Only Mario set 7 changed. Tetris's meshes (sets 2, 3, and 5, "Watch out on mesh!") are not files and stay as written.

## 2026-11-10 15:10 EST — Publish to phones through FreeFORM's own service
- **Who:** Jason asked for it, with two requirements: guardrails against abuse with automatic cleanup, and making sure directors know their file is encrypted and unreadable without their key. He chose Workers KV over R2 (no card on file). Claude chose the rest (*Jason can veto*).
- **Context:** Keeping phones up to date needed a GitHub account, a repository, and a token: the biggest barrier for other directors.
- **Other options:** R2 (needs a card, 10 GB free); GitHub only; accounts.
- **Decision:** **Publish to phones** in the Share dialog uploads the locked file (encrypted in the browser, as before) to `api.freeformdrill.org/shows`, and the link points there; **Publish update** replaces it at the same address. The service stores the file in Workers KV with the hash of an edit token that only the publishing browser has; phones download it from anywhere (CORS open; it's unreadable without the key). Guardrails: only freeformdrill.org may publish, only files shaped like a locked FreeFORM show, 24 MB at most (KV's limit is 25 MB), 6 publishes a minute per visitor, and a daily job that deletes shows nobody has opened or updated for a year (opens are noted at most once a day, since KV's free plan allows 1,000 writes a day). **Stop sharing** removes a show at once; a phone that opens a removed show's link is told it isn't online anymore (in Spanish too). The encryption is explained in a box at the top of the Keep phones up to date tab, in the guide, and in the front page's privacy section: the key is only in the link (after the #, never sent to a server), no one can read the file without it (FreeFORM included), so the link is the password, and a lost link can't be recovered. GitHub publishing and self-hosting moved under **Other ways to host it**. If the 1 GB fills up, moving to R2 is a small change in the service.

## 2026-11-10 15:40 EST — A new device keeps the same phone link
- **Who:** Jason asked what happens when a director gets a new device mid-season; Claude proposed three fixes and Jason approved them (details are Claude's; *Jason can veto*).
- **Context:** Only the browser that published a show holds its edit token, so a new device could only publish a new link, and every student would need it.
- **Other options:** let the link update the show (any student could overwrite the drill: no); accounts.
- **Decision:** (1) **Full backup** carries the show's publishing (the link with its key, and the service's id and edit token), and **Import…** restores it, so Publish update keeps the same link; a plain **Save** file doesn't, so a show file passed to a co-writer can't overwrite the band's copy. (2) A **publishing code** (`FREEFORM-PUBLISHING-1.` and the same information, checked on the way in) under **Use on another device** in the Share dialog, pasted on the new device in **Shows… → Open from a link…** or in Share; pasting one for a different show asks first, since publishing would replace that show on phones. (3) **Open from a link…** also takes the link students use and brings back the whole show (the link holds the key; names and music included), for a director with no file at all; without the code, publishing from there makes a new link, and FreeFORM says so. The code and full backups are labeled as passwords.

## 2026-11-10: "Recovery code", and a way in from a blank field (Jason can veto)
- **Context:** Jason moved a show to Safari with the code, but the steps were only on the screen that gave him the code. Weeks later, on a new device, a director wouldn't know where to paste it.
- **Decision:** (1) The copied code is a short message with the steps written above it, and **Email it to yourself** sends that message, so the steps travel with the code. (2) The blank field's start note gets a fourth button that opens the paste box directly. (3) Jason asked that the button read **Open from a link or recovery code…**; for one name everywhere, the code is now called a **recovery code** in the Share dialog, the copied message, and the guide (the code's own text, `FREEFORM-PUBLISHING-1.`, is unchanged, so codes already copied still work).

## 2026-11-10: Dismissing Review warnings, and "Step size limit" (Jason can veto)
- **Context:** Jason's show had 35 Review warnings, many of them intended (performers passing each other), with no way to clear them. He also asked why the step limit shows when nothing is over it, and to call it "Step size limit."
- **Decision:** Each warning gets **Dismiss**. Dismissed warnings are saved with the show (so they travel with Save, Full backup, and a co-writer's copy), drop out of the **Review (n)** count, and are named by kind, set, and performers: if the problem changes, it's a new warning and shows again. **Show them again** brings them all back; one at a time seemed like more than a first version needs. The timeline's red step warnings still show, since they're about the drill itself. The limit row now reads "Step size limit: warn above a 4-to-5", so it reads as a setting, and "1 steps apart" became "1 step apart".
- **Update (same day, Jason asked):** instead of a Dismiss button on each warning, each has a checkbox, with **Select all** at the top and one **Dismiss** button for the checked ones. Dismissed warnings get their own tab, **Dismissed**, where the same checkboxes and **Bring back** restore one, several, or all. Clicking a warning's text still goes to it.
- **Update (same day, Jason asked):** checkboxes everywhere in the editor and phone view (Review, Click, Loop, and the rest) are drawn in FreeFORM's colors and made bigger: a 20 px dark box that fills gold with a dark check (22 px on touch screens), instead of each browser's small default.

## 2026-11-11: Transform split into Mirror and Rotate & Scale
- **Who:** Jason Tiller (talked through with Claude)
- **Context:** When Jason wanted selected performers in an arc or a curve, he kept reaching for **Transform**, because the word sounds like "change the form," which is what **Shape** does. Transform only flipped, mirrored, rotated, and scaled.
- **Options:** (1) rename Transform (Rotate & Flip, Turn & Flip); (2) one "Form" menu with a shape section and a move section; (3) leave both and cross-link them; (4) merge Shape and Transform into one long menu; (5) split Transform into two menus named for what they do.
- **Decision:** (5). **Mirror** has Flip across the 50, Flip front ↔ back, and Copy Side 1 → 2 / 2 → 1. **Rotate & Scale** has Around, the degree turns, and Expand / Contract, and like Shape it needs 2 or more performers. Shape stays as it is. On a narrow iPad the button reads **Rotate** so the row still fits (Claude's call; Jason can veto). Picture to trace stays in the sidebar for now: it's a backdrop for every set, not an action on the selection.
- **Update (same day, Jason asked):** the **Shape** menu gets a **Picture to trace…** button at the bottom. It opens the sidebar with Picture to trace open, so the tracing tool is in reach from where you shape performers. The panel itself stays in the sidebar.

## 2026-11-11: The deploy uses the runner's own Chrome (Jason can veto)
- **Who:** Claude
- **Context:** Two deploys in a row failed before the smoke test: `npx playwright install --with-deps chromium` couldn't reach Ubuntu's package servers for fonts. Typecheck, tests, and build had passed; the site just didn't update.
- **Options:** rerun and hope; retry the install a few times; use the Google Chrome that GitHub's Ubuntu runners already have.
- **Decision:** use the runner's Chrome through the screenshot script's `CHROME` setting, and fall back to Playwright's install only if Chrome isn't there. No package servers, and a faster deploy.

## 2026-11-11: "Add Performer (F)"
- **Who:** Jason Tiller
- **Context:** The Add button's main part read **Add · F**, which didn't say what F was.
- **Decision:** It reads **Add Performer (F)**, with the section's letter in parentheses. **Add Set** and **Add Prop** are unchanged. On a narrow iPad (mini size) it shortens to **Add (F)** so the top row still fits (Claude's call; Jason can veto).

## 2026-11-11: Zoom buttons on the field
- **Who:** Jason Tiller (layout details by Claude; Jason can veto)
- **Context:** Fit was an icon at the right end of the top toolbar, away from the field it acts on, and zooming took a pinch, ⌘/Ctrl + scroll, or a shortcut.
- **Decision:** A small panel in the field's top-right corner holds **−**, the zoom as a percent, **+**, and **Fit**. 100% means the whole field (the Fit view), so the number reads as "how far in am I." The buttons step by 25%, like ⌘+ and ⌘−. Fit left the toolbar. The Review panel, when open, covers the zoom panel.

## 2026-11-11: Phones: My dots upright, the field sideways
- **Who:** Jason Tiller (choices offered by Claude; Jason picked each)
- **Context:** Jason wants the phone more useful on the field: upright, a list of the performer's dot coordinates; sideways, the field and playback controls.
- **Options and choices:** (1) Rotation lock: orientation only, or orientation plus a switch. Chose **orientation plus a My dots / Field switch**, since many students keep their phones locked upright and would never see the field otherwise. Turning the phone clears the switch. (2) List rows: dot-sheet style, sentences, or just current and next. Chose **dot-sheet style**: a card per set with the set, counts, measures, side to side, front to back, step size (with the plain words), any hold before stepping off, and notes; the current set outlined in gold; tap a card to go to that set. (3) Sideways readout: one short line, none, or today's side column. Chose **one short line** (the set and my spot). (4) Staff in portrait: the field or a set list. Chose **the field**, always.
- **Claude's calls (Jason can veto):** the sideways layout keeps the right-hand column (show, who, switch, Follow my dot, the line, and the controls) because a phone on its side is only about 390 px tall, too short for the controls under the field; the list has no playback controls (sideways is for playing); the field stays loaded but hidden while the list shows, so its zoom survives a switch.
- **Update (same day, Jason asked):** the step size goes in parentheses after the plain words, "smaller step size than normal (10.4-to-5), moving forward (facing the front)", in place of its own line above them. Each card is a line shorter.
- **Update (same day, Jason asked):** "smaller steps than normal" reads "smaller step size than normal", and "bigger steps than normal" became "bigger step size than normal" to match (Claude's call; Jason can veto). Spanish: "tamaño de paso más chico (grande) de lo normal".
- **Update (same day, Jason asked):** all four match: "normal step size" and "very big step size" too (Spanish: "tamaño de paso normal", "tamaño de paso muy grande").
- **Update (same day, Jason asked):** "stand still" is gone: performers may mark time or do visuals without traveling. A card for a set with no travel says **Hold (same spot as set 3)**, and the step-size word for no travel is "hold" everywhere. In Spanish, "hold" was "quieto" (still), which had the same problem; it is now "mantener" ("mantener 4, mover 12"; "Mantener (mismo lugar que en el set 3)") until a Spanish-speaking director says otherwise (Claude's call; Jason can veto).

## 2026-11-11: Color blindness: no separate mode; color is never the only signal
- **Who:** Jason Tiller (proposed by Claude)
- **Context:** Jason asked whether FreeFORM should have a color-blind mode. About 1 in 12 boys has red-green color blindness, so a band of 100 likely has several, and many don't know it or wouldn't turn on a setting in front of their section.
- **Options:** a color-blind mode (a setting); make sure color is never the only signal, everywhere; both.
- **Decision:** No mode. Color is never the only signal (a house rule in CLAUDE.md), checked by a test. An audit found the app already does this: too-big steps on the field are solid and thicker, the timeline's are underlined and clickable, Review's warnings have names, every dot has its letter, and printing is black on white. On the phone, the step size's color goes with its plain words ("very big step size"). Jason decided against adding "over the limit" there: performers don't know the limit, so the words are enough.
- **Color changes (Claude's call; Jason can veto):** simulating color blindness showed light mode's error red (#b3261e) and warning brown (#7a5200) looking almost the same (ΔE 5), and dark mode's error and "done" green close (ΔE 10). The error color is now coral red #ff756b in dark mode (was #ff8080) and crimson #bd1c3a in light mode (was #b3261e): the closest pairs are now about 15 apart, and the colors still read as red. A pure red can't stay clearly apart (20+) from both green and yellow for every kind of color blindness without turning pink, so the words do that job. `palette.test.ts` checks the pairs (12 on panels, 20 for field paths) in both modes.

## 2026-11-11: Panel buttons on the tools row
- **Who:** Jason Tiller
- **Context:** The timeline and sidebar show/hide buttons sat at the right end of the top toolbar row, next to Undo and Redo.
- **Decision:** They move to the right end of the second row (Snap to grid, Markup, Shape, and the rest), pinned there like Undo is on the first row, so they stay in reach if the row ever scrolls sideways. Undo and Redo stay on the first row.
- **Claude's call (Jason can veto):** with the two buttons added, the tools row no longer fit an iPad mini on its side (1090 px of buttons in 1024). On touch screens up to 1100 px wide, **Snap to grid** reads **Snap** and **Rotate & Scale** reads **Rotate** (they already did on an upright iPad mini), so the row fits again. **Add Performer** keeps its full name there.

## 2026-11-11: A white field in the editor
- **Who:** Jason Tiller (asked for it); details by Claude (Jason can veto)
- **Context:** Some drill writers would rather work on a white field with black lines and dots, like paper.
- **Options:** a white field for the editor only; for the editor and phones; tie it to light mode.
- **Decision:** **Layout → White field** (and **Green field** to switch back), remembered per browser, separate from light mode (any panel color with either field). Editor only for now: phones and the video stay green, and printing is already black on white. On white: black field lines, letters, and labels on a white edge; the selection keeps its gold fill with a field-dark ring and box (thin gold can't be read on white, as in light mode); shape guides and note highlights in the light-mode blue; props like paper. Step paths are unchanged: their dark casing reads on white as well as turf. A section's own color keeps its dark outline. `palette.test.ts` checks the white field's colors (text 4.5:1, lines 3:1).
- **Update (same day, Jason asked):** phones get it too: a **White field** toggle beside **Follow my dot** in the Field view (for staff as well), remembered on the phone (the same setting as the editor on one device, so the editor's Performer view matches). On white, my path and ring are field dark, the rest of the band is gray, and my neighbors black. Spanish: "Campo blanco".

## 2026-11-11: Fixes from a second outside review
- **Who:** Jason Tiller asked for them; the details are Claude's calls (Jason can veto).
- **Context:** Another AI reviewed FreeFORM. Claude checked its findings against the code: most held up. Jason asked for the confirmed ones to be fixed.
- **Decisions:**
  - **Revision on paper.** A show keeps a short fingerprint of the drill (`revisionSig`) when a revision goes out. Print compares it and says "rev 6 + changes" if the drill changed since. The fingerprint leaves out what performers don't see (dismissed warnings, the step limit, the tracing picture). Other option: print the published copy exactly; rejected because directors print drafts on purpose. Shows published before this just say "rev 6".
  - **Dismissed warnings.** A dismissal now records how bad the warning was (the step as N-to-5, the distance, the counts unwritten). It comes back only if it gets worse; getting better keeps it dismissed. Other option: come back on any change; rejected because nudging a dot would bring warnings back constantly. Dismissals saved before today match at any size, so nothing a director dismissed pops back on its own.
  - **Show files.** Turned away (not quietly repaired) when ids repeat, a performer is in a section that isn't there, a set has a spot for a performer who isn't in the show, or counts aren't whole numbers (1 or more for every move after the opening set). FreeFORM's own edits never make those, so a file with them is damaged or hand-made.
  - **Phone wording.** When a route bends more than half a step from a straight line, the card says "not a straight line (watch the move), ending up …". Spanish: "no es en línea recta (mira el movimiento), terminando …" until a Spanish-speaking director checks it. A route sketch on the card was the other option; left for later.
  - **Too close.** Moves with turning groups or follow-the-leader are checked 8 times a count instead of 2 (a straight move is already checked exactly). Each turning group's arcs are now worked out once per move instead of on every sample, so a 150-performer turning move checks in about 50 ms (it was about 170 ms with the finer checks alone), and phone playback of turns is faster too. Each move is only checked again when it changes.
  - **Not changed:** ⌘/Ctrl +/− still zoom the field (most drawing apps do); limiting it to when the field has focus is on PLAN.

## 2026-11-11: Zoom keys, Loop focus, and Watch on a card
- **Who:** Jason Tiller asked for all three; the details are Claude's calls (Jason can veto).
- **Zoom keys:** ⌘/Ctrl +, −, and 0 zoom the field while the mouse is over it, or while one of the field's zoom buttons has focus. Anywhere else the browser zooms the page, which people with low vision count on. Other option: only when the field itself has keyboard focus; rejected because the field can't take focus today, so the keys would almost never reach it. The zoom buttons' tooltips say "with the mouse over the field."
- **Loop panel:** uses the same dialog behavior as the editor's dialogs (focus in on open, Tab stays inside, Esc closes, focus back to **Loop**).
- **Watch:** a button under each My dots card whose route bends (the cards that say "watch the move"). It switches to **Field** and plays just the move into that set, once, then stops at the set; it skips the count-in, since it's for seeing the route, not rehearsing it. It's a separate button under the card, since the card itself is already a button (tap to go to that set). Only on bending routes for now, so it means something when it's there.

## 2026-11-11: The phone's status line, and a student guide
- **Who:** Jason Tiller asked for both; the details are Claude's calls (Jason can veto).
- **Status line:** one line at the top of **My dots** (and under the field) replaces the old revision line: "Ready offline · Revision 6 · checked for updates 3:42 PM". **Ready offline** appears only when both the show is saved and the offline files are installed (the service worker controls the page), so it's never a promise the phone can't keep. For a hosted link it says checking, offline, or couldn't check, each with "using the copy on this phone" and when it last checked. A **Check for updates** button sits under it in **My dots**. Under the field, the line stays on one line (cut off with "…" if it's long), so it never changes the field's height; the full line and the button are in **My dots**. The phone checks again by itself when signal comes back. Other option: a banner when offline; rejected because offline is normal at rehearsal, not an error.
- **Student guide:** a separate page, not a section of the director's guide, since students need five steps, not fifty. Written in docs/STUDENTS.md (and STUDENTS.es.md, a first-draft Spanish to be checked like the rest), built into freeformdrill.org/students/ and /es/students/ with the guide's own phone screenshots, and saved for offline use (the offline cache is now v10, so phones that already have FreeFORM pick it up). The phone links to it on its first screen and at the bottom of **My dots**. The **Español** / **English** button now sits there too, not just on the first screen, since a student who already has a show never sees the first screen again.

## 2026-11-11: A finished sample and a separate practice show
- **Who:** Jason Tiller asked for the split; the details are Claude's calls (Jason can veto).
- **Context:** The sample show doubled as the warnings demo (a too-fast move into set 4 and 24 unwritten counts), while the welcome note and guide called it a show to look around in. A new director couldn't tell a finished show from one with problems.
- **Decision:** One builder makes both. The **sample show** is finished: set 4 gets 16 counts (m. 9–12), and the Opener is 48 counts, so Review finds nothing (a test checks). The **practice show** is the same drill with three problems: two trumpets swap spots into set 3 and cut past F1 (too close), set 4 in 8 counts (steps over the limit), and a 64-count Opener (counts not written). Each problem's set has a note starting "Practice:" that says what's wrong and how to fix it; the too-close note names the performers from the show itself, so it stays true if the drill changes. **Help → Try the practice show** opens it as a show of its own. The front page and the blank field still offer only the sample. Screenshots of warnings (Review, step warnings, too close) come from the practice show; the rest from the sample. Other options: a guided lesson mode (bigger; part of the guided first show on PLAN), or a sample with warnings marked in the notes (still not "finished").

## 2026-11-11: Getting-started checklist, save status chip, and shape handles by keyboard
- **Who:** Jason Tiller chose all three, and Tab through every handle for #3; the details are Claude's calls (Jason can veto).
- **Checklist:** a card in the field's bottom-right corner, not a step-by-step wizard that takes over the screen, so experienced writers can ignore it. Six steps: put performers on the field, add the next set, move performers, watch the move, check for problems (Review opened and nothing left to fix), and send it to your band (Share opened, or the show published). Steps tick themselves off from the show itself where they can; Play, Review, and Share are remembered per show in this browser. Only the next step shows its how-to. It appears on shows that start blank in this browser (so not the sample, the practice show, or a file you open), hides while Review is open, **Fold** shrinks it to its title line, and **Hide** hides it for good on every show. Other options: a modal wizard (rejected: blocks the field and annoys Pyware users); showing it on every show (rejected: nags existing shows that never had it).
- **Save status chip:** one line in the top bar, "Browser ✓ · File: 2:14 PM · Phones: rev 6", that never wraps (cut off with "…" if the window is narrow, the full line in its tooltip), so the top bar's height never changes. File says the time of the last Save, **unsaved changes**, or **no changes**; Phones says the revision, **+ changes**, or **not published**. When something isn't saved somewhere it could be, it also gets a dashed outline (shape, not just color). Clicking it opens a sentence per layer with **Save**, **Save As…**, **Full backup…** (when it applies), and **Share…** or **Publish update…**. The time of the last file save is now kept per show in this browser.
- **Handles by keyboard:** Tab and Shift+Tab step through the open shape's handles, but only when nothing else has focus (after clicking the field or using a shape's shortcut key), so Tab still moves through buttons normally. Tab past the last handle goes on to the page. The handle gets a gold ring with a dark edge (it shows on the green field and the white one), and the note at the bottom of the field names it ("Arc, middle") and says where it is, for screen readers too. Arrows move 1 step (Shift 4, Option/Alt half), the same as nudging performers; Enter keeps; Esc puts it back where it was when picked (Esc again closes the shape, as before). Path points, follow-the-leader turns, and props are next.

## 2026-11-11: A calmer start for a new show
- **Who:** Jason Tiller (the checklist's timing was proposed by Claude; Jason picked how **New** starts)
- **Context:** After **New**, three things competed: the **Add** menu (opened by **New**, from before the blank field had its own note), the "Start your show" note, and the getting-started checklist at 0 of 6.
- **Options:** for **New**: Add Performer ready with the menu closed; the menu open with the note hidden; or plain Select with the note leading.
- **Decision:** **New** starts in Select, like any show, and the blank field's note leads (**Place performers**, **Import a roster…**, the sample, or a link).
- **Update (same day, Jason):** the note opens in the middle of the field, and the checklist is chosen, not pushed: the note has a **Getting started, step by step** button (and **Help** has **Getting started checklist** for any show). With the checklist on, a blank field's note becomes its step 1 (the four ways to begin as its buttons, steps 2 to 6 listed under it); **Close** turns it off for that show, replacing the earlier "Hide for good". While placing performers, the note leaves and the checklist moves to the bottom-right corner, so neither covers the middle of the field (Claude's call; Jason can veto).

## 2026-11-11: Props first, from the Start note
- **Who:** Jason Tiller (some writers place props before performers); placement details by Claude (Jason can veto)
- **Decision:** The blank field's **Start your show** note (and checklist step 1) has **Place a prop**, next to **Place performers**. It adds the same 8 by 8 prop as **Add**, then **Prop**, picked, with its box open in the sidebar. A new prop lands in the middle of the field, under where the note sits, so once a show has a prop the note docks at the top of the field instead of the middle.
- **Update (same day, Jason):** in the middle of an empty field the note is the welcome screen, so it carries the full FreeFORM Drill logo, centered above the text (light or dark to match the theme, and smaller in a short window). Docked at the top, it leaves the logo off to stay short (Claude's call).

## 2026-11-11: Getting started ends at Review; Send it to your band is its own checklist
- **Who:** Jason Tiller (the steps and the message by Claude; Jason can veto)
- **Context:** The getting-started checklist ended with "Send it to your band," which is a different job from writing a first move, done later and more than once.
- **Decision:** Getting started is five steps, ending at a clean Review, and when they're done it offers **Send it to your band**. That's a second checklist of the same kind, in **Help** (turning it on closes Getting started): check for problems (**Open Review**), get a link (**Open Share…**; done once Share has been opened, or the show is published), send it with the student guide (a ready-to-paste message with the published link, or a spot to paste one, plus the student guide in English and Spanish; done with **Copy the message**), and check phones at rehearsal ("What revision does everyone have?"; done with **Got it**). The message has no names or other private details, since it's meant to be pasted into a group text.

## 2026-11-11: A clearer Help menu, and Get a show back
- **Who:** Jason Tiller asked for both; the wording and layout are Claude's calls (Jason can veto).
- **Help menu:** three groups with small headings: **Learn** (How-to guide, Getting started checklist, Send it to your band, Get a show back), **Examples** (the sample and practice shows, each with a line saying what it is: "A finished 47-performer show to look around in" and "The same show with 3 problems to find and fix, explained in its notes"), and **FreeFORM Drill** (Send feedback, Support FreeFORM, About).
- **Get a show back:** a dialog, not a checklist, since only one case applies: "What happened?" with five cases, each with a sentence and the button that fixes it: **Undo** (greyed out when there's nothing to undo), **See earlier versions** (opens **Shows…** straight on the open show's versions), **Open Shows…**, **Import a file…** (with when the open show was last saved to a file), and **Open from a link or recovery code…**. "None of these?" offers **Send feedback**. It adds no new way to store anything; it's a map to what already exists.

## 2026-11-11: Save status at the bottom of the sidebar, quarter-step snapping, and Get a show back's last case
- **Who:** Jason Tiller (layout details by Claude; Jason can veto)
- **Save status:** moved from the top bar to the bottom of the sidebar, pinned there as the sidebar scrolls, with a line each for Browser, File, and Phones (the sidebar has room the top bar didn't, so nothing is cut off). The dashed outline and the panel it opens are unchanged; the panel opens upward. When the sidebar is closed, the status is too; the top bar is less crowded for it.
- **Snap to grid:** the choices read **Whole step**, **Half step**, **Quarter step** (new), and **Free**. The button beside it, which rounds the selected performers onto the grid, is renamed from **Apply** to **Snap selected** (Jason), so it says what it does; it uses the chosen grid, and with **Free** it rounds to whole steps, as its tooltip says.
- **Get a show back:** the last case reads "Something happened and I need to recover my show", explaining that a published show's phone link brings the whole show back, with **Open from a link or recovery code…**.

## 2026-11-11: Help's FreeFORM Drill buttons in green
- **Who:** Jason Tiller
- **Decision:** **Send feedback**, **Support FreeFORM**, and **About FreeFORM Drill** in **Help** use the same green button style as **Print…**, **Share…**, and **Video…** (the `primary` class, so they follow the palette in light and dark mode).

## 2026-11-11: The checklist card stands out
- **Who:** Jason Tiller (the colors by Claude; Jason can veto)
- **Context:** In the corner, the Getting started (and Send it to your band) card had the page's own background and a faint border, so it blended into the panels around it.
- **Decision:** It gets the same 2 px warning-yellow edge as the **Start your show** note (dark brown in light mode), the panel color one step lighter than the page (not the buttons' color, so its buttons still stand out), and a deeper shadow. The yellow edge is a shape cue as well as a color one.

## 2026-11-11: One palette for shadows, backdrops, and the field's ink
- **Who:** Jason Tiller asked for a consistent palette; the names and values are Claude's calls (Jason can veto).
- **Context:** An audit found the colors themselves came from the palette, but shadows were five sizes and three strengths of plain black, dialog backdrops were 50% or 60%, the readout over the field was hard-coded dark in light mode too, and the field drawing's whites, near-blacks, and tints were typed into the code.
- **Decision:** `palette.ts` gains `EFFECTS` / `EFFECTS_LIGHT` (shadow, a stronger shadow, the dialog backdrop, the play-range dimming, and the see-through readout over the field; light mode's are softer, a dark green-gray instead of black) and `FIELD` (the field's ink, the same in both modes). The page gets them as CSS variables, plus two shadow sizes: `--raise` (menus, notes, cards, the zoom box, a sidebar over the field) and `--lift` (dialogs, the Start your show note, the phone's sheet). Every shadow, backdrop, and field color now uses them; the readout under the field follows the theme (a light box with dark text in light mode). `palette.test.ts` checks the CSS variables match and fails on any loose hex or rgba color in the code or the page styles, print excepted. CLAUDE.md's "One palette" rule says so. Dark mode looks the same as before; light mode's shadows and the readout change.

## 2026-11-11: Turns, custom path points, and props by keyboard
- **Who:** Jason Tiller asked for them "like the shape handles"; the details are Claude's calls (Jason can veto).
- **Turns and points:** with a follow-the-leader group (or one performer's custom path, which is a group of one) selected, Tab and Shift+Tab step through its turns the same way they do a shape's handles, with the same gold ring, arrows, Enter, and Esc. The note names them "Follow the leader (G6 leads), turn 1" or "Custom path for P1, point 2". Tab only picks one when nothing else has focus, as with shapes. The shape handles and the turns share one piece of code.
- **Props:** with a prop picked (and no performers), the arrow keys move it 1 step (Shift 4, Option/Alt half), and the note says where its center is. Each prop's box under **Props** in the sidebar can be reached with Tab, and focusing it picks the prop, so it can be picked without a mouse. Turning stays in the typed **Turned** box rather than adding X / Y / angle boxes, since the arrows and **Turned** already cover moving and turning (the X / Y / angle idea is dropped).

## 2026-11-11: A first accessibility pass (screen reader and big text)
- **Who:** Jason Tiller asked for it before testing on his phone; the fixes are Claude's calls (Jason can veto).
- **How it was checked:** axe-core 4 (an automated checker) on the phone view (start, picking who you are, My dots, Field, the Loop panel) and the editor (main, Help, Review, Share, a blank show), in dark and light mode; the phone at 200% and 300% text, which is what Safari's aA does (it's page zoom, so it lays out like a narrower screen); and the accessibility tree VoiceOver reads.
- **Fixes:** the editor's menu panels were marked as menus (which promises arrow-key menu behavior they don't have) and sat outside any landmark; they're now labeled regions. The save status button's label hid its visible words from voice control; it now uses them. On the phone, the title, who-you-are, and button rows wrap when the text is big instead of running off the screen, and the name button can't be squeezed until the name disappears (at normal size nothing moves; the play buttons' gap went from 8 to 6 pixels so the row still fits on one line). For VoiceOver: My dots cards get hidden pauses between their parts and say "16 counts, measures 1 to 4" instead of "16 cts, m. 1–4"; the name button reads "Who are you? G6"; the field is described and points to the line with the set and spot. Spanish for the new spoken text is in es.ts.
- **Not changed:** the set-number strip under the field still scrolls sideways with a fade at the edge when it doesn't fit, by design.

## 2026-11-11: The front page's opening
- **Who:** Jason Tiller (wording); the Spanish is Claude's draft (Jason can veto).
- **Decision:** The heading is "FreeFORM Drill: Drill, without the bill." (lowercase "bill", as everywhere else; the separate italic tagline under it is gone, since the heading now says it). The opening paragraph: "FreeFORM Drill is a free drill design/teaching tool for marching band, drum corps, and indoor marching ensembles that runs in your web browser. Write the show on a computer or an iPad, watch every move count by count with your music, print dot sheets and drill charts, and send the drill to your students' phones. There's nothing to install, no account to make, and no license fee, for an ensemble of any size." The Spanish page matches, with the tagline left in English as before. The link-preview and search descriptions (the front page, its Spanish twin, and the editor page that show links open) now say the same thing.

## 2026-11-11 20:30 EST: Pick the surface when you start a show
- **Who:** Jason Tiller asked that the marching surface be chosen at the very beginning of a show; the details are Claude's *(Jason can veto)*.
- **Context:** The field menu sat in the sidebar under the title, so an indoor show started as a high school football field until you found it.
- **Other options:** Leave it in the sidebar and point to it from the Start note only; a full-screen first-run picker before the editor opens; radio buttons for all five choices in the New box instead of the same menu the sidebar uses.
- **Decision:** **New** (and **New show** under **Shows…**) opens a small **New show** box: **Title** and **Written on** (the same menu as the sidebar, with **Wide** and **Deep** for a custom floor), then **Start the show** or **Cancel**. It starts on the surface the last new show used, kept in this browser (`freeform:starting-field`, checked when read), so a guard director picks the floor once. A first visit still opens a blank show without asking, so the **Start your show** note on a blank field has the same **Written on** menu at its top; picking there also becomes the next new show's default. The menu and the floor size are one shared piece (`src/ui/FieldPicker.tsx`) in all three places. A blank title becomes "Untitled show".

## 2026-11-11 20:35 EST: Football field, then its hashes
- **Who:** Jason Tiller asked for one **Football field** choice with the hashes as a separate option; the layout is Claude's *(Jason can veto)*.
- **Context:** The field menu listed **High school**, **College / DCI**, and **NFL** beside **Basketball court** and **Custom floor**, mixing surfaces with hash levels.
- **Decision:** The **Field** menu is **Football field**, **Basketball court**, or **Custom floor**. Its details sit beside it in the New show box and the Start note, and on the row under the title in the sidebar: **Hashes** (**High school**, **College / DCI**, **NFL**) for a football field, **Wide** and **Deep** for a custom floor, nothing for a court. Going back to **Football field** from a floor uses the hashes the show had before. Changing **Hashes** under written drill still asks what should happen to it; switching surfaces never asks, since spots stay put in steps. The saved show is unchanged (`hash` and `surface`).

## 2026-11-12 06:20 EST: Save the share QR code as a picture
- **Who:** Jason Tiller asked for it, picturing a director's PowerPoint introducing the show and an email to students before rehearsal; the details are Claude's *(Jason can veto)*.
- **Context:** The Share dialog showed a QR code but gave no way to get it out of FreeFORM except a screenshot.
- **Other options:** only a PNG download; a full printable handout page (a PDF with instructions); a picture with the link written under it (long share links don't fit, and a hosted link written out shows its key).
- **Decision:** Under both QR codes (**Send this version** and **Keep phones up to date**): **Copy picture** (a PNG on the clipboard, where the browser allows it, since pasting into a slide or email is the fastest path), **Save picture** (a PNG about 1200 pixels across), and a smaller **SVG** button for posters and print. A box, checked to start, puts the show's title above the code and "Scan with your phone's camera" below it in English and Spanish (the students read it, and Spanish is a priority); unchecked, it's just the code. Black on white with the standard blank border, whatever the app's theme. A line under the buttons says anyone who can scan the picture can open the show. The guide recommends the **Keep phones up to date** code for slides (short link, big squares) and putting the link in emails as well, since a phone can't scan its own screen. The drawing is in `src/engine/qr.ts` (tested) and the buttons in `src/perform/QrExport.tsx`.

## 2026-11-12 08:15 EST: The FreeFORM logo in the middle of QR codes
- **Who:** Jason Tiller asked for it, like the brand logos in many QR codes; the details are Claude's *(Jason can veto)*.
- **Context:** A logo covers part of the code, so the code needs more error correction (spare data a scanner uses to fill in what it can't read). More error correction makes the code denser, with smaller squares.
- **Other options:** H error correction (rebuilds 30%: safest, but a typical published link goes from 41 squares across to 65); M (rebuilds 15%: 49 across, but it stopped scanning with a third of the width covered); a checkbox to turn the logo off; the FF monogram or the plain curve without its tile instead of the app icon.
- **Decision:** Q error correction (rebuilds 25%; 57 squares across for a typical published link), with the app icon (the curve on its rounded field-dark tile, Set 1's dot in gold) covering about 22% of the code's width, so about 5% of its area. Tested with the same reader the phone's scanner uses: it still reads with 38% of the width covered, so there's room for glare, a dirty screen, and an angle. A link too long for Q (a big **Send this version** link) gets the plain, densest-fitting code as before, with no logo. The logo is in the Share dialog's codes, the saved pictures (PNG and SVG), and the front page's sample-show code. No checkbox to turn it off, to keep the dialog simple; easy to add if a director asks. The colors are `QR_LOGO` in `palette.ts`.


## 2026-11-12 10:05 EST: FreeFORM Drill leads, FreeFORM follows
- **Who:** Jason Tiller wants "FreeFORM Drill" to be the dominant name, to avoid collisions with other Freeform products. Where each form goes is Claude's call *(Jason can veto)*.
- **Context:** The front page, the logos, and the editor's tab already said FreeFORM Drill, but the README, the guide, the student pages, the manifest, the feedback emails, and the messages directors send to students said only FreeFORM.
- **Other options:** FreeFORM Drill in every mention (long and clunky in running text and buttons: "FreeFORM Drill keeps a copy as you work"); keep the two mixed as they were.
- **Decision:** The way Microsoft Word is "Word" after the first mention. **FreeFORM Drill** in titles and headings (README, CONTRIBUTING, CLAUDE.md, the brand README, the How-to guide, both student pages, and their browser-tab titles), the manifest's name and description, copyright lines (LICENSE, README, both front pages), and anything that leaves the app: feedback emails (from "FreeFORM Drill feedback", subject "FreeFORM Drill Problem: …"), the message for the band, the recovery-code message and its email subject, the Save dialog's file type, and a video's default file name. Also the old-browser page's heading, the issue forms, and the first mention in each document. Plain **FreeFORM** stays in running text after that, in the app's own buttons and messages, and in code comments. Unchanged on purpose: the home-screen label (`short_name` and `apple-mobile-web-app-title` stay "FreeFORM", since phones cut a home-screen name at about 12 letters and "FreeFORM Dr…" reads worse), saved-data names (`.freeform`, `freeform-show`, `freeform:` keys), the brand's names for its parts (the FreeFORM curve and wordmark, the `freeform-*` files), and earlier DECISIONS.md entries and IDEA.md. The manifest's name was "FreeFORM Drill Design" and is now "FreeFORM Drill", matching the logo and the web address; offline cache bumped to `freeform-v11` so installed apps pick it up. The rule is in CLAUDE.md.

## 2026-11-12 12:25 EST: See the code on GitHub, in Help
- **Who:** Jason Tiller asked for a button in Help's FreeFORM Drill group that opens the GitHub repository. The name, the order, and the style are Claude's calls *(Jason can veto)*.
- **Other options:** "GitHub repository" or "Source code" (the front page's top link) as the name; putting it first in the group; a plain button instead of a gold one.
- **Decision:** **See the code on GitHub**, the same words as the front page's button, so it says where it goes without assuming anyone knows what a repository is. It's last in the group, after **About FreeFORM Drill**, since most directors will want feedback, support, or the front page before the code. Gold like the other three, so the group looks like one set. It opens github.com/Tillerdawg/freeform-drill in a new tab.

## 2026-11-12 12:35 EST: No code files that differ only in capitalization
- **Who:** Jason Tiller asked to fix it for good; the new name and the test are Claude's calls *(Jason can veto)*.
- **Context:** `src/ui/GettingStarted.tsx` (the checklist panel) sat next to `src/ui/gettingStarted.ts` (its steps). Linux treats those as two names, so the tests and the build passed, but a Mac treats them as one, so the editor crashed on load in the dev server ("does not provide an export named GettingStarted").
- **Other options:** rename the panel instead; merge the two files.
- **Decision:** The steps file is now `gettingStartedSteps.ts` (and its test `gettingStartedSteps.test.ts`). A new test, `src/engine/filenames.test.ts`, fails if two code files in one folder differ only in capitalization, so this can't come back unnoticed.

## 2026-11-12 12:55 EST: Keeping the README from going stale
- **Who:** Jason Tiller chose these two fixes (from Claude's list); the test's details are Claude's *(Jason can veto)*.
- **Context:** The README fell behind even though the house rules say to update it. Its roadmap repeated PLAN.md and kept an item PLAN had ticked off (the upload service), and its code map missed folders added in a big change (`src/i18n/`, `es/`).
- **Other options:** a once-a-month review that opens a PR when the README is off (not now; easy to add); a checkbox on pull requests (gets checked without reading); a test for the feature list (no test can tell whether a sentence describes the app).
- **Decision:** The README's roadmap is now one line pointing to PLAN.md, so there's only one copy to keep current. A new test, `src/engine/readme.test.ts`, fails if a folder in the repo (or in `src/`) is missing from the code map, or if a path the map lists doesn't exist. CLAUDE.md says both. The feature list stays a short summary, with the detail in the How-to guide.

## 2026-11-12 21:50 EST: "Add the score…" names MusicXML, not just MuseScore
- **Who:** Jason Tiller asked for the relabel; the wording is Claude's *(Jason can veto)*.
- **Context:** FreeFORM has read MusicXML, `.mxl`, and MIDI since 2026-11-02, but the Music menu's button said **Add the score (MuseScore)…** and its hint said the recording was "exported from MuseScore." Only the button's hover tip listed the other formats, and phones and tablets don't show hover tips, so Finale, Sibelius, and Dorico users had no way to know their exports work.
- **Other options:** list every format on the button (too long for the menu); "Add the score (MuseScore or MusicXML)…" (still leaves out MIDI and doesn't say MusicXML is what the other programs export).
- **Decision:** The button is now **Add the score…**, and the hint under it says the score can be MuseScore, MusicXML (exported from Finale, Sibelius, or Dorico), or MIDI. The hint also says the recording should be "made from" the score rather than "exported from MuseScore." The guide's "easy way" steps and the README's feature line say the same.

## 2026-11-13 09:40 EST: Repeats and endings played out, numbered in playback order
- **Who:** Jason Tiller chose playback-order numbering. How the marks are read and the wording of the note are Claude's calls *(Jason can veto)*.
- **Context:** MusicXML and MuseScore scores counted repeats and endings once through, with a warning to use the MIDI instead. That's a step toward importing only the score (see the one-file music idea), and it was already a trap for anyone whose recording plays the repeats.
- **Other options:** printed bar numbers, with extra syntax for the second time through (like "5–11 (2nd)"), since m. 5–11 happens twice; keep counting once through.
- **Decision:** Repeats (with play counts), 1st/2nd/3rd endings (including shared "1., 2." endings), D.C., D.S., al Fine, and al Coda are played out the way MuseScore plays them: no repeats after a jump unless the jump says to, and only the last ending after a jump. Bars are numbered in the order heard, the same as MuseScore's MIDI, so a set's **Measures** mean the same bars whichever file the score came from. A bar heard again takes the tempo written at that spot, as MuseScore plays it. In MusicXML, a D.C. or D.S. doesn't say where it plays to, so it's al Coda if the score has a To Coda, al Fine if it has a Fine, and to the end otherwise. MuseScore files use its own jump and marker labels. Marks that loop or run past 5,000 bars fall back to once through, with a note. The new code is `src/engine/repeats.ts`. When a score has repeats, the Music menu's note says how many bars it plays and gives one example from that score ("m. 13–19 here is written m. 5–11"), also when the score is added before its recording.

## 2026-11-13 10:05 EST: Rehearsal tracks from a MIDI score
- **Who:** Jason Tiller asked for it, starting with MIDI, and chose the name "rehearsal track," with a real recording kept as the option; he's fine with it sounding like a notation program's playback. The library, sound set, file format, and wording are Claude's calls *(Jason can veto)*.
- **Context:** Step one toward importing only the score. MIDI first, because it already lists every note and instrument; MusicXML and MuseScore files need note readers, which come next.
- **Other options:** smplr (MIT; plays from per-instrument sample files on a CDN, so not offline and not ours to host); js-synthesizer (FluidSynth, LGPL); MuseScore_General (MIT, but ~40 MB and only on MuseScore's servers); Sonivox (Apache-2.0, 1 MB, ringtone quality); storing WAV only (~10 MB a minute); rendering on every visit instead of storing.
- **Decision:**
  - **Engine:** spessasynth_core 4.4.10 (Apache-2.0), pinned, rendering in a Web Worker at 44.1 kHz stereo. It starts at the MIDI's time 0, not its first note, so the track lines up with the counts. It's scaled to a steady peak and gets 2 seconds of ring at the end. Checked: the stored track's first note lands within 1 ms of the raw render.
  - **Sounds:** GeneralUser GS 1.471 by S. Christian Collins, compressed to SF3 (31 MB to 7.3 MB) and kept in `public/sounds/` with its license (it allows use in software and asks sites to host their own copy). It's left out of the offline download (`precache.json`) and fetched the first time someone makes a track; the service worker keeps it after that.
  - **Storage:** compressed like Video does (AAC, else Opus, in an .m4a), about 1 MB a minute, or WAV when the browser can't. Stored like any recording, so Play, the waveform, Video, Full backup, and shared files with music work unchanged.
  - **Naming:** the show's music name is "Rehearsal track (score.mid)", which is how the menu tells it from a recording, with no new field in the show file.
  - **Menu:** **Make a rehearsal track** appears after a MIDI score is added. It becomes **Use a rehearsal track instead** when there's a recording, and **Make the rehearsal track again** once there's a track. The recording button reads **Use a real recording instead…** while a rehearsal track is in use.

## 2026-11-13 10:20 EST: Open-source credits (licenses.txt)
- **Who:** Jason Tiller asked for it, to be safe. The format and placement are Claude's calls *(Jason can veto)*.
- **Context:** Most open-source licenses ask that their copyright and license text go along with the code, and the site hands the bundled code to every visitor. The build's minifier drops almost all license comments, so the live site didn't carry the notices. One package, qrcode-generator, ships no license file at all (MIT, with its copyright in its code).
- **Other options:** a credits dialog inside the app (more code and design work for a page few people open); a hand-kept list (goes stale when a library is added); a plugin that keeps license comments in the bundles (scattered, not readable).
- **Decision:** The build writes `licenses.txt` from what's actually installed: every production dependency in `package.json` and theirs (type-only `@types/` packages ship no code and are skipped), each with its name, version, license, source address, and full license text. MPL-2.0 (mediabunny) asks for where its source is, so every entry gives one. A package with no license file gets the standard MIT text built from the copyright line in its code; anything else with no license text stops the build. The sound library (GeneralUser GS) is added by hand with its own license. It's opened from **Help → Open-source credits**, last in the FreeFORM Drill group, and the dev server serves it too. `credits.test.ts` checks every shipped package is credited, and CLAUDE.md says so for the next person adding a library.

## 2026-11-13 10:36 EST — MusicXML rehearsal tracks

- Jason asked for MusicXML and compressed MusicXML rehearsal tracks, with audio that follows the drill counts through repeats and endings. The playback details are Codex's choices, subject to Jason's review.
- FreeFORM already read the bar and tempo map from MusicXML. We considered adding a separate score converter, which would have to interpret repeats and tempo marks the same way as the count reader.
- The notes now use the same expanded bars and tempo map as the counts. The existing worker writes MIDI from that shared timing and renders it with the same instrument library. For rehearsal, it plays pitches, chords, ties, and standard drum-kit sounds with a steady note velocity. The tests compare rendered audio with the drill counts on both passes and in each ending.
- Chrome's AAC encoder and container added about 60 ms to the entrances in the test score. New rehearsal tracks use Opus in WebM where the browser can encode and play it, with WAV as the fallback. The saved Opus track's four entrances were within 14 ms of the expected counts.

## 2026-11-13 10:57 EST — Native MuseScore rehearsal tracks

- Jason asked for rehearsal tracks directly from `.mscz` files, with audio in sync through repeats and endings. The playback details are Codex's choices, subject to Jason's review.
- FreeFORM already used these files for counts. We considered an external MuseScore conversion step. The native reader now reads note pitches and ties as it builds the count map, and the existing browser renderer uses that same bar order and timing.
- For rehearsal, each staff uses its starting instrument with steady note velocity, and unpitched percussion uses a standard drum kit. A score saved in MuseScore 4.7.6 was checked against MuseScore's MIDI export. In Chrome, all four audio entrances through the repeat and both endings landed within 6 ms of the expected counts for both Opus and WAV.

## 2026-11-13 11:12 EST — Marching percussion for rehearsal tracks

- Jason asked for marching percussion that stays in sync through repeats and endings. The sound bank and mapping are Codex's choices, subject to Jason's review.
- The standard drum kit used different sounds for battery notes. We considered shipping the full MS Basic library. Instead, FreeFORM downloads a 1.4 MB subset when a rehearsal track uses marching snare, tenors, bass drums, or cymbals. It includes the older tenor and bass presets for scores using those key maps. The license and sample credits ship with the sounds.
- Identified marching parts use their battery presets. Other parts keep their usual sounds. Native MuseScore files can assign instruments by staff order when the part omits staff IDs. The renderer selects sounds without moving any notes. In Chrome, the four snare entrances from a MuseScore score and its MusicXML and MIDI exports landed within 4 ms of the expected counts.

## 2026-11-13 11:29 EST — Preview music sync

- Jason asked to keep the drill he mapped from the score and choose which holds to add. The preview and its wording are Codex's choices, subject to Jason's review.
- The app used to apply timing as soon as the score and recording were paired, add holds automatically, and fill blank measure labels. We considered a single switch for all holds.
- The preview shows the timing for each set and flags missing measures, mismatches, and gaps. Holds start unchecked and can be selected individually. Applying uses the previewed timing and adds only those holds. Existing movement lengths, set numbers, counts, and measure labels stay as written. New holds add counts to the timeline, and the preview shows the resulting arrival counts.

## 2026-11-13 11:42 EST — Independent Bézier handles on iPad

- Jason asked for independent handle edits with touch or Apple Pencil, a way back to smooth editing, and pinch zoom that leaves the shape in place. The control and its behavior are Codex's choices, subject to Jason's review.
- We considered using a long press on a handle. The Shape panel instead has an **Independent handles** toggle. Turning it off leaves the curve in place. The next drag of a round handle at a joint smooths that joint. Option-drag still moves a single handle.
- A second finger cancels an unfinished finger edit and starts the pinch. When a Pencil edit is underway, the pinch keeps the Pencil's work up to that point and stops the handle drag.

## 2026-11-13 13:40 EST — Logo on the guide pages

- Jason asked for the logo on the guide page (freeformdrill.org/guide/). The details below are Claude's choices, subject to Jason's review.
- The header's "FreeFORM Drill" text link is now the small logo, linking to the front page, in the same size and with the same light and dark versions as the front page header. We considered adding the logo beside the text, but the logo already says the name, and its alt text keeps it for screen readers.
- The student quickstart pages (students/ and es/students/) use the same page template, so they get the logo too. The Spanish page's logo links to the Spanish front page.
  
## 2026-11-13 12:17 EST — Preview earlier versions before restoring

- Jason asked to see the field and step through the sets of an earlier version before choosing whether to restore. The preview controls are Codex's choices, subject to Jason's review.
- The list used to offer Restore next to each timestamp. We considered opening the full editor temporarily. The list now opens a preview inside the same dialog, using the saved version's field, performers, props, and marks.
- Previous set, Next set, and the set menu browse the saved formations. Back to versions returns to the list. Restore keeps a copy of the current show before applying the previewed version as an undoable edit.

## 2026-11-13 15:27 EST — Backup due in Shows

- Jason asked for a **Backup due** label on each qualifying show, including closed shows. The label placement is Codex's choice, subject to Jason's review.
- The editor already tracks when each show first changed after its last file save. The library uses that timestamp and the editor's one-week rule. We considered using the library's most recent edit date, which would keep pushing the reminder back as a show is edited.
- **Later** still snoozes the field reminder for a day. The library label reports which shows need a file copy and clears on a file save. A new duplicate or a rename made while a show is closed starts tracking changes for that show.

## 2026-11-16 10:15 EST: Copy Side 1 → 2 copies step-offs and turning moves

- **Who:** Jason asked for the fix; the rules below are Claude's choices, *Jason can veto*.
- **Context:** Copy Side 1 → 2 copied spots, label sides, and follow-the-leader groups, but not delayed step-offs or turning moves (a PLAN follow-up since 2026-11-05). Side 2 marched straight with no warning, so a writer would only find out at rehearsal.
- **Options:** copy only what the copied side has and leave the other side's old settings; make the other side a true copy (its old step-offs and turns go); ask each time.
- **Decision:** A true copy, like the spots. Each partner takes its twin's step-off, or none if the twin has none. A turning group wholly on the copied side turns again as its partners, and the other side's old turning group for those performers goes. A turning group that crosses the 50 is left alone. An imported Pyware route is mirrored too, but only where it fits the partner's own two spots, so a partner who starts somewhere else marches straight instead of showing up in Review as a broken route.

## 2026-11-16 10:15 EST: Big shows drag smoothly (checks wait for the end of a drag)

- **Who:** Jason approved the work; the approach is Claude's, *Jason can veto*.
- **Context:** In a 250-performer, 40-set show, each step of a drag took about 160 ms from the mouse moving to the screen updating, with the CPU slowed 4× to stand in for a school Chromebook (about 6 frames a second). A profile showed the time going to work that didn't need to happen on every step: the timeline working out every move's biggest step, the autosave writing the whole show to storage, and Review and the close-call checks.
- **Options:** run the checks in a background worker; make each check faster; skip the checks during a drag and run them when it ends.
- **Decision:** Step sizes are kept per move until that move's two sets or the step limit change (like the close-call check already was). Review, the timeline's too-close warnings, **Move**'s too-close list, and the browser autosave use the "settled" show: a single edit comes through at once, but in a quick burst (a drag, a held arrow key) only the last one, 250 ms after things settle. Leaving the page in that moment saves the latest show. The same drag now takes about 40 ms a step (about 25 frames a second). A worker stays an option if bigger shows still need it.

## 2026-11-16 11:00 EST: A ? cheat sheet for keyboard shortcuts

- **Who:** Jason asked for it; the layout is Claude's choice, *Jason can veto*.
- **Context:** The shortcuts were only in the guide's table, which a Pyware switcher has to go looking for.
- **Options:** a dialog on **?**; a printable page; tooltips only.
- **Decision:** **?** (and **Help → Keyboard shortcuts**) opens one dialog with every shortcut, grouped (tools, selecting and moving, handles, playing, the field, the show). The list lives in one file, `src/ui/keyboardShortcuts.ts`; the guide's Keyboard shortcuts section uses the same groups, and a test fails if the two differ by a single row or if the shape keys stop matching the Shape menu.

## 2026-11-16 11:00 EST: Import OpenMarch .dots shows

- **Who:** Jason asked for it; how it reads the file and what comes over are Claude's choices, *Jason can veto*.
- **Context:** OpenMarch is a free, open-source drill program (AGPL). A director moving to FreeFORM Drill shouldn't have to re-enter a show. A .dots file is an SQLite database.
- **Clean-room:** Claude read OpenMarch's table and column names and how its fields, pages, and paths are laid out (facts about the file format, the same as the .3dj work), and wrote FreeFORM's reader from scratch. No OpenMarch code was copied, so FreeFORM stays MIT. Test files are built in the tests from FreeFORM's own table definitions; no OpenMarch show files are in the repo.
- **Options for reading SQLite:** ship sql.js (about 600 KB of WebAssembly, MIT); write a small read-only reader from SQLite's published file format.
- **Decision:** FreeFORM's own reader (`src/engine/sqlite.ts`, about 150 lines): no download for anyone who never imports, nothing new to credit, and it only reads tables. Its tests check it against real SQLite files made by Node's built-in SQLite (many rows, multi-page blobs, columns added later, damaged files). What comes over: pages as sets with OpenMarch's own names (0, 1, 1A, 2) so they match the director's OpenMarch printouts, counts (each page's beats up to the next page), measures, page notes, one section per OpenMarch section (split when a section uses two drill prefixes) with drill numbers and names, the field (a football field with the nearest of FreeFORM's hashes, or a floor of the same size), curved paths sampled count by count with even steps (kept only where they leave the straight line), and the show's recording, timed to the beats with OpenMarch's audio offset. Left out: midsets (OpenMarch's own playback doesn't use them yet), shapes, tags, colors, rotation, and the field picture.

## 2026-11-16 11:40 EST: Line up a band or studio recording with its score

- **Who:** Jason asked for it; how it works is Claude's choice, *Jason can veto*.
- **Context:** Pairing a score with a recording assumed the recording was made from the score, so a real band's or an arranger's recording drifted off the counts. The only other way was tapping every count (about 800 taps for a 7-minute show). Automatic beat finding agreed with the score only about half the time (see PLAN).
- **Options:** fully automatic alignment (matching the score to the recording's attacks with no taps); tap a few downbeats and trust the score's tempo between them; tap beat 1 of each bar, with the score placing the counts in between and each tap nudged onto the recording's attack.
- **Decision:** The last. **Line up the downbeats…** (in the preview and in **Music**) plays the recording while the director taps beat 1 of each bar: a quarter of the taps, and the easiest beat to feel. Taps can cover the whole piece or a stretch, and **Tap more bars…** adds to them (kept until the page is reloaded; the show file keeps only the resulting count timings, so the file format doesn't change). Each tap moves onto the strongest attack within 80 ms when one is clearly there, so tapping a little early or late doesn't matter. Between taps, counts follow the score (meter changes and odd bars come out right); before the first and after the last, they keep the pace of the nearest four tapped bars, as tapping counts keeps its last pace. The existing preview then shows the set timing and holds, and applies it.
- **Found on the way (Claude):** onsetStrength's frames run about 35 ms early: a sharp attack peaks when it's three-quarters of the way into the 1024-sample window. The line-up corrects for it. Also, **Tap counts…** had been opening behind the field (the Music menu sits inside the timeline's layer), so its Start button couldn't be clicked; it and the new tap screen now open over the whole page, as the preview does.

## 2026-11-16 13:10 EST: Fixes from a whole-repo audit

- **Who:** Jason asked for an audit and then for every finding to be fixed. He chose the six-month cleanup. The rest is Claude's call, *Jason can veto*.
- **Context:** An audit of the repo and the web service turned up one real data-loss risk, a capacity limit on publishing, untested service code, loose checks on show files, and some housekeeping.
- **Big shows and the autosave:** localStorage holds about 5 MB. A big show (a large band with many curved moves) can pass that, and when it did, the write failed and the *old* copy stayed, so a reload opened a stale show. Options: compare timestamps between localStorage and the library on every load; stop using localStorage for the show at all; take the old copy out when the new one doesn't fit. **Decision:** the last, as the smallest change. When the show doesn't fit, the old copy comes out, `freeform:autosave-id` names the show, and a reload (and the editor's performer preview) opens it from the library instead. The library copy is then kept at once, not 0.8 seconds later. The "not saved" note now shows only when the library itself fails, since that's the only time the work isn't safe.
- **Publishing capacity (Jason):** shows nobody opens or updates for six months are deleted, down from a year: a season fits, and the 1 GB free storage turns over twice as fast. Other options were a smaller per-show limit (12 MB) or both. Also (Claude): "last opened" is noted at most weekly instead of daily, saving KV writes, and the "couldn't store" message says the service may be out of room or past its daily limit, instead of "full for today."
- **Service tests (Claude):** `services/api/index.test.ts` runs the service's front door against a stand-in for Cloudflare: publishing, updating, and removing only with the right token, a token for one show not working on another, other sites turned away, the daily cleanup, and feedback.
- **Show-file checks (Claude):** ids that are built-in object names (`__proto__`, `constructor`, and the like) are turned away, and every "is this performer in the set" check looks only at the set's own entries. A crafted file could otherwise point a set's positions at the object itself. The checks moved from `show.ts` into `src/engine/showFile.ts`; `show.ts` still exports `parseShow`, so nothing that imports it changed.
- **Smaller fixes (Claude):** forgetting a show no longer deletes a recording another kept show uses when that show doesn't open (the ids are read from its raw text, and if a kept show isn't readable at all, nothing is deleted). Unpacking a share link or locked file stops at 40 MB, and a hosted file the server says is bigger isn't downloaded. The SQLite reader turns away a row claiming more bytes than the whole file. The SQLite test fixture builds its database in one transaction (it took 6 seconds and timed out on slower computers).
- **Housekeeping (Claude):** decisions from before November 10 moved, as written, to `docs/decisions/2026-10.md` and `docs/decisions/2026-11.md`; this file had reached 292 KB, and every session that reads it pays for that. On Jason's computer: merged local branches deleted, branch names already gone from GitHub pruned, and a stale git lock from November 4 and leftover temp objects removed.

## 2026-11-16 14:30 EST: FreeFORM never opens locked or encrypted Pyware files

- **Who:** Jason asked for it, after a Reddit commenter warned that `.3dj` files can be encrypted and importing them can cause legal trouble. How it's detected and the wording are Claude's choices, *Jason can veto*.
- **Context:** Pyware lets drill writers lock a show so a buyer needs a key to edit or print it, and newer Pyware versions may encrypt their files. FreeFORM's reader has never decrypted anything: Jason's 2008 to 2010 files are plain blocks. But a locked or encrypted file would have been called "damaged" or "not a Pyware file," which hides why and invites people to keep trying.
- **Options:** leave the messages as they were; try to read newer files' encryption (rejected: getting around a lock or encryption is what the DMCA's anti-circumvention rule is about, and locked drill is how drill writers get paid); detect files that look encrypted and say so plainly.
- **Decision:** The last. `looksScrambled` in `src/engine/pyware.ts` measures how random a file's first 64 KB looks. Jason's real files measure about 5 bits per byte; encrypted or compressed data is close to 8, and the cutoff is 7.5 (a zip header counts too). When a `.3dj` can't be read and looks scrambled, the director sees `LOCKED_MESSAGE`: it looks locked or encrypted, FreeFORM doesn't unlock or decrypt drill, ask the drill writer for an unlocked copy, or tell Jason which Pyware version saved your own show. The policy is stated in the guide and on the front page (English and Spanish).
- **Known limit:** no locked file has been seen yet. If Pyware's lock only sets a flag and leaves the data readable, FreeFORM would still import it. Once Jason has a locked file (or a Pyware 9 or newer one), check how the lock is stored and refuse it by its flag. The 9 zero bytes in the `PRPT` block at the top of Jason's files are one place to look, but that's a guess.

## 2026-11-17 07:21 EST: Triangle props

- **Who:** Jason asked for a triangle alongside the rectangle and the oval. How it's stored, drawn, and picked are Claude's choices, *Jason can veto*.
- **Context:** Props were a rectangle, or an oval when `round` was on (a **Round** checkbox). A third shape doesn't fit a checkbox.
- **Options for the file:** replace `round` with one `shape` field (cleaner, but every saved show and share link with an oval would need converting, and older copies of FreeFORM would misread new files); keep `round` and add `triangle: true`.
- **Decision:** The second. Ovals are saved exactly as before, so nothing old changes, and a copy of FreeFORM from before today opening a show with a triangle draws it as a rectangle rather than refusing the file. `parseShow` turns away a prop marked both `round` and `triangle`. In the sidebar, **Round** became a **Shape** menu: **Rectangle**, **Oval**, **Triangle**.
- **The shape (Claude):** an isosceles triangle that fills its **Wide** by **Deep** box: the flat side is the full width at the front, the point is at the back, and **Turned** points it anywhere else. It turns around the middle of its box, like the other shapes, so its center readout and arrow keys work the same. Its name sits at the triangle's centroid (a third of the way up from the flat side), where there's room for it, instead of up near the point.
- **Also (Claude):** the guide's Props screenshot was cut off by the save-status panel at the bottom of the sidebar (the **Round** row was half hidden). The screenshot script now scrolls the prop box clear of it, so the new **Shape** menu shows.

## 2026-11-17 09:11 EST: Triangles of any shape

- **Who:** Jason asked for triangles that aren't regular. How it works is Claude's choice, *Jason can veto*.
- **Context:** Triangle props were always isosceles, with the point in the middle of the width. Real platforms and wedges are often right triangles or lopsided.
- **Options:** a menu of kinds (even, right, lopsided); three side lengths; three corners dragged on the field; one setting for where the point sits along the width.
- **Decision:** The last. **Point** (shown for triangles, in steps from the left corner) slides the point anywhere from over the left corner to over the right. With the longest side as the flat side, the point always lands over that side, so this one number, with **Wide**, **Deep**, and **Turned**, reaches every triangle there is. The file stores it as `point`, a share of the width from 0 to 1 (missing means the middle, so this morning's triangles are unchanged); making the prop wider or narrower keeps the triangle's proportions. Switching away from **Triangle** drops it. `parseShow` turns away a `point` outside 0 to 1. The name sits at the triangle's centroid, which moves with the point.
- **Not done yet:** typing three side lengths (what a builder's drawing gives you) and having FreeFORM work out **Wide**, **Deep**, and **Point**. Easy to add if directors ask.

## 2026-11-17 09:20 EST: Props to exact measurements: three side lengths, and feet

- **Who:** Jason asked for another way to make props to specific lengths. What it is, and how it works, are Claude's choices, *Jason can veto*.
- **Context:** A triangle's **Wide**, **Deep**, and **Point** describe it, but a builder's drawing gives side lengths, in feet. Turning three sides into a height and a point position by hand is trigonometry nobody should have to do at rehearsal.
- **Options:** a separate "make a prop from measurements" dialog; side lengths as a second, always-live view of the same triangle; drawing corners on the field.
- **Decision:** For triangles, a **Sides** row (**Flat**, **Left**, **Right**) under **Point**. It shows the triangle's current sides and takes new ones: change one and the other two stay put, and **Wide**, **Deep**, and **Point** follow. Sides apply on Enter or leaving the box (not on every keystroke), since half-typed lengths usually aren't a triangle. If the sides can't make one, or the point would land past the end of the flat side, a note says why and the prop doesn't change. The math is `triangleSides` and `triangleFromSides` in `show.ts`, with tests (including a 3-4-5 right triangle).
- **Feet:** a **Sizes in** menu (steps or feet) at the top of the Props list switches every prop size box (**Wide**, **Deep**, **Point**, **Sides**) to feet, at 22.5 inches to the step, shown to two decimals. It's this computer's choice (`freeform:prop-units` in localStorage), not saved in the show: files and links always store steps, so nothing about the file format changes and a show looks the same everywhere.

## 2026-11-17 09:32 EST: Triangles are set by Side 1, Side 2, and Side 3

- **Who:** Jason found "Point," "Flat," "Left," and "Right" unclear and asked for side length 1, 2, and 3 instead. The details are Claude's choices, *Jason can veto*.
- **Context:** A triangle had two overlapping sets of boxes (**Wide**, **Deep**, **Point**, then **Flat**, **Left**, **Right**), and only worked when the longest side was the flat one.
- **Decision:** A triangle's box now shows only **Side lengths** **1**, **2**, and **3** (plus **Shape** and **Turned**, which moved up beside the name). **Wide**, **Deep**, and **Point** are gone for triangles; rectangles and ovals keep **Wide** and **Deep**. Any order works: side 1 always runs along the front until it's turned, and when the corner across from it leans out past an end of side 1, the triangle leans that way (the file's `point` can now be below 0 or past 1; `parseShow` checks the whole triangle is at most 200 steps across). A triangle's center is the middle of the box around it, so turning and the center readout behave like any other prop. While a triangle is picked, the field shows a small 1, 2, and 3 beside its sides, so the numbers in the sidebar have something to point at (not on printed charts).
- **Typing three new lengths (Claude):** entering new sides one box at a time often passes through lengths that aren't a triangle yet (16, then 28, then 16). Instead of refusing the middle one, the boxes keep what was typed, a note says why it isn't a triangle yet, and the prop changes once all three fit; **Put them back** drops the typed lengths.
- **Replaces** the Point box and the Flat/Left/Right row from earlier today (never released). This morning's `triangle` and `point` fields keep their meaning for any triangle saved since, so nothing breaks.

## 2026-11-17 09:40 EST: Prop sizes in inches instead of feet

- **Who:** Jason.
- **Decision:** **Sizes in** offers **steps** or **inches** (it was steps or feet). Inches are figured at 22.5 to the step and shown to two decimals; **Wide** and **Deep** step by 1 inch on the arrows. Still this computer's choice (`freeform:prop-units` is now `inches` or `steps`; a leftover `feet` from this morning's unreleased build reads as steps), and shows still store steps.

## 2026-11-17 11:55 EST: A docs checkup

- **Who:** Jason asked whether the README, the guide, and the other documents were current, then for everything found to be fixed. What counted as a fix is Claude's call, *Jason can veto*.
- **What was checked:** the tests that guard the docs (the README's code map, every guide picture used and present, the shortcut tables), every bold button name in the guide and README against the code, and every screenshot, retaken and compared with the one in the repo.
- **Fixed:**
  - The README's Props line now says what props can be (rectangles, ovals, or triangles from three side lengths, in steps or inches). It also mentions the **?** shortcut list and that FreeFORM never opens locked or encrypted Pyware drill, since that's a policy and not just a feature.
  - The Sections help in the sidebar still said to add a section "from Add Performer(s) (New section)." It now says **Add ▾**, **Create New Section**, which is what the menu says.
  - Screenshots: **coordinates** and **trace** still showed the old field menu (before **Football field** and **Hashes** were split), and **send-band** still had "FreeFORM" where the message now says "FreeFORM Drill." **Sections** and **roster** also needed retaking, because the Hashes row pushed their headings down and the crop stopped at the save-status panel. The script now scrolls the sidebar before taking those three (the same way it does for Props), and they show more rows than before. The other pictures didn't change apart from dates and rendering, so they were left alone.
  - This morning's prop entries had headings that didn't match when the work was done (one said 10:05 for work committed at 09:32), so the inches entry looked out of order. They now use the commit times from Jason's git history.
  - PLAN.md's first milestone listed performer icons, which were taken out on 2026-11-07.

## 2026-11-17 12:15 EST: Pyware 9 and newer files aren't supported

- **Who:** Jason decided, after the same Reddit commenter said Pyware 9 and newer encrypt their files. The wording is Claude's, *Jason can veto*.
- **Context:** PLAN.md had "Pyware import for current files" waiting on newer sample files, and the front page said newer files "may not come in cleanly yet," which suggested a fix was coming. If Pyware 9 and newer encrypt every file, reading them would mean decrypting them, which FreeFORM won't do (2026-11-16 entry). This comes secondhand from a Reddit comment; no Pyware 9 file has been tried yet.
- **Other options:** keep waiting for sample files; leave the docs vague.
- **Decision:** FreeFORM opens `.3dj` files from Pyware 8 and older, and says so on the front page (English and Spanish), in the guide, the README, and the locked-file message, which now names Pyware 9 and newer so a director with a current file knows it's the version, not something they did. The PLAN item is closed as won't-do. Next step on the plan: see whether Pyware exports anything in the open (a coordinate list, a spreadsheet) that FreeFORM could read instead.

## 2026-11-17 12:59 EST: Name sets by hand, and Renumber sets

- **Who:** Eli Williams asked through the feedback form ("I would love the ability to change set numbers"): he likes to write the end picture first and add sets where he needs them, without a pile of 1A, 1B, 2A. Jason asked for it to be built. The design is Claude's, *Jason can veto*.
- **Context:** Every set already had a name, but only FreeFORM chose it, and adding or deleting a set renumbered the rest automatically (`renumberSets`). A name typed by hand would have been undone by the next added set.
- **Other options:** (1) Mark each hand-named set and renumber only the others around it. Rejected: an automatic number can land on a typed one (a new 3 next to your 3), and the rules for stepping around them are hard to explain. (2) Only a **Renumber sets** button, no typing. Rejected: it doesn't let Eli call his closer 12 before sets 2 to 11 exist. (3) Make automatic numbering a setting. Rejected: one more thing to find; naming a set is already a clear signal.
- **Decision:** Clicking **Set N ▾** on the toolbar opens a small menu. **Name** and **Rename** change the set's name: trimmed, up to 8 characters (so it fits the toolbar, timeline, dot sheets, and phone), and never the same as another set's (ignoring capitals); a refused name says why in words. Naming any set by hand switches the show to hand naming (`setNaming: 'manual'` in the file, checked by `parseShow`): adding or deleting a set then leaves every other name alone, and a new set gets the next number if it's free (after 6 comes 7) or a sub-set name if it isn't (6A); past the end, the highest number plus one. **Renumber sets** names every set 1, 2, 3 in order, sub-sets included, and turns automatic numbering back on. Both are one Undo step.
- **Left for Jason:** imported Pyware and OpenMarch shows still open with automatic numbering (as before), so their set names change when a set is added. See PLAN.md.

## 2026-11-17 14:55 EST: Imported shows keep the writer's set names

- **Who:** Jason.
- **Context:** After hand naming came in (entry above), shows opened from Pyware (`.3dj`) and OpenMarch (`.dots`) still used automatic numbering, so adding or deleting a set renamed the writer's sets: OpenMarch's set 0 became 1, and a Pyware 4A could become 5. A director checking against the old charts expects the names to match.
- **Other options:** Keep automatic numbering for imports (the old behavior); or ask on every import.
- **Decision:** Both importers open shows as hand-named (`setNaming: 'manual'`), so set names stay as the writer had them when sets are added or deleted. **Renumber sets** still numbers them 1, 2, 3 if the director wants that. Shows imported before this change keep automatic numbering until a set is renamed.

## 2026-11-17 14:45 EST: Feedback through Resend, with a note back to the sender
- **Who:** Jason set up Resend for freeformdrill.org (sending only) and Gmail's **Send mail as** for feedback@, and asked for an automatic "we got it" note. How it's built is Claude's (*Jason can veto*).
- **Context:** The service emailed feedback from feedback@freeformdrill.org straight to Jason's Gmail. Once feedback@ became one of his Gmail sending addresses, Gmail filed those messages as sent by him, and because they were addressed to his Gmail, **Reply** picked his Gmail address, not feedback@. Email Routing's own sending only reaches verified addresses in the account, so it can't send anything to the person who wrote in.
- **Other options:** keep Email Routing for the message and use Resend only for the note (Reply keeps picking the wrong address); Cloudflare Email Sending (needs Workers Paid); echo the sender's message in the note (lets anyone use the form to send a stranger a message from freeformdrill.org); a Turnstile check on the form (worth adding if spam shows up; it touches both front pages and the editor).
- **Decision:** The message goes through Resend, from form@freeformdrill.org to feedback@freeformdrill.org, Reply-To the sender, so it arrives like any other mail to feedback@ and Gmail answers from feedback@. If Resend fails, it falls back to the old Email Routing send. A sender who gives an address gets one fixed note, signed "FreeFORM Drill" and in the language of the page they used, with nothing they typed in it, at most once a day per address (a hash of the address is kept in KV for a day; the address itself isn't). A failed note never fails the message. Each email has an idempotency key. New secret: `RESEND_API_KEY` (sending only, freeformdrill.org only). The front page's privacy section (English and Spanish) names Resend, the note, and the one-day hash.

## 2026-11-17 15:35 EST: Feedback goes to "the developer," not "Jason" or "me"
- **Who:** Jason chose to take his name and "me" out and approved "the developer"; Claude chose the Spanish wording (*Jason can veto*).
- **Context:** The feedback form said "Only Jason sees what you send" and "It goes straight to me." The same "straight to me" was on the recovery screen, the **Send feedback** tooltip, the front page, the guide, and the README.
- **Other options:** "I" and "me" throughout; "the FreeFORM Drill developer."
- **Decision:** All of them now say "the developer." The Spanish front page says "Le llega directo al desarrollador." The privacy section still speaks in the first person ("emails it to me"); it wasn't part of this change.

## 2026-11-17 15:50 EST: The sender's address leaves the feedback email's body
- **Who:** Jason chose this after a test (*his decision*).
- **Context:** Jason sent feedback from his UGA address and replied to it. Resend delivered the reply, but UGA's Microsoft 365 never put it in his mailbox or his quarantine. A fresh message from feedback@ with no quoted text arrived fine. The likely cause: the reply quoted the footer line "From: Jason <jatiller@uga.edu>", the recipient's own address inside an outside message, which Microsoft treats as impersonation. Many school districts use Microsoft 365, so real replies could vanish the same way.
- **Other options:** trim the quoted text by hand before every reply.
- **Decision:** The footer says "From: <name> (Reply goes to them)". The address is only in the Reply-To header, which Gmail shows in the To line when he replies. Messages with no address still say they can't be answered.

## 2026-11-17 16:00 EST: The automatic note says "the developer" too
- **Who:** Jason.
- **Context:** The form and front pages now say messages go to "the developer" (bfb843f), but the "we got your message" note still said "I read every one" and "I'll answer."
- **Decision:** The note says the developer reads every message and will answer from feedback@freeformdrill.org (Spanish: "el desarrollador"). It's still signed "FreeFORM Drill."

## 2026-11-18 14:05 EST: The front page leads with the logo and tagline
- **Who:** Jason asked for the README's logo and "Drill, without the bill." in place of the front page's heading. The details are Claude's (*Jason can veto*).
- **Context:** The front page's heading was the text "FreeFORM Drill: Drill, without the bill." The README opens with the full logo (dots and wordmark) and the tagline in italics under it.
- **Other options:** Keep the text heading and put the logo above it (says the name twice); put the tagline inside the heading (search engines and screen readers would read the slogan as the page's name).
- **Decision:** The heading is now the full logo (`logo.svg`, with `logo-light.svg` in light mode), centered, at most 440 pixels wide, with the alt text "FreeFORM Drill," so it's still the page's one heading. "Drill, without the bill." sits under it, centered and in italics, as a plain paragraph. The rest of the page stays left-aligned. The Spanish front page gets the same, with the tagline marked as English as before.
- **Follow-up (Jason):** The small logo is gone from the front pages' top bar, since the big one sits right under it, so the bar now holds only the links and **Open the editor**. The opening paragraph is no longer capped at 38em: it runs the full width of the page, like the sections and the editor screenshot below it. The guide and student pages keep the small logo.

## 2026-11-18 15:20 EST: "Open the editor" becomes "Start writing a show"
- **Who:** Jason asked to make the way in more obvious after a director on Facebook couldn't find "start new drill" and looked for an app in the App Store. The wording and details are Claude's (*Jason can veto*).
- **Context:** "Editor" is our word, not a band director's. She seems to have landed on the guide, whose only way into the app was a small text link in its header.
- **Other options:** "Start writing drill" (the word some directors use, but the app says "show" everywhere); "Start a new show" (sounds like it might wipe one you're working on); a shorter label in the front page's top bar only (two names for one button).
- **Decision:** Every link into the editor from the front page (top bar, hero, and footer) and the guide's header says **Start writing a show** (Spanish: **Empezar a escribir un show**). On the guide it's now a gold button at the right of the header, not a plain link. Under the front page's buttons, a line says it runs in the browser, so there's no App Store app and nothing to download (Spanish twin too). The guide's opening line says the same.

## 2026-11-18 21:45 EST: Phones point directors to a computer or an iPad
- **Who:** Jason approved; the wording is Claude's (*Jason can veto*).
- **Context:** The same director tried the site on her phone. The guide's new **Start writing a show** button and the front page's footer link sent her to the phone's performer view, which says "Open the show link your director sent you." She *is* the director, so it was a dead end. (Her desktop couldn't reach the site at all, likely a school web filter blocking a new domain; that's outside the code.)
- **Other options:** Let phones into the editor (it needs a bigger screen and a mouse or pencil); send phones from the guide to the sample show (the guide is built apart from the front page's sample link, and the front page already offers it).
- **Decision:** On a phone, the front page's footer link is hidden like its other editor buttons, and the guide's header shows "Write drill on a computer or an iPad" in place of the button. The phone's performer view, before a show is open, adds: "Writing drill? Open freeformdrill.org on a computer or an iPad. A phone only shows the drill the way performers see it." (Spanish too.) The guide's opening says the same.

## 2026-11-19 07:25 EST: The guide says what to do when a school filter blocks the site
- **Who:** Jason approved; the wording is Claude's (*Jason can veto*).
- **Context:** A director's desktop said "site can't be reached" in Edge and Chrome while the site was up, most likely a school web filter blocking a new domain.
- **Other options:** A note on the front page (a blocked director can't see it); a troubleshooting page of its own (one paragraph doesn't need a page).
- **Decision:** A short paragraph in the guide's "Before you start": the likely cause, try another network, and ask the technology department to allow freeformdrill.org. Jason is also asking the filter companies to categorize the site as Education.

## 2026-11-19 09:20 EST: A test for OpenMarch indoor floors in 24-inch steps
- **Who:** Jason asked for it after a real OpenMarch show (an indoor guard show on "Indoor 50x70 - 24-inch steps") opened and played correctly. The test's details are Claude's (*Jason can veto*).
- **Context:** The OpenMarch tests only used fields drawn in 8-to-5 steps, so nothing checked the conversion from a floor laid out in other step sizes. That conversion is what made the real show come out the right size.
- **Other options:** Put the real show in the repo as a test file (no: third-party show files stay out of the repo); test only the floor's size (would miss dots landing in the wrong place).
- **Decision:** `openmarch.test.ts` builds a made-up show on a 35 by 25 floor in 24-inch steps and checks that it becomes a 37.25 by 26.75 floor in 8-to-5 steps, that a dot on the 4 line and C line lands 4.27 and 9.07 of our steps from the center front, that one section with three drill prefixes splits in three, and that an unnamed performer numbered 0 comes in as B0. No app code changed.

## 2026-11-19 12:50 EST: Saving, recovery, and publishing fixes from an outside review
- **Who:** Jason asked for all the fixes from a ChatGPT review of the repository, in whatever order made sense. Claude checked each finding against the code first (all were real) and chose the order and details (*Jason can veto any of them*).
- **Context:** Six places where FreeFORM said work was safe, or phones were current, with more certainty than the code had. One was reproduced in a browser: opening **Shows…** deleted a saved draft with a podium and no performers, versions and all.
- **Decisions, in the order they were done:**
  1. **A save counts once it's written.** IndexedDB writes (`run` in `audioStore.ts`) resolve when their transaction commits, not when the request succeeds. A full disk can abort a transaction after its request has already succeeded, and that used to count as saved. *Other option:* leave it, since it needs a full disk (no: three lines, and every other fix rests on it).
  2. **Only the first visit's blank show is dropped.** It was any show opened and not yet changed, with no performers. Now a show is dropped only if it's the one this visit started with, unchanged, and blank by content (`isBlankShow`: no performers, props, recording, picture, music layout, notes, markup, or second set). *Other options:* never drop it (a first visit then fills **Shows…** with "Untitled show" each time someone tries the sample); check only the content (a director could lose a draft they reopened before changing it, if it ever counted as blank).
  3. **A failed save stops a switch.** **New**, **Open**, **Import…**, the sample, and links all go through one step (`leave`) that keeps the open show first. If the browser refuses, nothing opens yet, and a note over the field offers **Save a file, then continue**, **Continue without saving**, and **Stay here**. *Other options:* switch anyway and rely on the **Browser: not saved** status (what happened before: the latest edits were lost); block with no way past (a director with a full disk would be stuck).
  4. **Full backup and Import share one set of limits.** The limits stay 25 MB for a recording and 10 MB for a picture (Import's, which keep a file from another source from swamping the browser). `planBackup` checks the recording and picture before saving. Anything too big, or gone from this browser, is named, and the director chooses **Save the backup without it** or **Cancel**, so a backup that saves always opens. A too-big recording or picture also gets a line when it's added. *Other options:* raise the limits (a 100 MB WAV becomes a 133 MB text file to read in one go, which is slow and can fail on an iPad); refuse big recordings outright (they work fine in this browser, they just can't travel in a backup).
  5. **Removed music and pictures wait.** **Remove music** and removing a tracing picture no longer delete the file, and changing the picture gives the new one its own id, so Undo and earlier versions bring the old one back. Deleting a show no longer deletes its files either. Once a visit, `sweepFiles` deletes files nothing uses: no kept show, version, the open show, the autosave, or the phone view's own list in the same browser. A file goes only if it was also unused at the last sweep, so a file another tab has just stored is never caught. *Other options:* keep a count of who uses each file (every place that copies a show would have to keep it right); never delete (recordings are big, and browsers limit storage).
  6. **The two-tab warning works for big shows.** After each library save, a small `freeform:edited` note (which show, which tab) goes into localStorage. The other tab reads the show from the library when the note is about its show.
  7. **The save status says what the editor knows.** "Phones have revision 6" became "Revision 6 is the last one you sent out (published, or downloaded for you to post)", adding that a phone that hasn't been online since may have an older one. Downloading a locked file still raises the revision, since that file carries the number. *Other option:* track "prepared" and "published" separately (a new field in the show for a wording problem).
  8. **Docs.** The guide's recovery paragraph claimed a student link brings back "names and music included". A **Send this version** link has no names, and the music comes only if it was published with it. That paragraph is now a table of what each kind of copy carries. The band message says "your name or your drill number (like B5)" and to check for **Ready offline** before rehearsal, and both student guides say the same. The Node version is "22.12 or later on the 22 line, or 24 or later" (the build tools refuse 22.0 to 22.11), with an `engines` field in `package.json`, `npm ci`, and `npm run preview`.
  9. **Browser journeys.** `scripts/journeys.mjs` runs against the production build, in fresh browser profiles, after the screenshots in the deploy workflow. Each of the four journeys fails on the old code where it should. Writing it turned up one more thing: offline, the service worker missed its own cached files when the server sends "Vary: Origin" (`vite preview` does). It now matches with `ignoreVary`, which is safe because built files have content hashes in their names. *Other option:* run on pull requests too (Jason pushes to main, so it would rarely run).
- **Not done (ideas in PLAN.md):** "What changed for me?" on the phone, **Jump to set**, printing only changed sets, and an import summary. Also not done: the phone view still deletes a recording it no longer uses right away, which could take one the editor uses if a director opens their own link in the same browser.

## 2026-11-19 13:30 EST: "What changed for you" and Jump to, on the phone
- **Who:** Jason asked for both (they came from the outside review). The details are Claude's (*Jason can veto*).
- **Context:** Revision numbers tell a student *which* copy they have, but not what to relearn. And in a long show, getting to "12B" meant scrolling **My dots**.
- **Decisions:**
  - When a newer copy of a show replaces the one on a phone, FreeFORM compares the two for the performer using it (`src/perform/changes.ts`). Sets are matched by their ids, so renaming or renumbering a set isn't a change. A changed set is named with what changed: **your spot**, **its counts**, **how you get there** (same spots and counts, but a different route count by count: a step-off, a path, a follow-the-leader), **your notes**, **the ensemble notes**, or **a new set**. Sets taken out are listed too. A moved spot doesn't also count as "how you get there", since the route follows the spot.
  - It's kept with the show on the phone until the student taps **Got it**, so an update that arrived in the background is still explained at rehearsal. Two updates before they look are merged into one list.
  - It shows in three places: the line at the top ("Updated to revision 7. Your part changed in sets 8 and 9. See My dots."), a box at the top of **My dots** with a button per set, and **Changed:** in words plus a dashed outline on each changed card (never color alone). Staff (whole band) get the line, listing the sets that changed for anyone.
  - **Jump to** is a plain set picker at the top of **My dots**, each choice with its measures ("Set 12B · m. 45–52"). A phone's own picker is big, scrolls fast, and works with VoiceOver. The card goes to the top of the list.
- **Other options:** compare by set name or position (renaming or adding a set would mark everything after it changed); flag every set where *anyone* changed for performers too (a trumpet doesn't need to relearn the guard's move); type a set name or measure to jump (a keyboard on a phone outdoors is slower than a picker); put **Jump to** on the field too (the set buttons under the field already scroll; it can follow if students ask).

## 2026-11-19 13:30 EST: Got it stands out
- **Who:** Jason asked for a more obvious **Got it** in the phone's "What changed for you" box. The styling is Claude's (*Jason can veto*).
- **Context:** It looked like the set buttons above it, so a student could miss it, and the box (and the dashed outline on changed cards) stays until it's tapped.
- **Other options:** gold, like a pressed button (gold already means "on" or "the set you're on" on the phone); move it to the top of the box (students should see what changed before clearing it).
- **Decision:** **Got it** is the box's one main button: the green of other main buttons, the full width of the box, taller (48 px), and bold. It stays at the bottom.

## 2026-11-19 14:05 EST: Print only what changed, and a summary after an import
- **Who:** Jason asked for both (from the outside review). The details are Claude's (*Jason can veto*).
- **Print, Only what changed since:**
  - **Compared with what:** the copy last sent to phones, kept each time the show is published or a locked file is downloaded (in the versions store, under time -1, outside the range versions are listed and pruned by), or any of the show's earlier versions. *Other options:* only the published copy (nothing to compare with until the next publish, and no way to print "since Tuesday's rehearsal"); store it in the show file (files would grow by a whole copy of the show).
  - **What prints:** drill charts for every set that changed in any way (a spot, the counts, a route, a note, a new set). Dot sheets only for performers whose own card changed (a new set, the counts, their spot, route, or notes), with just those sets on the card. An ensemble note alone doesn't reprint dot sheets, since cards don't carry it. A performer added since then gets every set. It uses the same comparison as the phones' "What changed for you" (`changedForPrint` in `src/perform/changes.ts`), now one pass over the counts for the whole band.
  - The paper says "changes since rev 6" next to the revision.
- **Import summary:** after a Pyware or OpenMarch import, a dialog says what came in (performers, sections and names, sets and counts, measures, routes, the recording, props) and what to check. The importers now report what they worked out or left behind: Pyware's follow-the-leaders rebuilt from straight lines (by set); OpenMarch's marchers with no spot in the first set (placed at the center), spots carried over from the page before, curved routes in moves too long to keep, a recording that couldn't be timed, and things in the file it doesn't read, named only when a director would recognize them (midsets, shapes, tags, section colors, props; OpenMarch's own history tables are left out). Then what Review finds, by kind, with **Go to the first problem** and **Open Review**. *Other options:* a notice over the field (too much to say in one line); list every raw table name FreeFORM skips (noise a director can't act on); skip the summary when nothing needs checking (the "what came in" half still answers "did it all come over?").

## 2026-11-19 14:15 EST: Radio buttons in the house style
- **Who:** Jason asked that the Print dialog's radio buttons match the established style. Applying it to every radio button is Claude's call (*Jason can veto*).
- **Context:** Checkboxes were already styled (a dark box that turns gold with a dark check), but radio buttons were still the browser's own blue, so the Print dialog mixed the two looks.
- **Other options:** style only the Print dialog's radios (the shape menu's **Even** / **Every** would still be blue); use `accent-color` (it tints the browser's own control, which still looks different from the checkboxes and varies by browser).
- **Decision:** Every radio button (Print, and the shape menu's spacing) is the same dark box as the checkboxes, round, turning gold with a dark dot in the middle when chosen, so the dot says it, not just the color. Same size, hover, and disabled look as the checkboxes. Screenshots that show them were retaken.

## 2026-11-19 14:20 EST: Radio buttons in the logo's green, with a white dot
- **Who:** Jason: radio buttons in the green of the dot in the light FreeFORM Drill logo (#357842), with a white dot to show the one chosen. The rest is Claude's (*Jason can veto*).
- **Context:** An hour earlier they'd been made gold like the checkboxes. In light mode, gold on the pale page was soft (about 1.3:1).
- **Decision:** An unchosen radio button is a green ring around the usual box (dark, or white in light mode). A chosen one is filled green with a white dot in the middle. The green is the palette's `turf` (already the logo's and the field's green), the same in both modes, and the white is a new palette color, `on-turf`. `palette.test.ts` checks the white dot on green (5.4:1) and the ring against its box (3:1 in dark mode, 5.4:1 in light). Checkboxes stay gold.
- **Other options:** fill every radio button green, chosen or not (the dot would be the only difference); a lighter green in dark mode so the ring stands out more against the dark dialog (about 2.8:1 there) (not the logo's green).

## 2026-11-19 14:25 EST: Radio buttons gold in dark mode, green in light mode
- **Who:** Jason: in dark mode, radio buttons go back to gold, as before; light mode keeps the logo's green with a white dot.
- **Decision:** Dark mode: a dark box with a gray-green border that turns gold with a dark dot when chosen, like the checkboxes. Light mode: a green ring, filled green (`turf`) with a white dot (`on-turf`) when chosen. `palette.test.ts` checks the light-mode pair; dark mode's dot is the pressed toggles' `on-gold` on `gold-fill`, already checked. This replaces the 14:20 entry's "the same in both modes".

## 2026-11-19 14:30 EST: Light-mode checkboxes match the light-mode radio buttons
- **Who:** Jason: checkboxes stay as they are in dark mode, and in light mode turn green with a white check, to match the light-mode radio buttons. The empty box's green border is Claude's, to match the radio buttons' green ring (*Jason can veto*).
- **Decision:** In light mode a checkbox has a green (`turf`) border, and when checked it fills green with a white check (the `on-turf` white; the same goes for the "some" dash). Hover is still gold. Dark mode is unchanged: a dark box that turns gold with a dark check. The guide's screenshots are all in dark mode, so none change.

## 2026-11-19 14:35 EST: White and black join the official palette
- **Who:** Jason asked to add black and white to FreeFORM's official palette if they weren't there. The details are Claude's (*Jason can veto*).
- **Context:** They were only in `FIELD`, the field's canvas ink, with no CSS variables and no place in the brand colors. Today's light-mode checkboxes and radio buttons needed a white, so it had been added as `on-turf`. Print drew with loose `'#000'` and `'#fff'`.
- **Decision:** `white` (#ffffff) and `black` (#000000) are in `PALETTE` and `LIGHT`, the same in both modes, with `--white` and `--black` CSS variables in the editor and both front pages. `on-turf` is gone: the light-mode dot and check use the palette's white. `FIELD.white` and `FIELD.black` now point at the palette's, and Print draws with them instead of loose values. The brand colors table (`brand/README.md`) lists both, and CLAUDE.md's palette rule mentions them. No colors on screen or paper changed.
- **Other options:** keep a separate `on-turf` name for "white on green" (two names for one color); leave black out until something on screen uses it (it already inks every printed page).

## 2026-11-19 15:00 EST: Menus hang from their buttons; "White floor" on a court or floor
- **Who:** Jason found both (the Layout menu floated away from its button, and "Green field" made no sense on a basketball court or custom floor). The fixes are Claude's (*Jason can veto*).
- **Menus:** a menu near the right edge was pushed left as if every menu were as wide as the widest (340 px), so a narrow one like **Layout** floated well left of its button. Now each menu is measured: it opens under its button's left edge, and if that would run off the window, it lines up with the button's right edge instead, so it always hangs from its button.
- **White floor:** on a basketball court or a custom floor, **Layout** offers **White floor** and **Colored floor** in place of **White field** and **Green field** (the same setting: white with black lines, or the floor's own color). The phone's button says **White floor** there too (Spanish: **Piso blanco**). *Other options:* hide the choice for floors (some directors want white on a floor too); "Wood floor" (a tarp or gym floor isn't always wood).

## 2026-11-21 16:15 EST: Use the logo files as they are
- **Who:** Jason.
- **Context:** A UI mockup typed out a look-alike of the FreeFORM Drill wordmark instead of using the real logo file.
- **Other options:** none; Jason asked for the rule.
- **Decision:** A new house rule in CLAUDE.md: the logo always comes from the files in `public/` and `brand/`, unchanged, and is recreated or restyled only when Jason specifically asks.

## 2026-11-21 17:30 EST: A simpler screen, editor and phone
- **Who:** Jason, after a Reddit comment ("it loves putting explainers and • • • all over the place"), a review by Claude and one by ChatGPT, and a mockup he went over piece by piece. The details marked *(Claude)* are Claude's (*Jason can veto*).
- **Context:** The editor had three rows of bars, nine file buttons at the top of the sidebar, seven grayed-out tools with nothing picked, three always-on instructions, and dot separators everywhere. The phone listed every set at once.
- **Decision, editor:**
  - The show's name is a menu: **My shows…**, **New show…**, **Import…**, **Show settings…**, Save, Save As, Full backup, and **Get a show back…**, with the save status in a word or two beside the name (**✓ Saved**, **Unsaved changes**, **Phones behind**, **⚠ Not saved**; the menu has the rest). **Share…** sits by **Review**; **Print…** and **Video…** are under **Export**.
  - **Show settings…** holds the show's name, field, hashes, and letters or dots.
  - One tool row. **Select** and **Add Performer** stay put; the rest follows what's picked. **Add Performer** always adds performers (it no longer turns into Add Set or Add Prop).
  - The sidebar follows the selection: picked performers first, then the set (name, counts, measures, notes, **Delete set**).
  - The timeline shows "16 counts, m. 1–4" and the biggest step on every move ("Max 6.5-to-5"), with ⚠ only when it's too big. **+ Set** is on the timeline.
  - No pan-and-zoom hint (it's on the Keyboard shortcuts page) and no always-on selection instructions. The notes box's explanation is its placeholder.
  - A blank show offers **Enter section counts** (new: rows of up to 8 on the front hash, 2 steps apart, centered on the 50), **Import a roster**, or **Or place them one at a time**, then **Open the sample show** or **Import drill…**.
- **Decision, phone:**
  - **My dots** shows one set at a time: the set buttons, a card with **Set N ▾** (the phone's own picker, listing just the set names, with "Set" on the button), and **‹ Previous set**, **All sets**, **Next set ›** pinned to the bottom so they never move. **All sets** is the old list.
  - The step reads "Step: 10.4-to-5, moving forward", with ⚠ only when it's too big.
  - **Field** is always laid out sideways. On an upright phone it's drawn a quarter turn round, so turning the phone reads it, rotation lock or not *(Claude: a web page can't turn the phone)*.
  - The view switch says **Director view** and **My view** (it said From the press box and Facing the front).
  - Sliders use the palette: a gold thumb with a dark edge, and the track fills with gold (the dark field green on a light page) up to it.
- **Other options:** ChatGPT's mockup (a cream look, a panel that changes completely with the selection); keeping two tool rows (Jason had asked for two when one scrolling row hid tools; with only the tools for what's picked, one row fits a 1440-wide window, *Claude*); a "Turn your phone sideways" message instead of drawing the field turned.
- **Left for later *(Claude)*:** keeping the step format "6.5-to-5" (the mockup said "6.5 to 5"; the app, print, and Spanish all use the hyphens); the Loop panel stays at the top rather than beside the controls; the phone's More menu (Click, White field, Follow my dot) wasn't built, since those still fit; the field's **Written on** menu left the blank-show note (it's in **Show settings…**).

## 2026-11-21 19:20 EST: Shubreet Kaur's feedback
- **Who:** Shubreet Kaur asked for these through the feedback form. Jason chose how set colors work (the writer picks one). The rest of the details are Claude's (*Jason can veto*).
- **Exact step size:** clicking one performer shows "Move into set 3: 8.3-to-5, 16 counts" under their coordinate in the sidebar, for every move (a delayed step-off says "12 of 16 counts"; a hold says so). Warnings are in words too (⚠ a big step, ⚠ over the step limit). *Other options:* on the field beside the dot (crowded); only in a hover readout (gone on a touch screen).
- **Half time:** a **Half time** line under it, on every move, with the same warning tiers: an 8-to-5 move reads "Half time: 4-to-5". Shubreet wants it to judge how big a move will look, not only for tiny steps. Phones show it too, under the step, as "Half time: 4-to-5" (Spanish: "Medio tiempo"), with ⚠ when it's past the limit (Jason, 19:46: students should see it; Claude had first left it editor-only). *Other options:* a "half time" mark per move that changes the phone's step and the warnings (a bigger feature; worth doing if writers want to tell students "half time" in the drill itself); showing half time only for steps of 12-to-5 or smaller.
- **Rotate around a performer:** the bug was that **Around** in **Rotate & Scale** only reached the ↺ ↻ and Expand/Contract buttons. The knob and corners on the field always used the center. Now they use the same choice, with a blue cross on the pivot performer and "around T1" in the readout. The choice is kept while those performers stay selected.
- **Closest dot:** a checkbox in **Shape**, for every shape, not just the circle. On, each performer takes the spot nearest where they stand in this set (least total distance from there), and it deals the spots again as the handles move. Off (the default, as before), spots go by the shortest move from the set before. It stays on for the visit. *Other options:* a circle-only button; making it the default (it can cross paths in the move, which the old default never does).
- **Set colors:** a row of six named colors in **Set N ▾** (Blue, Purple, Pink, Orange, Teal, Gray, or No color), saved with the set. A stripe along the bottom of the set's timeline button and the top of the move into it, with the color's name in the tooltip and the button's spoken name. Each color also has its own shape before the set's name, on the move, and in the menu (Blue ●, Purple ▲, Pink ✚, Orange ■, Teal ◆, Gray ★), so a colored set stands out, and the colors tell apart, without seeing color (Jason, 19:46). *Other options (Claude):* one shared mark for every colored set (it says "special" but not which color); stripe patterns (solid, dashed, dotted), which are hard to tell apart at 3 or 4 px. No red, yellow, gold, or green, which already mean warnings, selection, and done. A shade per mode, each at least 3:1 on every panel color (`SET_COLORS` in palette.ts, tested). Editor only: phones and printouts don't show them. *Other options (Jason):* phones and chart headers too; automatic colors by movement.
- **Notes on the phone's Field screen:** the set's **My notes** and **Ensemble** notes show under the one-line readout, in the side column, so the field never changes size.
- **Movement names:** Shubreet said the movement labels on the timeline were covered by the audio track. The waveform was drawn over them; now the names are drawn on top of it.

## 2026-11-21 21:15 EST: Flip front to back in place
- **Who:** Jason asked for a horizontal mirror and chose "in place." The details are Claude's (*Jason can veto*).
- **Context:** **Flip front ↔ back** already flipped across the middle of the field, so a form near the front sideline landed near the back sideline. Drill writers also want to turn a form over where it stands, like an arc opening to the back that should open to the front.
- **Other options:** copy front → back (like Copy Side 1 → 2); flipping across the center of mass instead of the middle of the box.
- **Decision:** **Mirror → Flip front ↔ back in place**, shown when 2 or more performers are selected. It flips across the middle of the selection's box (halfway between the frontmost and backmost performer), so the form keeps the same space on the field. Pinned label sides and follow-the-leader turns flip with it, the same as the other flips.
- **Left ↔ right in place (Jason, 21:12):** a matching **Flip left ↔ right in place**, across the middle of the selection's box side to side, so a form on Side 1 stays on Side 1.

## 2026-11-22 17:30 EST: Pyware 10 files open, and "Pyware 9 and newer encrypt" comes out of the docs
- **Who:** Jason asked for it after Shubreet Kaur sent two of her Pyware 10 shows for testing ("Rain" and "Coloring Book," kept in the git-ignored `Examples_Drill/`). The reading of the format and the choices below are Claude's (*Jason can veto*).
- **Context:** On 2026-11-16 and 11-17, because a Reddit comment said Pyware 9 and newer encrypt their files, FreeFORM's docs, front page, and locked-file message said those files can't be opened, and the PLAN item was closed as won't-do. Shubreet's files say otherwise. A `.3dz` is an ordinary zip with no password: the `.3dj`, the recording (`.ogg`), uniform and prop pictures, and a `package.ini`. The `.3dj` inside starts with `3DJV` like Jason's 2008 files and measures about 4.9 bits per byte (encrypted data is close to 8), so it's plain blocks. Reading it is reading a file format, the same as Jason's older files. Nothing is unlocked or decrypted, so the 2026-11-16 rule still holds and isn't touched. A locked Pyware 10 show hasn't been seen yet; if its drill is scrambled, `looksScrambled` still catches it.
- **How it was worked out (clean-room, behavior only):** by walking the two files' blocks and checking each guess against what the shows are known to hold: Shubreet's set notes ("Hold," "Follow the leader," "halftime march"), her measure titles, and step sizes that come out whole (holds move 0 steps). No Pyware code. The layout is documented at the top of `src/engine/pyware.ts`. Short version: performers are in `CST6`; the sets are one table, `PTB6` (the count each set falls on, its title, its note, a sub-set flag); `PTBC` and `PTBT` hold each set's color and tempo; the `PAGE`s are still one per count; `SYNC` is the recording's name and the second each count falls on.
- **Decisions inside it:**
  - **Set names** are Pyware's own: 1, 2, 3, with 3A for a sub-set. The flag was read from Coloring Book, where set 4 is marked and the next set's note says "ignoring the subset." `PTBT` looked like names at first, but it holds tempos (96, 88, 80, 70), so it isn't read.
  - **Measures** come from the set's title. "A, 3 - 6" gives measures 3–6. When the title has more than measures (a rehearsal letter), the whole title stays, as typed, at the top of the set's note, so nothing is lost. *Other options:* a rehearsal-letter field (FreeFORM has none); dropping the letter.
  - **Set colors** come in as the nearest FreeFORM set color by hue. FreeFORM keeps red, yellow, and green for warnings, selection, and done, so red becomes Pink, yellow Orange, and green Teal, and the import summary says so. Shubreet colors her holds red. *Other options:* leave colors out; add a red set color (rejected: it would collide with the warning color).
  - **Sections:** Pyware 10 files carry no 3D figure names, so sections are named from Jason's letter scheme. Shubreet's letters differ (her C is probably clarinet, not cymbals), so whenever a file has no figures, the summary lists the guesses and says to rename any that are wrong. This note now shows for Jason's figure-less older files too. Letters outside the scheme stay "Symbol M."
  - **The recording:** opening a `.3dz` brings its recording, timed to the counts from `SYNC`, the same way an OpenMarch file's does. Opening a bare `.3dj` that was synced gets a note to open the `.3dz` instead. Pyware 10 saves Ogg, which Chrome, Edge, and Firefox play; the summary says to use one of those if Safari or an iPad won't.
  - **Left out for now:** props (`PRP7`/`PRPM`; the summary says the file has props), and performer names (`CST6` has five more strings per performer, all empty in both files, so which one is the name is unknown).
- **The docs:** the front page (English and Spanish), the guide, the README, and `LOCKED_MESSAGE` no longer say Pyware 9 and newer encrypt their files. They say what's been tested (Pyware 8 and older, and Pyware 10), that locked or encrypted shows still aren't opened, and to say which Pyware version saved a file that won't open. The 2026-11-17 PLAN item is reopened and marked done.
- **Code:** the zip reader moved out of `musicxml.ts` into `src/engine/zip.ts` (bytes, for the recording; it refuses password-protected entries and anything over 200 MB unpacked). **Import…** takes `.3dz`.

## 2026-11-22 17:25 EST: Drill writers' own section letters from the start, one section per letter
- **Who:** Jason asked for it: writers shouldn't be pushed into his letters (A for Alto Sax, K for Clarinet), and a letter can only belong to one section. Jason chose both places to set letters (New show and Enter section counts) and that older files with a shared letter open flagged until fixed. The rest is Claude's (*Jason can veto*).
- **Context:** Letters could already be changed after a show existed (**Sections** in the sidebar), and **Starting list → Use this list for new shows** saved a list, but it was tucked away. New show and Enter section counts used whatever list was saved without showing it. Two sections sharing a letter only got a red warning; nothing stopped it.
- **Other options (Jason's):** letters only in New show, or only in Enter section counts; for older files, give the second section a free letter on open, or refuse the file.
- **Decision:**
  - **New show…** gets a **Sections** list: letter, name, and **×** per row, **+ Section**, and **FreeFORM's list**. It starts from the browser's starting list. **Start the show** waits until every row has a name and a letter of its own, and each problem is said in words under its row (not by the red border alone).
  - **Enter section counts** gets letter and name boxes beside each count, with the same rule; **Place them** waits for it. The changes and the placing are one Undo step.
  - **Remembered (Claude):** the list used in New show, or changed in Enter section counts, becomes the starting list for the next new show, so a writer sets their letters once. Choosing FreeFORM's list clears the saved list. The sidebar's **Starting list** menu still works. *Other option:* a "remember this list" checkbox (one more thing to find).
  - **One section per letter, everywhere:** `letterProblem` in show.ts is the one rule (capitals don't matter; up to 3 characters, as before). In the sidebar, a taken or empty letter changes nothing, says which section has it, suggests a spare letter for swapping two, and the box goes back when you leave it. **Create New Section**'s **Add** waits for a free letter. A saved starting list with a letter used twice is ignored.
  - **Older files:** they open as they are. Shared letters stay flagged in red in **Sections**, and **Review** lists them ("Same letter"), with the sections' performers selected, until one gets its own letter. Show files aren't refused for it.
  - **Pyware (Claude):** when a Pyware file doesn't say which instrument a symbol is, the section is named from the writer's own starting list (their C is their Clarinet) before FreeFORM's letters. The import summary says which list it used.
- **Docs:** the guide (Set up a new show, Sections, Add performers, Review, and Pyware import), the README feature list and code map, and a new screenshot, `section-counts.png`; `new-show.png` retaken.

## 2026-11-22 18:05 EST: The top bar's save words are a button when something needs saving
- **Who:** Jason asked for it: "Unsaved changes" looks like a link, so clicking it should save. What "Phones behind" and "⚠ Not saved" do is Claude's (*Jason can veto*).
- **Context:** The words beside the show's name had a yellow dotted underline when something wasn't saved, which reads as a link, but clicking did nothing. Saving was two clicks away in the show menu (or ⌘S).
- **Other options:** open the show menu instead of saving; make only "Unsaved changes" clickable.
- **Decision:** When there's something to fix, the words are a button styled to look exactly as before (no box, same size, so the top bar's height doesn't change). **Unsaved changes** and **⚠ Not saved** do the same as **Save** (⌘S): the first time it asks where, then it saves to that same file. **Phones behind** opens **Publish update…** (Claude: it has the same underline, so it should do something too). **✓ Saved** stays plain text. The tooltip says what the click does. `saveStatus` returns the action (`fix`), with a test.

## 2026-11-23 17:30 EST: The Apple Pencil holds to pick up a set on the timeline, like a finger
- **Who:** Jason chose it, from Blake's report on his iPad: moving sets on the timeline with the Pencil was too easy, so taps changed the counts.
- **Context:** A finger had to hold a set button for 0.4 seconds before the set lifted. The Pencil reports itself as a pen, not a touch, so it got the mouse rule instead: the set moved after 4 pixels. A Pencil tip drifts that much on a tap, and the move rounds to the nearest count, so tapping a set to go to it could shift it a count.
- **Other options:** keep Pencil drags instant with a bigger dead zone (about 12 pixels) before a set moves; a slow, careful wobble could still move it.
- **Decision:** The Pencil uses the finger rule on the set buttons: tap to go to a set, swipe to scroll, touch and hold until it lifts, then drag to move it. The mouse is unchanged. The guide's touch section says it works the same with a finger or a Pencil.

## 2026-11-29 10:40 EST: Tempo changes at a set
- **Who:** Dale Hallerberg asked through the feedback form (2026-11-28). Jason chose that a set's tempo starts with the move out of it, and that the Tempo box sets only the opening tempo. The rest is Claude's (*Jason can veto*).
- **Context:** Playback, the click, videos, and phones had one tempo for the whole show. A show's tempo changes came only from a score or a recording.
- **Other options:** the tempo on the move into a set, like **Counts** and **Measures** (Claude's suggestion); the Tempo box scaling the whole show, written changes included, so a director could rehearse everything slower (Claude's suggestion).
- **Decision:** Each set has a **Tempo** in the sidebar, next to **Measures**: a new tempo from the move out of that set until another set changes it. Blank is no change, and the box shows the tempo that carries on, grayed out; **×** takes it away. Tempos are whole numbers, 20 to 300, checked in `parseShow`.
  - **Saved with the show (Claude):** the Tempo box is the show's opening tempo (`show.tempo`), not just a setting in the browser, so phones start there and the later changes make sense against it. It counts as a drill change for "changed since the last publish," since phones play it.
  - **One clock (Claude):** `tempoMap` turns the tempos into the second each count falls on, the same shape as a recording's tapped counts, so playback, the click, videos, and the phone's count-in read it the way they read the music. With the recording, the music still sets the pace.
  - **Phones (Claude):** the **bpm** box changes only the opening tempo on that phone, to match the editor.
  - **Not yet (Claude):** Pyware's own per-set tempos (`PTBT`) aren't read on import, since it isn't known yet whether Pyware means the move into a set or out of it.

## 2026-11-29 10:40 EST: Change a section's size from the Sections list
- **Who:** Dale Hallerberg asked through the feedback form (2026-11-28). Jason chose that a smaller number asks which players go. The rest is Claude's (*Jason can veto*).
- **Context:** **Enter section counts** works only on a blank show. After that, players were added one at a time with **Add Performer** and removed with **Delete**.
- **Other options:** a smaller number removes the highest numbers after a check (Claude's suggestion).
- **Decision:** The count on each row of **Sections** is a box. A bigger number adds players with the next numbers, waiting in a row on the front sideline in every set (2 steps in, 2 steps apart, outward from the 50, skipping spots anyone uses in any set; more rows behind if needed), and picks them so they can be dragged into place (Claude). A smaller number opens a note under the section: pick that many of its players on the field, and **Remove** (named with their labels once the right number is picked) takes them out, drill and all. One Undo brings them back. The box is narrow so the row still fits on one line; the section name gives up a little room.

## 2026-11-29 11:30 EST: Tempo changes show on the timeline; none on paper
- **Who:** Jason asked for the timeline, and decided there's no tempo on dot sheets or drill charts. The wording is Claude's (*Jason can veto*).
- **Context:** The only way to find a show's tempo changes was to click through the sets.
- **Other options:** "♩ = 132" (a band director's usual way to write it; in the screenshots' Chrome the ♩ came from a fallback font and left a gap, so it read worse); a mark on the set button.
- **Decision:** The move where a new tempo starts adds ", tempo = 132" to its counts and measures, in the same line, so the timeline's height doesn't change; its tooltip says which set it starts from. The sample show (not the practice show) speeds up to 132 from set 3, so there's one to see. Paper gets no tempo: it's on the score, and staff know it from there.

## 2026-11-29 11:30 EST: The screenshot script closes each shot's browser windows
- **Who:** Claude (*Jason can veto*).
- **Context:** A full run (`node scripts/screenshots.mjs`) stopped at the print shots with a timeout, so nothing after them was retaken; each shot ran fine alone. Every shot opened a new browser context and none were closed.
- **Decision:** The script closes each shot's contexts when the shot finishes. A full run now completes. Shots retaken with it that had gone stale: phone-field and phone-loop (the phone's newer layout).

## 2026-11-29 11:50 EST: Pyware's tempos come in on the same sets, and the music wins
- **Who:** Jason. (A first answer, minutes earlier, was not to import them at all; he corrected it.) The details are Claude's (*Jason can veto*).
- **Context:** Pyware 10 files keep a tempo for every set (`PTBT`). Claude compared them with the recording's timing in Shubreet Kaur's Coloring Book file (her other file, Rain, has none). The music drops from 96 to 88 on the move into set 9, the set marked 88, and the last set (with no move out of it) has a tempo of its own. So Pyware's tempo looks like the move into a set, the opposite of FreeFORM's set **Tempo** (the move out of it). One show, one writer, and a recording that isn't perfectly steady, so it's a strong hint, not proof.
- **Other options:** shift each tempo back one set to fit FreeFORM's meaning (Claude's suggestion); leave Pyware's tempos out; change FreeFORM's set Tempo to mean the move into a set.
- **Decision:** Import them without shifting: each tempo stays on the set Pyware gives it. When the show has its recording or score, that wins for tempos, since the music stores and dictates them (Play with the recording already follows the music). FreeFORM's set Tempo keeps meaning the move out of the set.
  - **How (Claude):** set 1's tempo becomes the show's opening tempo (the Tempo box), and a later set gets a Tempo only where it changes, since Pyware writes one on every set. Numbers outside 20 to 300 are left out. The import summary lists the tempos, and says the music sets the pace when the recording came too.

## 2026-11-29 12:05 EST: A set's Tempo is for the move into it, as in Pyware
- **Who:** Jason. Reverses his "move out of the set" choice from this morning (2026-11-29 10:40), so imported Pyware shows play their tempo changes where Pyware does.
- **Context:** Pyware's tempo on a set is for the move into it (see the 11:50 entry). With FreeFORM meaning the move out of it, and imports kept on the same sets, an imported change played one move late.
- **Other options:** keep "out of" and shift each imported tempo back one set (Jason had ruled out shifting).
- **Decision:** A set's **Tempo** is for the move into it, like **Counts** and **Measures**, and holds until another set changes it. Pyware's tempos come in on the same sets, unchanged. Set 1 has no move into it, so its Tempo is grayed out (a tempo on set 1 from a file is ignored); the Tempo beside Play is the opening tempo. The timeline's "tempo = 132" is on the move that has it. No saved shows had tempos yet, so nothing needed converting.
- **Also (Jason):** the import summary names the step limit: "steps over 4-to-5" (or the show's own limit), not "steps over the limit."

## 2026-11-30 10:55 EST: The section count box fits two and three digits; panning is right-drag
- **Who:** Dale Hallerberg reported both (2026-11-29). The fixes are Claude's (*Jason can veto*).
- **Context:** The count box in **Sections** was 32 pixels wide, and browsers that always show a number box's up/down arrows (Firefox, and Chrome on Windows on hover) left no room for a second digit. Dale also asked for a way to drag the field around with the mouse.
- **Other options:** smaller numbers (harder to read); a wider sidebar; for panning, Space-drag (as in design apps) or plain drag on open field (taken by the selection box).
- **Decision:** The count box has no arrows and is 38 pixels, room for 500. To keep section names readable, the letter box is narrower (it holds at most 3 letters) and the row's gaps are 4 pixels with a mouse (touch rows are unchanged). Panning stays as it was, right-drag or wheel-button drag; the guide's editor tour now says so, matching the shortcuts.

## 2026-12-02 09:05 EST: Pyware 11 shows get their own plain message, and aren't opened
- **Who:** Jason decided, after Shubreet Kaur sent a Pyware 11 show for testing (kept in the git-ignored `Examples_Drill/`). The wording and how it's spotted are Claude's (*Jason can veto*).
- **Context:** Her file opened as "looks damaged (no settings block found)." It isn't damaged. The `.3dz` is an ordinary zip, and most of the `.3dj` is plain blocks with new names (`PRF3`, `GRD1`, `CST7`, `PTB7`, `PG15`): performers, sets, counts, set colors, and the recording's timing. But every page (`PG15`) ends with a Base64 string, and it decodes to data that looks encrypted: about 8 bits per byte, a multiple of 16 bytes long, and not compressed. Those are the dot positions. `looksScrambled` missed it because Base64 text doesn't look random until it's decoded. Nothing was decrypted or read beyond that check.
- **Other options:** import the plain parts (sets, counts, music) without the drill (little use, and it would look like a broken import); keep the "damaged" message; call it locked with `LOCKED_MESSAGE` (it isn't locked by the writer, it's how Pyware 11 saves every show).
- **Decision:** Under the 2026-11-16 rule, FreeFORM doesn't open Pyware 11 shows. A file with no `PREF` block but a `PG15` block gets `PYWARE11_MESSAGE`: FreeFORM can't open shows saved in Pyware 11, because Pyware 11 saves the dot positions encrypted and FreeFORM doesn't decrypt drill; Pyware 10 shows open fine; if Pyware can save a copy for an older version, try that. (Whether Pyware 11 can do that isn't known; Jason is asking Shubreet.) The guide, README, and front page (English and Spanish) say Pyware 11 shows don't open and why.

## 2026-12-02 15:45 EST: Four fixes from the code reviews
- **Who:** Jason asked for the fixes after two reviews (Claude's and ChatGPT's, 2026-12-02). How each is fixed is Claude's (*Jason can veto*).
- **Context:** Four bugs, each confirmed in the code. (1) With the "changed in another tab" note up, opening **My shows…** or another show wrote this tab's older copy over the other tab's newer one. (2) The first movement took the show's whole title as its name, and a title over 100 characters made a name the file check refuses, so the draft didn't reopen. (3) Restoring an earlier version (and Undo across a publish) brought back that version's revision number, so the next publish could reuse one. (4) A performer exactly 4 steps into an end zone read "Splitting -5 and Goal Line" on dot sheets and phones.
- **Other options:** (1) let switching shows count as **Load that version**, dropping this tab's unsaved changes without asking; (2) cap the show title; (3) keep a separate "last published" record outside the show; (4) none worth it.
- **Decision:** (1) While the note is up, nothing is saved to the library, and opening another show (My shows, New, Open, Import, the sample, a link) stops and says to choose first. (2) The first movement's name is cut at 100 characters, and reading a file cuts older too-long movement names instead of refusing the file. (3) Undo, Redo, and restoring a version keep the current revision and fingerprint (`withRevisionOf`), so the paper says "rev 2 + changes" and the next publish is 3. While the note is up, the top bar says **⚠ Not saving** (words and the warning outline, not color alone) instead of **✓ Saved**, and the sidebar's save box says "Browser: not saving"; the top-bar message about opening another show is short and clears once a version is chosen (Jason saw both in testing). (4) Past the goal line, 4 steps reads "4 steps outside the Side 2 Goal Line", in English and Spanish.

## 2026-12-02 16:21 EST: The phone view no longer deletes recordings itself
- **Who:** Found in ChatGPT's review (2026-12-02); Jason asked for the fix. How it's fixed is Claude's (*Jason can veto*).
- **Context:** When a show on the phone was updated with a new recording, or a show left the phone's list, the performer view deleted the old recording at once. Phones and the editor share one browser's storage, so a director who opened their own published link to test it could lose a recording their show, an earlier version, or Undo still needed.
- **Other options:** have the phone check the editor's shows and versions before each delete (a second copy of the editor's cleanup rules); never delete on phones (old recordings would pile up on students' phones).
- **Decision:** The phone runs the editor's own cleanup (`sweepFiles`) a few seconds after it opens, the same one the editor runs. It deletes a recording only when no show, version, autosave, or phone show uses it, and only when nothing used it at the previous visit either. Old recordings on a phone now go away a visit or two later, not at once.

## 2026-12-02 16:23 EST: Each move on the timeline says which set it goes to
- **Who:** Found in Claude's design critique (2026-12-02); Jason asked for the fix. The wording is Claude's (*Jason can veto*).
- **Context:** A move's box starts at the set it leaves, so "16 counts, m. 5–8" sat right beside the **2** button while it described set 3, whose sidebar says m. 5–8. Read quickly, the counts and measures looked like set 2's.
- **Other options:** right-align each box's text against the set it goes to (it still crowds the next button, and long text runs past it); move the text under the next set's button (the boxes are placed by count, and the text would leave its move).
- **Decision:** Each move's text starts with **To 3:** in bold (the set's own name, so **To 3A:** for a sub-set), then the counts, measures, tempo, and biggest step as before. The guide says so, and the screenshots that show the timeline are retaken.

## 2026-12-02 16:28 EST: A published show's recording is stored beside it, and sent only when it changes
- **Who:** Found in Claude's code review (2026-12-02); Jason asked for the fix. The design is Claude's (*Jason can veto*).
- **Context:** **Publish update** put the music inside the same encrypted file as the drill, and each publish encrypted it again, so the whole file was new every time. Moving one dot meant every phone downloaded the recording again (often 6 to 8 MB, on students' cellular data), and every update rewrote it on the service.
- **Other options:** encrypt the music the same way each time (the file is still one download, so phones would still fetch it); leave the music out of updates unless asked (directors would forget, and phones would lose it); share one stored copy between shows (each show has its own key, so the same recording is a different file anyway).
- **Decision:** On FreeFORM's service, the show's recording is its own file, `/shows/<id>/audio`, encrypted with the same key and changed only with the show's edit token. The director's browser uploads it only when the show's recording is new (it remembers which one it sent), and before the drill on an update, so phones find it ready. The show file says its music is stored beside it, and a phone downloads it only when it doesn't already have that recording; if it can't, the drill still opens and the next check tries again. Removing a show, or the six-month cleanup, removes its recording too. Locked files downloaded to host elsewhere (and GitHub publishing) still carry the music inside, as before. The service went live before the app (it accepts both kinds of file), because the old service refuses the new one.

## 2026-12-02 16:30 EST: A Turnstile check before a new publish or a feedback message
- **Who:** Found in Claude's code review (2026-12-02); Jason asked for the fix. The design is Claude's (*Jason can veto*).
- **Context:** "Only freeformdrill.org may publish" was the Origin header, which browsers set honestly but any program can fake. The service can't tell a real encrypted show from random bytes, so one script could publish 6 files of 24 MB a minute and fill the free plan's 1 GB in minutes, turning off **Publish to phones** for every director. The feedback form's "we got your message" note could be pointed at other people's addresses the same way.
- **Other options:** a running total of stored bytes that refuses new shows near the limit (a script still fills it, then every director is refused); a daily limit per visitor (a script uses many addresses); accounts (against FreeFORM's no-account promise).
- **Decision:** Cloudflare Turnstile, which is free and usually invisible (a box appears only when Cloudflare isn't sure). The browser gets a token when it publishes a new show or sends feedback, and the service asks Cloudflare whether it's good. Updates and removals need the show's edit token, so they skip it. Jason made the widget (Managed mode, freeformdrill.org) the same afternoon, and its site key is in `src/ui/turnstile.ts`, and the service checks only once its `TURNSTILE_SECRET` is set, after the site with the key is live. The front page's privacy section says so.

## 2026-12-02 16:57 EST: A scanner that doesn't load says so, instead of crashing the phone view
- **Who:** Found in Claude's code review (2026-12-02); Jason asked for the fix. The wording is Claude's (*Jason can veto*).
- **Context:** The QR scanner is its own download, fetched on the first tap of **Scan QR code**. If the site was updated since the page opened, the old file is gone, and offline it may never have been fetched. The failure reached the app's crash screen, which replaced the whole performer view with an error and a stack trace.
- **Other options:** an error catcher around the scanner (more code for the same result); retrying the download (it fails the same way until the page reloads).
- **Decision:** If the scanner can't load, a small box says so ("The scanner didn't load. Reload the page to use it, or open the link from your messages instead.") with **Cancel** and **Reload**, in English and Spanish. Everything else on the phone keeps working.

## 2026-12-02 17:01 EST: The sidebar gives the same count Review does
- **Who:** Found in ChatGPT's review (2026-12-02); Jason asked for the fix. How it's fixed is Claude's (*Jason can veto*).
- **Context:** Clicking "F1 and P1 0.5 steps apart on count 7.5" in **Review** went to count 7.5, but the sidebar said **Ct 7 of 16**, so the two disagreed about where you were.
- **Other options:** send Review to the whole count (the pair isn't at its closest there); always show quarters (during playback the count would flicker through 7.25, 7.5, 7.75).
- **Decision:** The sidebar (and the timeline's spoken status) shows a quarter count when the playhead stopped exactly on one, like **Ct 7.5**, and whole counts otherwise, so playback still reads 7, 8, 9. The rest of ChatGPT's point, a smaller Review panel that covers less of the field, is still open.

## 2026-12-02 17:03 EST: Play range and Loop move into one menu on the timeline
- **Who:** Found in both reviews (2026-12-02); Jason asked for the fix. The design is Claude's (*Jason can veto*).
- **Context:** The timeline's top row has fixed height and scrolls sideways when it's too long. On an iPad, and in windows from about 820 to 1280 wide, **Play set**, **to**, and **Loop** were past the faded edge, so a director could easily miss that a range or a loop existed.
- **Other options:** let the row wrap (its height would change, and the field would flash as it resizes); shorten other labels until it fits (it still wouldn't on an upright iPad); a separate **Play range…** dialog (more clicks for something used all the time).
- **Decision:** One menu right after **Click**, labeled with what will play: **Play all**, or **Play 2–5**, plus **, loop** when it loops. Inside are **Play set … to …**, **Loop**, and **Whole show** to go back. It sits before **Music** and **Movements**, which are set up once, so at 820 wide, on an iPad on its side, and at 1280 wide it's in full view (checked in Chrome at all three). The guide and the screenshots that show the timeline are updated.

## 2026-12-02 17:11 EST: Publishing to your own GitHub repository is removed
- **Who:** Jason decided (2026-12-02), after Claude's code review suggested it. The details are Claude's (*Jason can veto*).
- **Context:** One-click publishing to a director's own GitHub repository (2026-10-30) came before FreeFORM's own service, which replaced it on 2026-11-10 because the token setup was the biggest barrier for other directors. It was still about 125 lines to keep working and test, and it kept a GitHub token in the browser. Jason doesn't know of anyone using it.
- **Other options:** keep it as a hidden option; keep it but stop offering the setup to new directors.
- **Decision:** It's gone from the Share dialog, along with `src/engine/github.ts` and its tests. **Other ways to host it** still downloads the locked file to put anywhere with a direct link (including a GitHub repository, by hand), and links to files already hosted that way keep working. Opening the Share dialog clears any GitHub token the old option left in the browser. The guide, the README, and both front pages' privacy sections no longer mention it.

## 2026-12-02 17:19 EST: A reload reopens this tab's own show
- **Who:** Found in Claude's code review (2026-12-02); Jason asked for the fix. How it's fixed is Claude's (*Jason can veto*).
- **Context:** The browser has one autosave, which holds whichever show was changed last. With the Opener in one tab and the Closer in another, reloading the Opener's tab opened the Closer. Nothing was lost (both are in **My shows**), but it was confusing.
- **Other options:** an autosave per show (the phone view and the crash screen read the one autosave); asking which show to open on every reload.
- **Decision:** Each tab remembers its own show in sessionStorage, which belongs to that tab and survives a reload. If the autosave holds another tab's show, this tab opens its own from the library, the same way a show too big for the autosave already reopens. A new browser check in `npm run journeys` covers it.

## 2026-12-02 17:37 EST: The crash screen says where the show really is
- **Who:** Found in Claude's code review (2026-12-02); Jason asked for the fix. The wording is Claude's (*Jason can veto*).
- **Context:** The crash screen always said "Your show is still in this browser's autosave." For a show too big for the autosave, that wasn't true: the autosave was empty, and **Download autosaved show** was greyed out with no reason given. On a phone, the same editor screen appeared, with a download and a reset that don't apply to a performer.
- **Other options:** download the library copy instead (the crash may come from the library code itself, so the screen should need as little as it can).
- **Decision:** When the autosave has the show, nothing changes. When it doesn't, the screen says "Your show is still in this browser, under My shows. Reload to open it again," and the download button isn't shown. On a phone it says "Your shows are still on this phone. Reload to open them again," with the error and **Reload** only, in English or Spanish.

## 2026-12-02 17:47 EST: The top bar's save status says where
- **Who:** Found in ChatGPT's review (2026-12-02); Jason asked for the fix. The wording is Claude's (*Jason can veto*).
- **Context:** The top bar said **✓ Saved** even when the show had never been saved to a file or sent to phones, and **Unsaved changes** didn't say unsaved where. The show menu had the full story, but the top bar is where people look.
- **Other options:** show all three places in the top bar (too long for an iPad); an icon for each place (a picture still needs words, under "Color is never the only signal").
- **Decision:** The words name the place: **✓ Saved in browser**, **✓ Saved to file** (when a file has it too), **File needs saving** (was **Unsaved changes**), **Phones behind**, **⚠ Not saved**, and **⚠ Not saving**. The most urgent one still shows, and clicking it still fixes it. They fit on one line on an upright iPad mini. The guide and the screenshots are updated.

## 2026-12-02 17:57 EST: A big show opens before it's checked
- **Who:** Found in ChatGPT's review (2026-12-02); Jason asked for the fix. How it's fixed is Claude's (*Jason can veto*).
- **Context:** Opening a show ran Review's whole-show check before anything drew. For 240 performers and 80 sets it took about half a second, and about two seconds when each move had a follow-the-leader group (those moves are checked every eighth of a count). In Chrome, the field took 3.2 seconds to appear, and the page froze for 2.1 seconds.
- **Other options:** check follow-the-leader moves less often (a performer cutting across a curve could slip between checks); check in a background worker (the show would have to be copied there on every edit); check only when **Review** is opened (the timeline's "too close" warnings would go missing).
- **Decision:** The too-close check uses numbers instead of text for its grid squares and pairs (about 25% faster, same results). For a big show just opened (more than 4,000 performer-sets), the moves are checked a slice at a time after the editor is up. **Review** shows its count, and the timeline its warnings, when that's done, and **Review** says "Checking the show…" meanwhile instead of "Nothing to fix." Edits after that recheck only the moves they change, as before. On that same show in Chrome, the field now appears in 1.1 seconds, and the longest freeze is 0.2 seconds. A small show is checked at once, as before.

## 2026-12-02 18:08 EST: Review shrinks to one warning while you fix it
- **Who:** Found in ChatGPT's review (2026-12-02); Jason asked for the fix. The design is Claude's (*Jason can veto*).
- **Context:** After you clicked a warning, the whole **Review** list (up to the field's full height) stayed over the field, often over the performers you were sent to fix.
- **Other options:** close Review on a click (you'd reopen it for every warning); move the list into the sidebar (it already holds the set and selection); make the panel draggable (one more thing to manage).
- **Decision:** Clicking a warning shrinks the panel to that warning alone, with **‹ Previous**, **Next ›**, "1 of 4", and **Show list**. Fixing the problem takes it off the list, and the panel shows the list again. The step limit and dismissing are in the list view. A new screenshot (`review-one`) and the guide show it.

## 2026-12-02 18:23 EST: The timeline's tempo box is labeled Opening tempo
- **Who:** Found in Claude's design critique (2026-12-02); Jason asked for the fix. The wording is Claude's (*Jason can veto*).
- **Context:** Two boxes were both labeled **Tempo**: the timeline's (the show's opening tempo, where phones start) and the sidebar's (a tempo change for the move into the set you're on). They mean different things, and set 1's sidebar box is grayed out because the timeline's is its tempo.
- **Other options:** rename the sidebar's **Tempo change** (Pyware and the guide call it a set's Tempo, and it's what directors type most); one box that changes meaning with the set (a moving target).
- **Decision:** The timeline's box says **Opening tempo**. The sidebar's stays **Tempo**, and set 1's grayed-out box says where its tempo is. **Play all** still fits in full view at 820 px (touch), on an iPad on its side, and at 1280 px. The guide and the screenshots that show the timeline are updated.

## 2026-12-02 19:06 EST: Three iPad fixes: the zoom box, the sidebar's triangles, and the top bar
- **Who:** Found in Claude's design critique (2026-12-02); Jason asked for the fixes. How they're fixed is Claude's (*Jason can veto*).
- **Context:** On an iPad on its side, the field fills the width, and the zoom box (top right) covered the far yard numbers. On any touch screen, the sidebar's **Sections**, **Props**, **Picture to trace**, and **Roster** had no ▶, so they didn't look like they open (a heading made 44 px tall for fingers loses its triangle). On an upright iPad mini (744 wide), the top bar ran 136 px past the edge, cutting off **Layout** and the sun/moon button.
- **Other options:** for the zoom box, shrink the field to make room (smaller on every screen) or move the box to the bottom (it would cover the near yard numbers); for the top bar, let it scroll (people don't find what's past the edge) or shorten button names (**Export** and **Help** are already short).
- **Decision:** When there's room to spare above and below the field, it moves down just enough to clear the zoom box. On a wide screen nothing moves, since the box is already beside the numbers. The triangles are drawn back in, ▶ closed and ▼ open. On a touch screen up to 900 wide, the top bar's buttons sit closer together, with less padding but the same 44 px height, and the sun/moon button moves into **Layout** as **Dark mode** or **Light mode**. At 744 everything fits, with 18 px to spare. The guide and the iPad screenshot are updated.

## 2026-12-02 19:17 EST: My dots has two ways to change sets, not three
- **Who:** Found in Claude's design critique (2026-12-02); Jason asked for the fix. Which one goes is Claude's call (*Jason can veto*).
- **Context:** An upright phone's **My dots** had three ways to change sets: the row of set numbers, a **Set 2 ▾** picker on the card, and **‹ Previous set** / **Next set ›** at the bottom. In a long show, **Next set** could also step past the edge of the number row, so the row no longer showed where you were.
- **Other options:** keep the picker and drop the row (the row shows where you are at a glance, and it's what the field view uses); keep all three (three controls for one job is clutter on a phone).
- **Decision:** The card's picker is gone. The card's heading is just the set's name (**Set 2**, same size). The number row keeps the set you're on in the middle as you step through. Checked on an iPhone-sized screen with a 30-set show: after 14 taps of **Next set**, set 15 sits in the middle of the row. The guide, the student guide (English and Spanish), and the phone screenshots are updated.

## 2026-12-02 19:30 EST: Share says when its QR code is too packed, and Save as SVG says what it does
- **Who:** Found in Claude's design critique (2026-12-02); Jason asked for the fixes. The wording is Claude's (*Jason can veto*).
- **Context:** **Send this version** packs the whole show into the link, so a real show's QR code is dense: fine on a phone held close, hard to scan from the back of a band room. Under the code, **Copy picture** and **Save picture** sat beside a smaller button that said only **SVG**.
- **Other options:** hide the QR code for long links (a director at a laptop with a phone in hand can still use it); make **Keep phones up to date** the only way (sometimes a director wants a link that needs no server).
- **Decision:** When the link passes 1,200 characters, the dialog says the code is packed tight and can be hard to scan from across a room, that **Keep phones up to date** makes a short link with a simpler code, and offers **Switch to it**. **SVG** is now **Save as SVG**, the same size as the buttons beside it. Button colors were looked at too and left alone. Yellow means "on" or "picked" everywhere (the tool, the set, the tab, the layout toggles), and green means "the main thing to do" (Share, Publish, Watch move), so they were already consistent.

## 2026-12-02 19:39 EST: Placeholder text gets its own palette color, readable in dark mode
- **Who:** Found in Claude's design critique (2026-12-02); Jason asked for the contrast checks. The color is Claude's (*Jason can veto*).
- **Context:** Measured in Chrome, every placeholder in the app (the grayed-out tempo a set carries on, "e.g. 1–4" in **Measures**, "(no one yet)") used the browser's own gray: 3.49:1 on dark mode's text boxes, under the 4.5:1 "Legible beats pretty" asks for (light mode was 4.61:1). Placeholders carry real information here, like the tempo a set is played at. The small **Opener** tag (blue on the darkest panel) already passed; `palette.test.ts` checks that pair. The app's other dimmed text (opacity 0.7 to 0.85) measures 5.3:1 or more in both modes; only disabled controls go fainter, and WCAG doesn't count those.
- **Other options:** use `--text` (a placeholder would look typed in); use `--muted` (it's for borders, 3:1).
- **Decision:** A new palette color, `hint`: #94a89a in dark mode, #506555 in light, at least 4.5:1 on every panel color and still clearly dimmer than typed text. Every `::placeholder` uses it, and `palette.test.ts` checks it with the other text colors. The `--hint` variable is on all three pages. The screenshots are retaken.

## 2026-12-02 19:58 EST: On a curve, drill numbers go on the outside
- **Who:** Jason chose "numbers go outside the form" from three options (2026-12-02), and said leader lines could help. The details are Claude's (*Jason can veto*).
- **Context:** Each number took the first free side (above, below, right, left, then the diagonals). In a tight arc, neighbors' numbers landed on different sides, some inside the arc, so a number could sit closer to the next dot than to its own.
- **Other options:** leader lines on every moved label, with no side rule (the field gets busy); hiding numbers when crowded (you'd zoom to read any).
- **Decision:** A dot on a curve tries the side facing out of the curve first, then the sides nearest it, only on the outer half. The curve is found by fitting a circle to the dot and its nearest few neighbors, and trusted only when they really lie on it, so straight lines, corners, and blocks keep the old order (above first). If no outside spot right beside the dot is free, the number moves one label-height further out with a thin leader line. Going further out crowded out the numbers of the next form over, like the front row above the sample show's arc. If that's full too, it waits for zoom. Printed charts get the same outside-first order and still show every label. Before and after, on the sample show's set 2 at 100%: several numbers inside the arc, then none. Hand-pinned sides (**Labels**) are unchanged. The guide and screenshots are updated.

## 2026-12-02 20:13 EST: A crowded arc staggers its numbers in two rows
- **Who:** Jason asked what it would look like if every other number had a leader line (2026-12-02), saw it beside the live version, and chose "only when the arc is too crowded for every number to fit." When that kicks in is Claude's call (*Jason can veto*).
- **Context:** With numbers on the outside of a curve, a tight arc still ran out of room: zoomed out, some numbers hid until you zoomed back in.
- **Other options:** always stagger crowded arcs (at 100% the sample show's arc got about 15 leader lines where 3 did the job); stagger as soon as any number needs a leader line (the same 15 lines for 3 numbers); keep hiding (numbers disappear when you zoom out).
- **Decision:** The labels are placed as before. If any number on a crowded curve would be hidden, they're placed again with every other one (in order around the curve) one row further out with a leader line, so the numbers form two staggered rows outside the arc. If they all show, nothing moves. On the sample show's set 2, at 100% it looks the same as before (three leader lines), and zoomed out twice it staggers, and more numbers show. It's decided once for the whole field: a roomy arc staggers too when another arc on the field is crowded (a `shortcut:` comment in `labels.ts` says when to make it per curve). Printed charts never hide a label, so they never stagger.

## 2026-12-02 20:21 EST: The front page shows more of the editor on its first screen
- **Who:** Found in ChatGPT's review (2026-12-02); Jason asked for it. The details are Claude's (*Jason can veto*).
- **Context:** On a 1440 × 900 screen, the logo, the introduction, and the buttons filled almost the whole first screen; the editor's picture started at the bottom edge. The line under the buttons ("It runs right here in your web browser, so there's no app to find in the App Store and nothing to download") repeated what the introduction already says ("There's nothing to install").
- **Other options:** shorten the introduction (it's the one paragraph that says what FreeFORM Drill is, in Jason's words); put the picture beside the introduction (cramped on a laptop, and the picture is the point).
- **Decision:** The repeated line is gone, in English and Spanish, the logo is shown a bit smaller (340 px wide instead of 440, the same file, unchanged), and there's less space above and below it. The editor's picture now starts about 150 px higher, so the field and the sample show's drill are on the first screen, beside **Try the sample show**. The introduction's words are unchanged.

## 2026-12-03 EST: The front page and the guide get the sun/moon button
- **Who:** Jason asked for a light mode front page with the editor's button at the top right (2026-12-03), then for the same button in the how-to guide. The details are Claude's (*Jason can veto*).
- **Context:** The front page and the guide already had light colors and followed the device's setting (the guide only if you'd chosen light in the editor), but there was no way to switch on the page itself.
- **Other options:** a separate light front page at its own address (two pages to keep in step, and links would land on the wrong one); a written "Light mode" link instead of the icon (doesn't match the editor).
- **Decision:** The same sun/moon button (the editor's icons) sits at the far right of the header on the front page, its Spanish twin, the guide, and the students' page (it's built from the guide). It saves to the same `freeform:theme` setting the editor uses, so a choice made anywhere carries to the others. Its label says what it will do ("Switch to light mode", "Cambiar a modo claro"). The guide now follows the device's setting too until you choose, like the front page. On phones the front page's **Source code** link is hidden (it's still in the page's own "See the code on GitHub" button), so the button fits on one row with **How-to guide** and **Español**.

## 2026-12-03 11:05 EST: The front page's header buttons sit at the far right
- **Who:** Jason asked for it (2026-12-03), to match the how-to guide.
- **Context:** The front page's header was held to the same 1080 px column as the page, so on a wide screen its links and buttons stopped well short of the right edge, while the guide's sit at the far right.
- **Other options:** keep them in the column (lines up with the text below, but doesn't match the guide or the editor).
- **Decision:** The header spans the full width with 16 px at each side, like the guide, in English and Spanish. The page below it is unchanged.

## 2026-12-03 12:58 EST: The guide's Start writing a show button matches the front page's
- **Who:** Jason asked for it (2026-12-03).
- **Context:** The guide's header button was 52 px tall in 17 px type; the front page's is 44 px in 16 px type. The sun/moon buttons were already the same (44 × 44).
- **Other options:** make the front page's taller (44 px is already the touch-target size the rest of the site uses).
- **Decision:** The guide's button now uses the front page's size: 44 px tall, 16 px type, the same padding and border, so they're 44 px tall on both pages (192 px wide in English).

## 2026-12-03 13:10 EST: The guide's header buttons sit exactly where the front page's do
- **Who:** Jason asked for it (2026-12-03), so the buttons don't jump when you go between the front page and the guide. The students' page fix is Claude's (*Jason can veto*).
- **Context:** The guide's header had 10 px of padding to the front page's 8 px, so its buttons sat 2 px lower and the header was 4 px taller. On the students' page (built from the same code), the sun/moon button sat next to the logo instead of at the right.
- **Other options:** move the front page's buttons down to match the guide (the front page is where most people start).
- **Decision:** The guide's header uses the front page's 8 px padding, so both headers are 61 px tall and **Start writing a show** and the sun/moon button are in the same spot to the pixel (checked at 1400 and 900 px wide). Everything after the logo now sits at the right, so the students' page's **Español** link and sun/moon button are at the right too.

## 2026-12-03 13:45 EST: Layout → Large buttons, and fixes for the iPad's 44 px mode
- **Who:** Jason asked what the editor would look like with every button at least 44 × 44, saw the iPad's sizes on a computer, and chose both suggestions (2026-12-03): fix the bugs it showed, and make it a choice in **Layout**. The details are Claude's (*Jason can veto*).
- **Context:** iPads already get 44 px buttons. On a 1440 × 900 screen that mode showed three bugs that could also hit an iPad: **Counts** and **Tempo** cut off ("12" for 120) and **Measures** cut off its hint, because their widths were set for the smaller text; and the zoom box covered the far 10 when the field filled the width with no room to slide down. Turning it on for every computer would take about 15% of the field's height, and the accessibility standard for a mouse (WCAG 2.2) is 24 × 24, which the editor already meets.
- **Other options:** 44 px on every computer (costs field room for everyone); leave computers as they are with no choice (some people want bigger targets: tired eyes, trackpads).
- **Decision:** **Layout → Large buttons** (shown only on computers; touch screens always have them) turns on exactly the iPad's sizes, kept in this browser. The iPad's rules now follow a class, `big`, on the page, set before the first paint on a touch screen or with the setting on, written with `:where()` so every rule wins and loses exactly as before. What's about fingers rather than size (tap wording, phone detection, the safe-area margins, sharing files) still follows the touch screen itself. **Counts**, **Measures**, and **Tempo** get wider boxes in this mode (60, 84, and 60 px), and when the zoom box would cover the far 10 and there's no room to slide the field down, the field fits in the room under the box.

## 2026-12-04 10:25 EST: Three fixes from Claude's look at the whole app
- **Who:** Jason asked for the quick fixes from Claude's UI review (2026-12-04). The details are Claude's (*Jason can veto*).
- **Context:** The review found that printed dot sheets picked up the phone's dark card (both use the class `dot-card`), so the guide's three dot sheet pictures were black on dark green, and a print with background graphics on would have been too; that undoing back to the saved show still said **File needs saving**; and that **Delete markup** stayed in the toolbar after the markup was undone.
- **Other options:** rename one of the two `dot-card` classes (more places to change for the same result); compare the whole show to the saved one after every change (too slow on a big show while dragging).
- **Decision:** The printed `.dot-card` sets its own white background and square corners. The editor remembers the show as it was saved (or opened with nothing unsaved), and an undo or redo that lands on it clears **File needs saving**. A selected drawing that's no longer on the set (undone, or deleted) stops being selected. The dot sheet pictures are retaken.
- **Not changed:** Claude also reported that step warnings were yellow on the timeline and red in **Review**. That was wrong: they are two levels on purpose (Jason, 2026-12-04). Yellow is a step bigger than 6-to-5 that most performers can still make; red is bigger than the limit (4-to-5 by default) and may be too big for most. The timeline shows the biggest step's level, and **Review** lists only the red ones.
- **Not yet:** the transport row still runs out of room on an iPad (49 px over on an 11-inch iPad Pro, 163 px on a 10.2-inch iPad). Dropping "bpm" and "(48 cts)" saved only about 60 px, so it waits for a real fix.

## 2026-12-04 11:40 EST: The sidebar becomes an inspector, with one family of icons
- **Who:** Jason chose the design over the morning of 2026-12-04, from Claude's UI review: an inspector like FileMaker's, with tabs named **Set**, **Select**, **Show**, and **Review**; a strip on top that always says the set and what's selected; **Review** as a tab; **Movements** in **Show** (and kept that name); the flag for **Set**; Material Symbols Rounded at weight 600, with words beside every icon; a printed-looking quarter note and eighth note; the pen tool's picture for Bézier; a half circle for Arc; the opening tempo as ♩ = 120; and "very big" instead of "over the limit", since a 4-to-5 is a rule of thumb. The details below are Claude's (*Jason can veto*).
- **Context:** The sidebar rearranged itself whenever something was picked (the set's fields jumped below the performer's), Review floated over the field, the bottom bar ran off an iPad, and the app's 17 hand-drawn icons didn't match each other.
- **Other options:** keep one long sidebar; switch tabs automatically when something is picked (Jason: directors won't mind the click); SF Symbols (Apple's license allows them only in apps on Apple devices); "Tunes", "Musical pieces", or "Musical selections" for Movements ("selection" already means picked performers).
- **Decision:** `src/ui/Sidebar.tsx` has the strip and the tabs; `selectionLine.ts` (tested) writes the selection line. Tabs never switch on their own when something is picked. Buttons that go somewhere open their tab: **Open Review** in the checklists and the import summary, **Picture to trace…** in the Shape menu, and the Set tab's movement line. The **Review** button left the top bar: the tab, with its count, replaced it. **Delete set** sits at the bottom of the Set tab. `src/ui/icons.tsx` holds every interface icon, each 1.385em (18 px beside 13 px text, bigger with Large buttons), filled when active; the Material license is in `src/ui/material-symbols-LICENSE.txt` and in the credits. On screens up to 1600 px wide, "Rotate and scale", "Snap selected", and "Reset to set" shorten to "Rotate", "Snap", and "Reset" so the toolbar fits a 1440 screen with performers picked; on a small iPad the metronome shows only its icon. **Add Performer** is **Add performer**, and **Rotate & Scale** is **Rotate and scale** (sentence case, like the other buttons). The step setting reads "Very big: bigger than 4-to-5".
- **Not changed:** on the field, a very big step's path stays solid and wider while other paths are dashed. That already says it without color, so the dashed red line on Claude's contact sheet wasn't used. The Shape options panel still floats over the field (on the plan).

## 2026-12-04 12:10 EST: Shape options in the Select tab, too-close rings while shaping, and a print preview
- **Who:** Jason approved these from Claude's UI review (2026-12-04) and asked to continue. The details are Claude's (*Jason can veto*).
- **Context:** The Shape options floated over the field and covered handles (Bézier had a button just to tuck the panel away). A new shape could land on other performers with nothing on the field saying so. The Print dialog had no way to see a page before printing.
- **Other options:** keep the floating panel; mark too-close pairs with a line between them instead of rings; preview every page, or open the preview in its own window.
- **Decision:** The Shape menu picks a shape and closes; the options (with the shape list, to switch) are at the top of the **Select** tab, which opens when a shape starts (from the menu or its letter key). The Menu component lost its kept-open mode, which only the old panel used. While a shape is edited, everyone standing less than a step from someone (`closeInSet`, tested) gets a dashed red ring, a different shape from the solid very-big-step ring, and the options say how many pairs. The dot sheet and chart styles moved out of `@media print` into `.paper` rules that both the printed pages and the dialog's preview use, so the preview can't drift from the print (the printed pages' pictures came out pixel for pixel the same). The preview is page 1 only, on a letter sheet with its margins.

## 2026-12-04 12:25 EST: Dot sheet headers that wrap, and a calmer front page
- **Who:** Jason asked for both (2026-12-04), from Claude's review. The details are Claude's (*Jason can veto*).
- **Context:** On "only what changed" dot sheets, the long show label ("Sample Show · rev 6 + changes · changes since rev 6") squeezed the performer's name onto two lines (the new print preview showed it). The front page ran about 110 characters a line, was mostly bulleted lists, and gave privacy more room than the features.
- **Other options:** always put the show label on its own line (costs a line on every card); a shorter show label; leave privacy on the front page and only shorten the lines.
- **Decision:** In a dot sheet's header, the number, name, and section never break; the show label moves to its own line only when it doesn't fit (ordinary dot sheets print the same as before). On the front page (and its Spanish twin), text is held to about 70 characters a line, the Pyware section is paragraphs instead of a list, and Privacy is a short summary with a link to the full details. Those moved word for word to `docs/PRIVACY.md` and `docs/PRIVACY.es.md`, built into privacy/ and es/privacy/ the way the student guide is; the footer's Privacy link goes there.

## 2026-12-04 13:30 EST: Section letters built around a dot, and numbers on demand
- **Who:** Jason designed the letters over the early afternoon of 2026-12-04, from a hand-drawn alphabet: a dot in the middle of every letter marking the performer's spot; every letter the same width and height; rounded strokes at a light weight with a regular-weight dot; A's crossbar low, so it reads as an A; K's stem at the left edge, with the dot in the middle of the box; J's stem in the center, like I's; E and F's middle bars ending at the dot; numbers only on hover or for selected performers; two-letter sections with the dot between the letters, three-letter ones with it in the middle letter. The details below are Claude's (*Jason can veto*).
- **Context:** In arcs and tight blocks, every performer's number crowded the field, and with an ordinary font it wasn't clear where inside an H or a P the performer stands.
- **Other options:** section symbols (Jason didn't like them); the system font with a dot dropped in its middle (letters whose middle is open space, like P, A, and K, put the dot nowhere in particular); a gold dot (gold already means selected); a white dot in a dark ring (noise inside these letters); squared, narrow, and bold versions (Jason picked rounded, regular, and light).
- **Decision:** `src/field/dotLetters.ts` draws A to Z and 0 to 9 (a slashed zero, so it isn't an O) as paths in a 6-by-10 box around the spot, with the dot drawn last with a thin dark edge so it stands apart from any stroke it touches. Lowercase draws as capitals. A label it has no drawing for (an accented letter, a symbol, four characters) falls back to the old letters. Only the editor's field and the earlier-version preview use them: printed charts, the phone view, and videos keep the old letters with numbers, for now. In the editor, a lettered performer's number shows only when selected or under the mouse (touch has no hover, so on an iPad, select to see numbers), and every number shows at 300% zoom and up (Jason, 13:33), except while playing; shows drawn as plain dots keep every label, hidden only while playing.

## 2026-12-04 13:45 EST: The dot letters on paper, phones, and videos
- **Who:** Jason asked for printed charts and phones to get the dot letters, with every number on paper (2026-12-04). Including videos is Claude's call (*Jason can veto*).
- **Context:** The dot letters were only in the editor, so a director saw one set of letters on screen and another on the charts and phones students use.
- **Other options:** a choice in **Print…** between the two kinds of letters; keep the old letters on phones.
- **Decision:** `drawGlyph`, which every view uses for a section letter, now draws the dot letters, falling back to the font only for a label they can't draw, so the editor's separate switch is gone. Printed charts keep every number, as before. The phone keeps its rules for which numbers show (the performers near you). Videos get the letters too, since they're drawn the same way.

## 2026-12-04 14:22 EST: iPad tools and keyboard navigation
- **Who:** Jason asked for the iPad layout and keyboard fixes, with every drill-writing tool available and the inspector clear of the portrait shape handles. The layout details are Codex's (*Jason can veto*).
- **Context:** In portrait, the inspector covered the right arc handle. In landscape, selecting performers pushed tools past the visible toolbar. Set buttons responded to a pointer but did not respond to Enter or Space, and opening a Review item lost keyboard focus.
- **Other options:** Keep the swipeable toolbar and add a stronger hint, or use an inspector that can be dragged over the field.
- **Decision:** The inspector docks under the workspace in portrait and alongside it in landscape. Compact screens keep Select, Add, Shape, Undo, Redo, and the panel buttons in the main row, with the other tools in a tray opened by **More tools**. Opening or closing the tray can refit the field. Set buttons use their native keyboard click alongside the existing pointer gestures. Review moves focus to the warning detail and returns it to the warning in the list.

## 2026-12-04 15:23 EST: Run the deploy checks on pull requests
- **Who:** Codex, following up on Jason's report that the merge failed. Jason can veto.
- **Context:** PR #46 merged successfully, but the deploy stopped when Linux Chrome timed out after the portrait iPad journey's synthetic touch drag. The drag itself passed. The first log omitted the Playwright locator and call trace.
- **Other options:** Rerun the deployment as it stood, or keep troubleshooting against the live site's deploy workflow.
- **Decision:** Pull requests to main run the build and browser checks before merge, with the full browser error in the logs. GitHub Pages still publishes from main. The iPad journey checks shape switching before the synthetic drag and ends by checking the new handle position.

## 2026-12-04 15:47 EST: Finish the editor and rehearsal improvements from the UI review
- **Who:** Jason approved the remaining UI improvements and asked to merge them when checks pass. Codex chose the details below.
- **Context:** Writers needed faster ways to navigate long shows, work through warnings, and verify what they send or print. New writers could use a next step after putting dots on the field, and notes could push phone playback controls off screen.
- **Other options:** Put separate search boxes in the timeline and roster, or build a new workspace for Review and a separate print preview.
- **Decision:** Use one Find dialog with set and performer searches. Group Review warnings by move, with a move filter and optional field focus. Use two dismissible first-move tips and label the timing on the existing Set tab. Keep Copy link close to the QR fallback. Use the same page plan for print and preview. Keep phone playback controls in reach and return Watch move to its original set card.
