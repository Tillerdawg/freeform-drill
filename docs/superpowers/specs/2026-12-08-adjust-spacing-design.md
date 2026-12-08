# Adjust spacing: design

2026-12-08. Agreed with Jason in chat; the PLAN.md item "Midseason rewrites." The tool is called **Adjust spacing** (Jason).

## Why

A student quits midseason and the director chooses to delete their spot from the drill. Deleting a dot from a drill form creates a hole. If there is enough time to do so, the director may choose to close the hole, form by form: some holes are worth closing, some aren't (a gap at the end of a line hides better than one in the middle of a block). Today directors do it on the field, by telling the students around the hole where to go, or they pay the drill writer to rewrite. **Adjust spacing** lets the director do it in the drill, for free, and gives them the list to read at rehearsal.

## Goals

- In any set, the director selects the performers left in a line, curve, or closed form (a circle, an oval, a box outline) and chooses **Adjust spacing**.
- Two ways, as directors do it (Jason):
  - **Slide**: a hole near one end. Performers between the hole and the end the director picks each move up one spot along the form; spacing doesn't change; the form is a spot shorter at that end. The director picks the side (Jason: every form is its own call).
  - **Spread**: a hole toward the middle. The two end performers stay; everyone else is re-spaced evenly along the same line or curve.
- FreeFORM suggests one (by how near the hole is to an end), and the director can switch.
- A closed form has no ends, so it gets **Spread** only: everyone re-spaced evenly around it, keeping its shape (Jason).
- The result is visible before leaving it: what moves, the biggest step, close passes, and the later sets it carries into.
- A **who moves** list to read at rehearsal.

## Non-goals

- Blocks (a hole with performers beside, in front, and behind). The director handles those by hand (drag, **Swap spots**), or leaves the hole (Jason).
- Finding forms automatically, or closing holes from **Delete**. The director always picks the form.
- Deciding when a hole should be closed. That's the director's call; FreeFORM never closes one on its own.
- A range-of-sets picker. The edit carries forward through holds like any other edit, and **This set only** stops that.

## Anti-goals (a failure even if it works)

- Moving anyone the director didn't select, or an uneven step or a jump: moves stay straight, one step size (the even-steps rule).
- A Spread that cuts a curve's corner: spots stay on the form's own bend.

## How it works (Claude's calls, Jason can veto)

**Where.** An **Adjust spacing** button in the Select tab, beside **Swap spots**, when 3 or more performers are selected in a set (not mid-move). It opens the same way a shape does: options in the Select tab, live on the field, **Done**, Esc, and Undo, all one Undo step.

**Order along the form.** The selected spots are put in order as a chain: start from the spot farthest from the group's middle, then nearest neighbor each time (the way `chainOrder` builds follow-the-leader order). The form's path is a smooth curve through the chain (a centripetal Catmull-Rom spline), so a straight line stays straight and a curve keeps its bend.

**Closed forms.** The form is closed when the chain's two ends are no farther apart than the widest space between neighbors along it (the hole itself may be that space). Then the path is a closed spline through the chain, the hole is still the widest space, and only **Spread** is offered.

**Finding the hole.** The widest space between two neighbors along the path. It's a hole only if it's at least 1.5 times the usual space (the median of the others); otherwise: "No hole found in this form." Two missing students (a gap about three spaces wide) close by two spots.

**Slide.** Missing spots m = round(gap ÷ usual space) − 1. The performers on the side the director picks each take the spot m places along, toward the hole; the other side's spots don't change. The hole's own spots are on the path, evenly between its two neighbors. The two sides are named by their end performers (**Slide B1's end** and **Slide B8's end**); FreeFORM picks the side with fewer performers to start (Jason: the director chooses, in context).

**Spread.** The two ends stay. Everyone between is placed at even distances along the path, in the same order. On a closed form, the performer farthest from the hole stays put and everyone is evened out around the closed path, in order.

**Suggestion.** **Slide** (the shorter side) when it moves no more than a third of the form; otherwise **Spread**. Closed forms: **Spread**.

**What it shows.** In the options: the hole's size ("a 1-spot hole", "2 spots"), the same live readout the shapes have (biggest step into the set with big or very big in words, close passes, the later sets it carries into, from `carriesInto`), and the biggest step out of the last set it changes, since that move changes too. A selection that isn't a line or curve (a block) may give an odd result; the readout and Undo cover it, and the options say "For a line, curve, or closed form."

**Who moves.** Under the options, one line per moved performer, in rank order: "B5: 1.5 steps toward Side 1", with the direction in drill words (toward Side 1 or 2, toward the front or back, or both, by the bigger part first), and the sets it covers ("sets 8–11"). A **Copy** button puts the list on the clipboard to paste into a message or a set note.

**Edits.** One call: `placeInSet(show, set, moves, base)`, so holds carry forward as usual and **This set only** works as it does for any edit. New engine code in `src/engine/closeHole.ts` with unit tests. Nothing new is saved in the show file.

## What's left to the builder

The spline's exact form, the wording of messages, and the panel layout, following the shape options' look.

## Approaches considered

- **A. Adjust spacing on a selected form** (picked by Jason): the director picks each form; matches "every hole is its own call."
- **B. Built into Delete**: one row per set. Rejected: FreeFORM would have to guess each set's form, and a wrong guess right on Delete is the worst place for one.
- **C. Redo the form with Line or Arc**: almost no code, but no freehand curves, no Slide, and no who-moves list.
