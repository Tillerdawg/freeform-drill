# Adjust spacing Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** An **Adjust spacing** tool that closes a hole in a selected line, curve, or closed form by **Slide** or **Spread**, live, with a who-moves list.

**Architecture:** Pure engine code in `src/engine/spacing.ts` reads the selected spots as an ordered form, finds the hole, and returns new spots. The editor opens it like a shape: a session in `App.tsx` keeps the show from before it began and re-applies with `placeInSet` on every option change; the options live in the Select tab.

**Tech Stack:** TypeScript, React, Vitest, Playwright journeys and screenshots (`scripts/`).

**Spec:** `docs/superpowers/specs/2026-12-08-adjust-spacing-design.md`

## Global Constraints

- Name: **Adjust spacing** (button and panel heading). Modes: **Slide <label>'s end** (one per end, named by its end performer) and **Spread**.
- Only the selected performers move. Moves stay straight (one step size): always through `placeInSet(show, set, moves, base)`.
- Carry-forward through holds as usual; **This set only** works through the existing `onlyRef` path in App (no new code for it).
- Hole: widest neighbor space ≥ 1.5 × the median of the other spaces. Missing spots m = round(gap ÷ usual) − 1.
- Suggestion: Slide (the side with fewer performers) when it moves ≤ a third of the form; else Spread. Closed forms: Spread only.
- Closed form: chain ends no farther apart than the widest neighbor space.
- Coordinates: x < 0 is Side 1, x > 0 Side 2; y grows from the front sideline toward the back.
- Words beside every color; no em dashes; Oxford comma; **bold** button names in docs. Editor text is English only (no `tr()`).
- Nothing new saved in show files.

## Review Focus

1. Two selected performers or fewer, or no hole found: the button is off or the panel says "No hole found in this form." and nothing moves. (Task 1 test `no hole`, Task 2 journey.)
2. A hole two spots wide: closes by two spots, not one. (Task 1 test `two missing`.)
3. Selection or set changes while open (or a performer is deleted): the session closes, as a shape's does, and the show keeps its last applied spots. (Task 2 effect, journey step.)
4. Switching modes back and forth starts from the show before the session, never compounding. (Task 2 journey: Spread → Slide → Spread equals the first Spread.)
5. Mid-move (between sets) or set 0 with no move into it: button hidden mid-move; on set 0 the readout skips "into" and still works. (Task 2.)

---

### Task 1: Engine, `src/engine/spacing.ts`

**Files:**
- Create: `src/engine/spacing.ts`
- Test: `src/engine/spacing.test.ts`

**Interfaces:**
- Consumes: `Point`, `distance` from `./coords`; `Show`, `label`, `inRankOrder` from `./show`.
- Produces:
  ```ts
  export type SpacingMode = 'spread' | 'slide-start' | 'slide-end'; // start/end = order[0] / order.at(-1)
  export interface SpacingForm { order: string[]; closed: boolean; hole: number | null; missing: number; usual: number }
  // hole k: the gap between order[k] and order[k+1] (closed: order[(k+1) % n]); null = no hole
  export function readForm(pos: Record<string, Point>, ids: string[]): SpacingForm
  export function suggestMode(form: SpacingForm): SpacingMode
  export function spacedSpots(pos: Record<string, Point>, form: SpacingForm, mode: SpacingMode): Record<string, Point> // only performers whose spot changes
  export function whoMoves(show: Show, set: number, before: Record<string, Point>, after: Record<string, Point>, sets: string): string[]
  ```

- [ ] **Step 1: Write the failing tests** in `spacing.test.ts`, with fixtures built as `pos` records (ids `a`..`h`):
  - `orders a line`: line x = 0,2,4,6,10,12 (y 20), ids shuffled → `order` runs end to end (either direction), `closed` false, `hole` at the 6→10 gap, `missing` 1, `usual` 2.
  - `no hole`: x = 0,2,4,6 → `hole` null; `spacedSpots(..., 'spread')` returns `{}`.
  - `two missing`: x = 0,2,4,10,12 → `missing` 2.
  - `slide`: for x = 0,2,4,6,10,12 with the hole 6→10, sliding the end at x=12 moves only the two right-hand performers, to 8 and 10; sliding the x=0 end moves the four left ones to 2,4,6,8; spacing everywhere 2.
  - `spread`: ends stay at 0 and 12; others at 12/5 intervals (±0.01).
  - `spread follows a curve`: 9 spots on a radius-16 half circle (one interior removed) → every new spot within 0.15 steps of radius 16 from the center.
  - `closed form`: 12 spots on a radius-16 circle, one removed → `closed` true, `suggestMode` 'spread'; after spread, the 11 neighbor spaces are equal (±0.15) and the performer opposite the hole doesn't move.
  - `suggests`: hole 1 spot from an end → 'slide-…' toward that short side; hole in the middle → 'spread'.
  - `who moves`: a performer moving from (0,20) to (−1.5,20) reads `"B5: 1.5 steps toward Side 1, sets 8–11"` (label from the show, `sets` passed in); moving (0,20)→(0,22) reads `"… 2 steps toward the back …"`; both directions: bigger part first, `"2 steps toward the back and 1 toward Side 2"`. Steps rounded to the nearest quarter. Lines in rank order.

- [ ] **Step 2:** `npx vitest run src/engine/spacing.test.ts` → FAIL (module not found).

- [ ] **Step 3: Implement.** Chain order: start at the spot farthest from the centroid, then nearest neighbor (as `chainOrder` in show.ts). Path: centripetal Catmull-Rom (alpha 0.5) through the ordered spots, closed when `closed`; sample densely (≥ 24 points per segment) and measure arc length. Hole spots for Slide sit on the path evenly between the hole's two neighbors (m + 1 equal parts by arc length). Slide toward the hole: each performer on the picked side takes the spot m places along toward the hole, using the sequence [that side's spots…, hole spots…]. Spread: open form, ends fixed, everyone at equal arc length; closed form, the performer farthest from the hole (by index around the ring) stays, everyone at equal arc length around the loop in order. Return only changed spots (moved > 0.001).

- [ ] **Step 4:** `npx vitest run src/engine/spacing.test.ts` → PASS.

- [ ] **Step 5: Commit** `Adjust spacing: read a form, find its hole, slide or spread`.

### Task 2: The editor

**Files:**
- Modify: `src/App.tsx` (session state beside `shapeEdit`, ~line 174; Esc at ~879; Sidebar props at ~1551)
- Modify: `src/ui/Sidebar.tsx` (button and panel in `selectionPanel`; props)
- Modify: `src/ui/Toolbar.tsx` (export `ShapeInfo`)
- Test: `scripts/journeys.mjs` (new journey)

**Interfaces:**
- Consumes: Task 1's exports; `placeInSet`, `carriesInto`, `moveSteps`.
- Produces: App state `spacing: { set: number; ids: string[]; base: Show; mode: SpacingMode; form: SpacingForm } | null`.

- [ ] **Step 1: Write the failing journey** `Adjust spacing closes a hole` in `scripts/journeys.mjs`: an editor with one line of 6 in set 1 and a hole (x 0,2,4,6,10,12, set 0 the same spots); select all 6, click **Adjust spacing**, check the panel names the hole ("1-spot hole"), click **Spread**, check the far ends didn't move and the middle ones did (read positions from the page's exposed show, as other journeys do); switch to **Slide** of one end, then back to **Spread**, and check the spots equal the first Spread; check a who-moves line is listed; press **Done**, `waitForTimeout(600)`, press ⌘Z/Ctrl+Z once and check every spot is back. Also select 4 evenly spaced performers and check "No hole found in this form."

- [ ] **Step 2:** `npm run build && CHROME=/usr/bin/google-chrome node scripts/journeys.mjs` → the new journey fails (no button).

- [ ] **Step 3: Implement.**
  - Sidebar: when `onSet >= 0` and `selected.size >= 3` and no shape is open, an **Adjust spacing** button in the Selection box (own row, under the two-performer row). Title: "Close a hole in this line, curve, or circle".
  - App `startSpacing()`: closes any open shape, `form = readForm(show.sets[onSet].pos, ids)`, `mode = suggestMode(form)`, `base = show`, applies. `applySpacing(mode)`: `setShow(s => placeInSet(s, onSet, spacedSpots(base.sets[set].pos, form, mode), base))`. All edits of one session merge into one Undo step the way shape edits do (same `setShow` path; test it with the journey's single Undo).
  - Close the session (`setSpacing(null)`) on **Done**, Esc, a set change, a selection change, or when any of its ids leave the show (same effect pattern as the shape's at ~644).
  - Panel (a `<section aria-label="Adjust spacing">` at the top of the Select tab, like the shape's): the hole in words ("A 1-spot hole between B3 and B4", "No hole found in this form."), "For a line, curve, or closed form."; mode buttons as `aria-pressed` toggles: **Slide B1's end**, **Slide B6's end** (open forms only), **Spread**; `ShapeInfo` for the selected ids; when `carriesInto` gives a last set L < last set of the show, one more line "Biggest step out of set L: …" from `moveSteps(show, L + 1)` over the ids, with the same words and colors; then "Who moves", the `whoMoves` lines (sets text = this set, or "sets X–Y" with the carry range), a **Copy** button (`navigator.clipboard.writeText(lines.join('\n'))`, says "Copied" for 2 seconds), and **Done**.

- [ ] **Step 4:** `npm run typecheck && npm test && npm run build && CHROME=/usr/bin/google-chrome node scripts/journeys.mjs` → all pass.

- [ ] **Step 5: Commit** `Adjust spacing in the Select tab: Slide or Spread, live, with who moves`.

### Task 3: Docs, screenshot, ship

**Files:**
- Modify: `docs/HOW-TO.md` (new **Adjust spacing** paragraph after **Swap spots**, line ~285), `README.md` (feature list line), `PLAN.md` (line 97 → `[x]` with what shipped; follow-ups: blocks by hand), `DECISIONS.md` (append `## 2026-12-08 HH:MM EST: Adjust spacing`, Who: Jason chose A, the name, the slide side by the director, closed forms; Claude chose the rest, *Jason can veto*)
- Modify: `scripts/screenshots.mjs` (new shot `adjust-spacing`: sample show, a line with a deleted performer, panel open on Spread), `docs/img/adjust-spacing.png`

- [ ] **Step 1:** Write the guide paragraph: when to use it (a student quit and you've deleted their dot), how (select the rest of the line, curve, or circle; **Adjust spacing**; **Slide** or **Spread**; **Done**), that it carries through holds unless **This set only**, that blocks are done by hand, and the who-moves list with **Copy**. Picture `img/adjust-spacing.png` with alt text.
- [ ] **Step 2:** `CHROME=/usr/bin/google-chrome node scripts/screenshots.mjs adjust-spacing`, then read the image.
- [ ] **Step 3:** `npm run typecheck && npm test && npm run build` → PASS (guide.test checks the picture).
- [ ] **Step 4:** Commit, push `claude/adjust-spacing`, open the PR, run `/tmp/mergegreen.sh`, confirm the main run.
