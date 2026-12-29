# How to use FreeFORM Drill

This guide walks you through writing a show in FreeFORM Drill, from an empty field to dot sheets in your students' hands and the drill on their phones. It's written for band directors and drill writers. You don't need to have used Pyware or UDB before, but if you have, most of this will feel familiar.

FreeFORM runs in your web browser. The front page, <https://freeformdrill.org/>, says what it is; click **Start writing a show** there (on a computer or an iPad, it's also at the top of this guide), or go straight to <https://freeformdrill.org/app/>. There's nothing to install, no app in the App Store, and no account to make. Write drill on a computer or an iPad. On a phone, FreeFORM only shows the drill the way your performers see it, so it asks for a show link. (Share links made before the editor moved to /app/ still work.)

The pictures in this guide come from a small sample show (47 performers, 4 sets) that ships with the code. The pictures of warnings come from its practice show, the same drill with a few problems left in (see [Review the whole show](#review-the-whole-show)). Your screen will look the same, just with your own drill on it.

## Contents

1. [Before you start](#before-you-start)
2. [A quick tour of the editor](#a-quick-tour-of-the-editor)
3. [Set up a new show](#set-up-a-new-show)
4. [Add performers](#add-performers)
5. [Select and move performers](#select-and-move-performers)
6. [Sets, counts, and the timeline](#sets-counts-and-the-timeline)
7. [Shapes: lines, arcs, curves, circles, polygons, stars, spirals, blocks, and letters](#shapes-lines-arcs-curves-circles-polygons-stars-spirals-blocks-and-letters)
8. [Rotate, stretch, and flip](#rotate-stretch-and-flip)
9. [Paths: straight, follow the leader, and custom](#paths-straight-follow-the-leader-and-custom)
10. [Step-offs and turning moves](#step-offs-and-turning-moves)
11. [Props](#props)
12. [Step-size and too-close warnings](#step-size-and-too-close-warnings)
13. [Review the whole show](#review-the-whole-show)
14. [Dot labels](#dot-labels)
15. [Markup and notes](#markup-and-notes)
16. [Play it back](#play-it-back)
17. [Add your music](#add-your-music)
18. [Print dot sheets and drill charts](#print-dot-sheets-and-drill-charts)
19. [Make a video](#make-a-video)
20. [Send the show to your performers](#send-the-show-to-your-performers)
21. [What performers see on their phones](#what-performers-see-on-their-phones)
22. [Using an iPad](#using-an-ipad)
23. [Saving, backing up, and opening files](#saving-backing-up-and-opening-files)
24. [Keyboard shortcuts](#keyboard-shortcuts)
25. [If something goes wrong](#if-something-goes-wrong)

## Before you start

You'll want a computer or an iPad to write drill. FreeFORM needs a current version of Chrome, Edge, Firefox, or Safari, or iPadOS 16.4 or later (any iPad from 2017 on). If your browser is too old, you'll get a page that says so.

Phones only get the performer view. That's on purpose: a phone screen is too small to write drill on, but it's perfect for a student checking their spot.

**If the site won't open at school** ("This site can't be reached" or a blocked page), your school's web filter is probably stopping it. New websites are often blocked until the filter companies review them. Try it on another network, like at home or on your phone's hotspot, and ask your technology department to allow freeformdrill.org. [The page for technology departments](https://freeformdrill.org/it/) lists every address FreeFORM uses, how it works offline, and where data goes, so you can send them that link.

**On a school Chromebook,** check before you rely on the autosave. Many schools set Chromebooks to clear everything in the browser when you sign out, which would take your shows with it. Save to a file (Google Drive works) at the end of every session, and use **Import…** to open it next time.

One thing to know up front: **your shows are saved in the browser you're using.** FreeFORM saves every change automatically, but only on that computer, in that browser. If you clear your browser data, or switch from Chrome to Safari, your shows won't be there. Use **Save** often to keep a file you control (see [Saving, backing up, and opening files](#saving-backing-up-and-opening-files)).

## A quick tour of the editor

![The FreeFORM editor with the sample show on set 2](img/editor.png)

From top to bottom:

- **The top bar** has the logo, then the show's name. Click the name for the show menu: **My shows…** (every show in this browser), **New show…**, **Import…**, **Show settings…** (the show's name, the field, the hashes, and letters or dots), the save buttons, and **Get a show back…**. Beside the name, a word or two says whether your work is saved (see [Is my work saved?](#saving-backing-up-and-opening-files)). On the right are **Share…**, **Export** (**Print…** and **Video…**), **Find set or performer…** (just **Find…** in a smaller window), **Help** (in three groups. **Learn**: the **How-to guide**, which opens this guide in a new tab at freeformdrill.org/guide/, the **Getting started checklist**, **Send it to your band**, and **Get a show back**. **Examples**: **Try the sample show**, a finished show to look around in, and **Try the practice show**, the same show with three problems to find and fix. **FreeFORM Drill**: **Send feedback**, a short form to report a problem or suggest something (it goes straight to the developer, with no account needed), **Support FreeFORM**, a tip jar on Ko-fi (FreeFORM is free either way), **About FreeFORM Drill**, the front page, **See the code on GitHub**, where FreeFORM Drill's code, plan, and decision log are open for anyone to read, and **Open-source credits**, the open-source work FreeFORM Drill is built with and each one's license), **View** (on/off settings, each with a check mark when it's on: **Sidebar on the left**, **Timeline at the top**, **White field**, or **White floor** for a court or custom floor, and on a computer, **Large buttons**, which makes every button and box at least 44 by 44 pixels, the size they are on an iPad, for easier clicking, with a little less room for the field; this browser remembers your choices), **Support FreeFORM**, the green button with a coffee mug, a tip jar on Ko-fi (FreeFORM is free either way; in a smaller window it's **Support**, then just the mug), and at the far right the sun/moon button, which switches between dark mode and light mode. When the window gets narrow, **Find set or performer…** becomes **Find…** and **Support FreeFORM** becomes **Support** first. If that's still not enough room, **More** appears at the right end and holds the ones that don't fit, by name: the sun/moon button goes first (as **Dark mode** or **Light mode**), then **View**, **Help**, **Find**, **Export**, and **Share**. **Support** is the last to go. Until you click it, FreeFORM follows your computer's or iPad's own light or dark setting. The field looks the same either way. The front page has **Support FreeFORM** beside it too. The front page and this guide have the same sun/moon button at the top right, and all three remember the same choice.
- **The drill toolbar** has **Select** and **Add performer** at the left, then **Shape**, **Mirror**, **Rotate and scale**, **Path**, **Labels**, **Snap to grid**, **Reset to set**, **Grid**, **Markup**, and **Move**. Every tool stays in its place, whatever you've picked: a tool you can't use yet is grayed out, and its tooltip says what it needs ("Select 2 or more performers"). In a smaller window, **Mirror**, **Rotate**, **Path**, **Labels**, **Markup**, and **Move** show just their pictures. Hold the mouse over one to see its name. **Delete** is at the right end, in red with a trash can, away from **Select** and **Add**. It names what it deletes (**Delete P4**, **Delete 6**). On an iPad or in a narrow window, **Shape** stays in the main row and **More tools** opens the other tools below it. At the right end are Undo, Redo, the timeline button, and the sidebar button. Those two are green while their panel is showing. Hold the mouse over any button to see what it does and its keyboard shortcut, if it has one.
- **The field** is in the middle. You're looking at it from the press box: the front sideline is at the bottom and Side 1 is on the left. To move around, scroll, or drag with the right mouse button (the wheel button works too). Plain dragging on open field draws a selection box instead. Pinch (or hold ⌘ or Ctrl and scroll) to zoom. The zoom buttons sit in the field's top-right corner: **−** and **+** zoom out and in, the number between them is how far you're zoomed (100% shows the whole field), and **Fit** zooms back out to the whole field. **Pan**, beside **Fit**, is for an iPad or a trackpad: while it's on, a plain drag (one finger, the Apple Pencil, or the mouse) moves the field instead of selecting. Click it again to go back to selecting.
- **A white field.** If you'd rather write on paper colors, choose **View → White field**. The turf turns white with black lines, letters, and labels. Selected performers keep their gold, with a dark ring, and step warnings keep their colors on a dark edge. Choose it again to switch back. On a basketball court or a custom floor, the same choice says **White floor**. It only changes what you see on this computer or iPad: printed charts are always black on white, and videos stay green. Phones have their own **White field** button.

  ![The sample show on a white field](img/white-field.png)
- **The timeline** runs across the bottom. Each set has a numbered button, and each move between sets starts with where it goes from and to (**2 → 3**), then shows its counts, measures, and biggest step size, plus the new tempo where one starts (**132 bpm**). Movement names show on the moves, drawn over the recording's waveform so it never hides them.
- **The sidebar** on the right (or the left, under **View**) works like FileMaker's inspector. Its top two lines are always there: the set you're on (with its counts and measures) and what you've picked (**Nothing selected**, **G1 Jude Patel, Color Guard**, or **30 selected: F1–4, K1–4, and 22 more**). A group shows its rank codes, with performers in a row shortened to a range: **F1–4** is Flute 1 through 4, which also tells you what the small numbers over the picked dots are. When they don't all fit, the line ends with how many more performers there are. Hold the mouse over it to see the whole list. Under them are four tabs, each with its own picture, and they stay in place: nothing moves around when you pick something.
  - **Set**: the set's name (click it to rename it, or to renumber every set), **Counts**, **Lands on count**, **Measures**, **Tempo from here**, which movement it's in, **Ensemble notes**, and **Sets list…** (every set in one table). **Delete set** sits at the bottom, away from the rest.
  - **Select**: **Lasso**, **Add to selection**, **Select all**, picking a section, **Copy spots** and **Paste spots**, and the name, section, notes, and spot of whoever you've picked.
  - **Show**: **Movements**, **Sections**, **Props**, **Picture to trace**, and **Roster**, the things that belong to the whole show.
  - **Review**: every problem FreeFORM checks for (see [Review the whole show](#review-the-whole-show)). The number on the tab says how many are left to check.

  The tabs don't switch on their own when you pick something, so you stay where you were. The sidebar button (at the right end of the toolbar) shows and hides the sidebar.

## Set up a new show

Click the show's name in the top bar, then **New show…**, to start a show. A box asks for the show's **Title**, what it's **Written on**, and its **Sections**. Written on is a **Football field** (pick its **Hashes**: **High school**, **College / DCI**, or **NFL**), a **Basketball court** (pick its **Court**: high school, middle school, college, NBA, WNBA, or international), or a **Custom floor** with its **Wide** and **Deep** in feet (see step 2 below). It starts on whatever your last new show used, so a winter guard writer doesn't have to pick the floor every time. You can change it later in **Show settings…** (under the show's name).

**Sections** lists each section's letter and name. Use your own letters from the start: the letter begins each performer's label (A1, A2), on the field, on paper, and on phones. Each section needs its own letter. If you type one another section already has (capitals don't matter, so c and C are the same), FreeFORM says which section has it, and **Start the show** waits until every section has a letter of its own and a name. **+ Section** adds a row, **×** removes one, and **FreeFORM's list** puts back FreeFORM's sections. Your next new show starts with the list you used. Click **Start the show**. The show you had open stays in this browser: **My shows…** opens it again (see [Several shows: Opener, Ballad, Closer](#saving-backing-up-and-opening-files)).

![The New show box, set to a custom floor](img/new-show.png)

When the field has no performers, the **Add performers** note in the middle of the field has three ways to begin. **Enter section counts** asks how many are in each section and places them in rows on the front hash, 2 steps apart and centered on the 50, so you have a formation to start from (Undo takes it back). Each section's letter and name are there to change too, with the same rule: a letter belongs to one section. Letters you change there become your next new show's list. **Import a roster** brings in a list from Excel (see **Names** under [Add performers](#add-performers)). **Or place them one at a time** turns on **Add** so you can click the field for each one. Below those, **Open the sample show** opens a finished 47-performer show to look around in, and **Import drill…** opens a show file. The field is set in **Show settings…** (your first visit opens a high school football field). A show from another computer, by its link or recovery code, opens from **My shows…**. **Help** (in the top bar), then **Try the sample show**, opens the sample any time, as a show of its own, so yours stays in **My shows**.

![The Add performers note on a blank field](img/start.png)

![Enter section counts, with Clarinet being given a letter Cymbals already has](img/section-counts.png)

**Getting started, step by step.** New to FreeFORM? Click **Help**, then **Getting started checklist**, on any show, for a short checklist: put performers on the field, add the next set, move performers to their new spots, watch the move, and check for problems in **Review**. When all five are done, it offers **Send it to your band** (see [Send the show to your performers](#send-the-show-to-your-performers)). On a blank field, the note becomes its first step, with the same buttons. Once you're placing performers, it moves to the field's bottom-right corner. Each step ticks itself off when you do it, and the next one says how. Nothing is locked: do things in any order. **Fold** shrinks it to one line, and **Close** turns it off for that show.

![The getting-started checklist](img/getting-started.png)

1. **Name it.** Type the title in **New show…** when you start the show, or change it later in **Show settings…** (click the show's name in the top bar). It prints on every dot sheet and chart.
2. **Pick your field.** You picked it when you started the show, and **Show settings…** (under the show's name) changes it: **Football field**, or **Basketball court** and **Custom floor** for indoor shows (more on those just below). For a football field, the **Hashes** menu under it picks **High school**, **College / DCI**, or **NFL**. FreeFORM draws the field the way drill software does, with whole-step hashes:

   | Level | Sideline to hash / hash to hash / hash to sideline |
   |---|---|
   | High school | 28 / 28 / 28 steps |
   | College / DCI | 32 / 20 / 32 steps |
   | NFL | 36 / 12 / 36 steps |

   If you change the hashes after you've written drill, FreeFORM asks whether performers should keep their places relative to the hashes (on the hash stays on the hash) or keep their exact spots on the field.

   **Indoor shows.** **Basketball court** draws a court with its lines. Courts come in different sizes, and their lines change with the level of basketball played on them, so the **Court** menu under it picks one:

   | Court | Size | Three-point line | Lane |
   |---|---|---|---|
   | **High school, 84 by 50 ft** (the starting choice) | 84 by 50 feet | 19 ft 9 in | 12 feet wide |
   | **High school, 94 by 50 ft** | 94 by 50 feet | 19 ft 9 in | 12 feet wide |
   | **Middle school, 74 by 42 ft** | 74 by 42 feet | 19 ft 9 in | 12 feet wide |
   | **College (NCAA), 94 by 50 ft** | 94 by 50 feet | 22 ft 1¾ in (21 ft 7⅞ in in the corners) | 12 feet wide |
   | **NBA, 94 by 50 ft** | 94 by 50 feet | 23 ft 9 in (22 ft in the corners) | 16 feet wide |
   | **WNBA, 94 by 50 ft** | 94 by 50 feet | 22 ft 1¾ in (22 ft in the corners) | 16 feet wide |
   | **International (FIBA), 28 by 15 m** | about 92 by 49 feet | 6.75 m (6.6 m in the corners) | 4.9 m wide |

   College, NBA, WNBA, and international courts also show the small arc under each hoop. Pick the one that matches the gym you'll perform in. If yours is another size, use **Custom floor** instead. **Custom floor** is a plain floor or tarp: type how **Wide** and **Deep** it is in feet. Indoors, coordinates read from the center line and the nearer front or back edge, like "3 steps Side 1 of center, 2.5 steps behind Front Sideline" on a court or "… behind Front Edge" on a floor. The step grid works the same as outside. If you switch a show you've already written onto a floor, performers keep their spots in steps, and FreeFORM tells you if any end up off the floor. **Place exactly** is for football fields only for now.

   ![An indoor show on a basketball court](img/court.png)
3. **Letters or dots.** By default each performer is drawn as their section letter. FreeFORM draws its own letters, each built around a dot at the performer's exact spot, so you can tell exactly where they stand: the dot sits on the H's crossbar, in the middle of the O, and where the K's arms meet. A two-letter section like TP gets the dot between its letters, and a three-letter one gets it in the middle letter. A performer's number shows when you select them or point at them, which keeps a full band from turning into a wall of numbers. Zoom to 300% or more and every number shows, since there's room. The same letters are on printed charts, where every number shows beside its letter, on students' phones, and in videos. In **Show settings…**, switch **Letters** to **Dots** if you'd rather see plain dots labeled P4.
4. **Check your sections.** Open **Sections** in the sidebar.

![The Sections list](img/sections.png)

FreeFORM's list is Flute (F), Clarinet (K), Alto Sax (A), Tenor Sax (X), Trumpet (P), Mellophone (H), Trombone (N), Baritone (E), Tuba (T), Snare (S), Quads (Q), Bass Drum (B), Cymbals (C), and Color Guard (G). There's no front ensemble, since they usually stay put, but you can add one. You don't have to use FreeFORM's letters: set your own in **New show…** or **Enter section counts**, or change them here.

Each row shows the section's letter, name, and how many are in it. **Edit** on a row opens what you can change; **Done** closes it.

In the Sections list you can:

- Rename a section or change its letter, under **Edit**. Each section needs its own letter, since two sections with one letter would both have an A1. If you type a letter another section has, nothing changes: FreeFORM says which section has it, and the box goes back to the old letter when you click away. To swap two sections' letters, give one a spare letter first. A show from an older file can have two sections that share a letter; they're flagged in red, and **Review** lists them, until you give one its own.
- Give a section a color with the **Color** swatch under **Edit**. Its dots show in that color on the field, on phones, and on printed charts. **Clear colors** goes back to plain dots.
- Change how many are in a section with **How many** under **Edit**. Type a bigger number to add players: they get the next numbers and wait in a row on the front sideline, centered on the 50, in every set. They're picked when they arrive, so you can drag them right into place. Type a smaller number and FreeFORM asks which players go: pick them on the field (Shift-click for more than one), and the note under the section lists who you've picked. **Remove** takes them out of the whole show, drill and all, and Undo brings them back.
- Delete a section with **Delete** under **Edit**. If it has performers, you pick where they go. (New sections are added from **Add**; see below.)
- Move performers to another section: select them on the field, then pick the new section from **Section** in the sidebar's **Select** tab (see [Select and move performers](#select-and-move-performers)).
- Reorder the list by dragging the dotted grip at the left of a row, or use **Sort** for score order, by letter, or by name. Dot sheets print in this order.
- Renumber a section with **Renumber…** under **Edit**: **Close the gaps** (X4, X5, X6 become X1, X2, X3), **Left to right** (Side 1 to Side 2), or **Front to back** (rank by rank), as they stand in the current set.

If your program always uses the same sections, set them up once and choose **Starting list → Use this list for new shows**. New shows in that browser will start with your list (**New show…** and **Enter section counts** keep it up to date too). **Back to FreeFORM's list** undoes it. When a Pyware file doesn't say which instrument each symbol is, FreeFORM names its sections from your list.

## Add performers

![The Add menu: a set, a section's performers, or a prop](img/add-performers.png)

**Add performer** is two buttons in one. The main part places performers of the section in its name: **Add performer (P)** places trumpets. The **▾** part opens its menu, where you pick another section, a set, or a prop. The main button always adds performers, whatever you picked last.

After **Start the show** you land on a blank field with the **Add performers** note in the middle (see [Set up a new show](#set-up-a-new-show) for its three ways to begin). To place performers one at a time, use the **Add** menu:

1. Click **Add**'s **▾** and pick a section under **Performers**. For a section that isn't there yet (a drum major, a soloist), click **Create New Section**, type its name and letter, and click **Add**: it's made and picked in one step. The letter has to be one no other section uses; if it's taken, FreeFORM says which section has it. Later, **Add performer (P)** (or whichever section you used last) picks up where you left off, and so does the A key.
2. Click the field wherever you want each one. They're numbered in order: P1, P2, P3, and so on.
3. Press **V** or Esc (or click **Select**) when you're done.

Performers are part of the whole show, so a performer you add appears in every set, on the same spot, until you move them.

**Names.** Each dot can have the name of the student who marches it. Click a dot and type the name in **Name**, in the sidebar's **Select** tab. The **Roster** list (in the **Show** tab) shows every dot and its name.

![The Roster list](img/roster.png)

If you already have your roster in a spreadsheet, use **Import a list…** in Roster. Copy the cells from Excel and paste them, or choose a CSV file. FreeFORM reads the column headers (Name, or First and Last; Instrument or Section; Dot or Label), and you can fix any column it reads wrong. It shows you what will happen to every row before anything changes:

- A row with a dot (P4) names that dot, or adds it if it doesn't exist yet.
- A row with only an instrument names that section's next unnamed dot, or adds a new one.
- An instrument that doesn't match any section (say, a bassoonist who marches baritone) asks you which section those players go in.

New dots from an import wait in rows on the front sideline, centered on the 50. The whole import is one step, so a single Undo takes it all back.

Names are saved with the show and print on dot sheets. Plain share links leave the roster's names out, since anyone with the link could read them. Notes go along as you wrote them, so a name typed in a note ("Sarah, watch your interval") goes too. Keep names out of notes in a show you send by plain link. **Share…** checks for you: if a roster name shows up in a note, a performer note, text on the field, a set name, or the title, **Send this version** names them in a warning above the link. Take the names out, or use **Keep phones up to date**, which locks the show. Locked hosted links keep them (see [Send the show to your performers](#send-the-show-to-your-performers)).

## Select and move performers

With **Select** on:

- **Click** a performer to select them.
- **Shift-click** to add or remove performers from the selection.
- **Drag a box** on open field to select everyone inside it.
- **Option-drag** (Alt-drag on Windows) on open field to draw a **lasso**: a freeform outline around the performers you want, for shapes a box can't fit, like one side of an arc. Everyone inside the outline is selected when you let go.
- **Drag** any selected performer to move the whole selection.

On a touch screen there's no Shift key, so turn on **Add to selection** in the sidebar's **Select** tab. Every tap, box, or lasso then adds to what's already selected. There's no Option key either, so turn on **Lasso**, next to it, and dragging on open field draws a lasso instead of a box. (Shift and Option work together too: Shift-Option-drag adds a lasso's performers to the selection.)

The Selection area also has **Select all** (⌘A, or Ctrl+A on Windows) and **Select a section…**, which picks every performer in that section. With two performers selected, it shows how many steps apart they are.

**Moving performers to another section.** Select them, then pick the section from **Section** in the Selection area. They move to it for the whole show and keep their spots in every set. They're numbered after the section's performers, so with T1, T2, and T3 already there, two baritones become T4 and T5. (If you pick performers from more than one section, **Section** reads **Mixed** until you choose one.) To fill the gap they left, open **Sections**, then on their old section use **Edit**, **Renumber…**, **Close the gaps**.

**Copying spots from one set to another.** Select performers, click **Copy spots** (⌘C, or Ctrl+C), go to another set, and click **Paste spots** (⌘V, or Ctrl+V). The same performers go back to the same spots. This is handy for a picture that comes back later in the show.

**Grid** (in the toolbar) sets how dragging and adding land: on a **Whole step**, **Half step**, or **Quarter step** grid, or anywhere (**Free**). If performers are already off the grid (after a rotate, a shape, or an import), select them and click **Snap to grid** to round them onto the grid (with **Free** chosen, onto whole steps). FreeFORM warns you if two performers would land on the same spot.

**Groups.** A group is a name for performers you select again and again. Every new show starts with four: **Woodwinds**, **Brass**, **Battery**, and **Color Guard**, matched to your sections by letter (a group whose sections your show doesn't have is left out). To make your own, like **Front arc**, select them (with **Select a section…**, a box, or Shift-click), then click **Save as group…** in the sidebar's **Select** tab and type a name. After that, the group's button there selects them in one click, and Shift-click (or **Add to selection**) adds them to what's already picked. Groups can overlap: select **Brass**, Shift-click **Woodwinds**, and save that as **Winds**.

A group keeps whole sections whole. If everyone in a section was selected when you saved it, the group holds the section, so a trumpet you add later is in every group that holds Trumpets. Anyone from a section you only picked part of is held one by one. A group made only of whole sections also starts your next **New show…**, matched by section letter (**Winds** holds F, K, A, P, and the rest). Deleting or changing one of those changes what your next new show starts with too.

![Group buttons in the Select tab](img/groups.png)

The **Groups** list in the sidebar's **Show** tab, under **Sections**, says what each group holds. Its **Show** button dims or hides a whole group, the same way as a section. **Edit** renames a group, **Use the selection** makes it the performers selected now, and **Delete group** takes it away (Undo brings it back). The sample show has the four, plus **Winds** to show how groups overlap. Groups are only for writing: they don't print or show on phones.

**Dimming or hiding sections.** When the field is crowded, open **Sections** in the sidebar and click the **Show** button on a section's row. It cycles **Show**, **Dim** (drawn faint, with no labels), and **Hide**. Dimmed and hidden performers can't be clicked, boxed, or picked by **Select all**, and their paths aren't drawn, so you can write the guard without grabbing the horns. **Show all** brings everyone back. This only changes your view in the editor, in this browser: printed charts and phones always show everyone.

**Reading coordinates.** Click one performer and the sidebar's **Select** tab shows exactly where they are, in standard drill language. On the field, the one performer you picked gets a gold ring in four pieces, so you can find them under the mouse. The note in the bottom-left corner of the field that starts with **Pointer:** is where the mouse is, not where the performer stands.

![A selected performer's coordinate in the sidebar](img/coordinates.png)

Coordinates read side to side first, then front to back, from the nearest yard line and the nearest sideline or hash, rounded to quarter steps. For example: "2 steps outside the Side 2 45, 2 steps in front of Front Hash," "Splitting 40 and 45 on Side 1," or "On the 50." Open **All sets** to see that performer's spot in every set.

**Step size.** Under the coordinate, the sidebar gives that performer's exact step size for the move into the set, even a normal one, like "Move into set 3: 8.3-to-5, 16 counts." A delayed step-off says how many counts they actually move ("12 of 16 counts"), and a hold says so. The line under it, **Half time**, is the same move marched on every other count, so each step is twice as long: an 8-to-5 move is a 4-to-5 at half time. Use it to see whether a move will look as big as you want before you write it that way. Performers see the half-time step on their phones too, under their step. A step past the warnings says so in words (a big step, a very big step), not only in color.

**Placing someone exactly.** **Place exactly (this set)** is open right under the coordinate (click its name to fold it away). Fill in the steps, inside or outside, the side and yard line, then the steps in front of or behind a sideline or hash, and click **Place**.

**Moves carry forward through holds.** When you move someone in a set, every later set where they were still standing on their old spot (holding) moves with them, up to the first set where you'd already put them somewhere else. So if you add performers, then place them in set 2, they stay there in sets 3, 4 and on until you move them again, and drill you've already written for later sets is never changed. This works the same for dragging, shapes, flips, rotating and stretching, snapping, and **Place exactly**.

**This set only.** Sometimes you want a change to stay in one set: a push forward for a 4-count hit that settles back into the next set's arc, say. Check **This set only** in the sidebar's **Select** tab. While it's on, anything you move in this set (performers or props) stays put in the later sets where they were holding, so they march out to the new spot and back. The line under the box tells you which later sets that is, like "Changes here carry into sets 8–9, where they hold." The strip at the top of the sidebar says **this set only** while it's on, so you don't forget it. Uncheck it to go back to carrying forward. It starts off every time you open FreeFORM.

**Find set or performer… → Find performer** searches by name, dot code, section, or group. Pick a result to select and center the performer on the field where you are, or pick a group to select everyone in it. A dimmed or hidden section is shown when you pick one of its performers.

**Find set or performer… → Find a tool** finds a tool when you know what you want to do but not where it is. Type it in your own words, the way you'd say it at rehearsal: **gate turn**, **page** (a set), **print charts**, **counter-march**, **close the hole**. Each result says where the tool lives. Picking one opens it when FreeFORM can (**Print…**, **Share…**, the **Sets list**, **Review**, a new set, and so on); tools that work on a selection, like a gate turn, say what to select and where to find the tool.

**Reset to set** in the toolbar puts the selected performers back where they were in the set before, so you can start their move over.

## Sets, counts, and the timeline

Once your first performers are on the field, **Add your next set** appears on the timeline. **Getting started** opens the checklist. Select a group on your next set for a tip on using **Shape**. You can dismiss either tip.

![The timeline](img/timeline.png)

A set is one picture of the drill, and the move into it takes a number of counts. Set 1 is the opening set, so it has no move into it. A set's **Counts** are the counts of the move *into* it: 16 counts on set 3 means it takes 16 counts to get from set 2 to set 3.

**Between sets, you're previewing.** When the playhead is partway through a move, the field shows where everyone is on that count, but you can't move or add performers there: edits go on a set. The sidebar shows this in place of the set's name, for example **Ct 6 of 16, go to Set 3**. When a warning in **Review** takes you to a count between two counts, like 7.5, it says **Ct 7.5**, the same count the warning gives. Click it to jump to set 3. If you try to drag or add a performer mid-move, a note at the bottom of the field says the same thing.

- **+ Set**, at the right end of the timeline's top row, adds a set 16 counts after the one you're on, and the sets after it move along. (**Add performer**'s **▾**, then **Set**, does the same.) The new set starts as a copy of the one you were on, so you only move the people who move.
- Change a set's **Counts** and **Measures** in the sidebar's **Set** tab, next to its name. New counts take effect when you press Enter or tap away, so the set doesn't jump around while you type. Type measures the way the score numbers them (a pickup bar is m. 1).
- Or type where a set lands with **Lands on count**, under **Counts** (the opening set is count 0, as in the **Sets list**). With **Later sets move too** checked, every later set moves by the same number of counts, the same as changing **Counts**. Uncheck it to keep the later sets where they are: the move after this set gets longer or shorter to make up the difference. Each move keeps at least 1 count.
- Change the tempo partway through with **Tempo from here**, under **Measures**. It works like a tempo marking at a rehearsal letter: it starts at that set and holds until another set changes it. So to play the move from set 5 to set 6 at 144, type 144 on set 5. (**Counts** and **Measures** are for the move *into* the set. The **Set** tab labels that move, such as **Move 2 → 3**.) After importing a show, check the move on either side of a tempo change against your score. Set 1 shows the opening tempo, which you edit beside Play on the timeline (**♩ =**). **Inherited** shows the tempo that carries over when the set doesn't start a new one. The **×** next to a tempo takes the change away. On the timeline, a move with a new tempo says so (**132 bpm**), so you can see every tempo change at a glance. The sample show has one, starting at set 2. (See [Play it back](#play-it-back).)
- **Delete set** (at the bottom of the sidebar's **Set** tab) removes the set you're on, after asking. **Delete** on the toolbar (at the right end, in red with a trash can) deletes what you've picked: **Delete P4**, **Delete 6** (six performers), **Delete prop**, or **Delete markup**. It asks first. The Delete key never deletes a set. Until you name a set yourself (see below), the sets stay numbered in order: delete set 7 of 8 and the old 8 becomes 7. Adding a set in the middle moves the later ones up a number the same way. Sub-sets keep their place after the set before them and stay lettered in order (the old 8A becomes 7A).
- **Click a set's button** on the timeline to go to it, or click any count to see where everyone is on that count. With a keyboard, Tab to a set's button and press Enter or Space. To jump farther, use **Find set or performer… → Go to set** and type a set name or a measure, such as **m. 7**.

- **Drag a set's button** to move it to a different count. The sets around it stay where they are.

**The sets list.** **Sets list…**, under **Ensemble notes** in the sidebar's **Set** tab, opens every set in one table: the count it lands on, its **Counts**, **Measures**, **Tempo from here**, the biggest step anyone takes into it, how many warnings it has, and its ensemble notes. Type in any box to change it, the same as on the **Set** tab, and Undo takes it back. It's the quick way to lay out a movement from the score before you write any dots: type each set's **Counts** and **Measures**, and Tab takes you along the row and on to the next set. **Sort by** puts the sets with the **Biggest step** or the most **Warnings** on top, so the hard moves are easy to find in a long show. A big step says **big** or **very big** next to its color, and warnings say how many there are. Click a set's name to go to it.

![The sets list](img/sets-list.png)

![Finding the set that includes measure 7](img/find.png)

**Naming, coloring, and renumbering sets.** Click the set's name in the sidebar's **Set** tab (**Set 2 ▾**) to change it. Type the new name in **Name** and click **Rename** (or press Enter). A name can be up to 8 characters (12, 4A, or Hit), and two sets can't share one. If you'd rather write the last picture first, add it as a set, name it 12, and fill in the sets before it as you go.

![Renaming set 2, with its colors](img/set-name.png)

Once you name a set yourself, FreeFORM stops renumbering sets for you. Adding or deleting a set leaves every other name alone, so your 12 stays 12. Shows you open from Pyware or OpenMarch start out this way, so their set names stay the way the writer had them (4A stays 4A). A new set gets the next number if it's free (after 6 comes 7) or a sub-set name if it isn't (6A). When you're done, **Renumber sets** in the same menu numbers every set in order, sub-sets included (1, 1A, 2 become 1, 2, 3), and FreeFORM goes back to numbering new sets itself. Undo reverses either one.

**Coloring sets.** The same menu has a row of colors: **Blue**, **Purple**, **Pink**, **Orange**, **Teal**, and **Gray**, or **No color**. Use them to group sets your own way, like one color per tune, per phrase, or for sets that are finished. Each color has its own shape too (Blue ●, Purple ▲, Pink ✚, Orange ■, Teal ◆, Gray ★), so a colored set stands out even for someone who can't tell the colors apart. On the timeline, the shape comes before the set's name on its button and before the counts on the move into it, with a stripe in the color along each, and the color's name is in the tooltip. Colors are only for you in the editor: phones and printouts don't show them.

Each move on the timeline starts at the set it leaves and says where it goes from and to (**2 → 3 · 16 counts**). Then it shows its measures, any new tempo, and the biggest step anyone takes, like **Max 8-to-5** (colored, with ⚠ in front, if it's too big; see [Step-size warnings](#step-size-and-too-close-warnings)).

In a narrow window, the row of play controls at the top of the timeline scrolls sideways too: a faded edge means there's more past it.

The timeline scrolls sideways for a long show. Use the mouse wheel or a swipe over it, or right-drag. The magnifying glasses at the right end zoom the timeline in and out, and **Fit** shows the whole show.

**Movements: laying out the show by counts first.** If you know your music's length before you write, open **Movements** in the sidebar's **Show** tab and type each tune's total counts. The **Set** tab says which movement the set you're on is in (**In Opener (counts 1 to 48)**); click that line to go to **Movements**.

![Movements in the Show tab](img/movements.png)

The timeline then runs the full length, with the part you haven't written yet striped *Not written yet*. To add a set at a particular count, click that count on the timeline, then click **Add Set** (or **Add**'s **▾**, then **Set**). Or type the count in the **at count** box next to **Set**. No other set moves. A set added in the middle of a move splits it and gets a sub-set name (1A after 1), the way Pyware names them. You can rename it, or renumber all the sets, from the set's name in the sidebar.

## Shapes: lines, arcs, curves, circles, polygons, stars, spirals, blocks, and letters

![Shaping a block into an arc](img/shape-arc.png)

1. Select the performers you want in the shape.
2. Open **Shape** and pick **Line**, **Arc**, **Curve**, **Bézier**, **Circle**, **Polygon**, **Star**, **Spiral**, **Block**, or **Letters**. Or press its letter (see [Keyboard shortcuts](#keyboard-shortcuts)).
3. The sidebar opens to its **Select** tab, where the shape's options are, so nothing covers the field. Their first line says what you're doing in drill words, like "Shaping F1–8 into set 2 · 16 counts from set 1". Drag the blue handles on the field to adjust the shape. Choose **Even** spacing, or **Every** so many steps. While a shape is open, the selection's other tools (**Lasso**, groups, notes, and the rest) fold under **Selection tools**, so the shape's own controls come first. Click it to open them.
4. Click **Done** (or press Esc) when it looks right.

**What the shape does to the move.** Under **Who goes where**, three lines change as you drag the handles: the **biggest step** into this set and who takes it (with "big" or "very big" in words when it's past the warnings), anyone who **passes closer than a step on the way** (the pair, how close, and on what count), and the later sets the shape **also moves**, where these performers hold the same spot (check **This set only** to keep it in this set). Switch **Who goes where** to **Even steps** and watch the biggest step shrink.

While you shape, anyone whose new spot is less than a step from someone else gets a dashed red ring on the field, and the shape's options say how many pairs ("2 pairs stand less than a step apart"). Move the shape or its handles until the rings go away. (A dashed ring is different from the solid red ring for a very big step.)

**Moving handles with the keyboard.** With a shape open, press Tab (click the field first if a button has focus) to step to its first handle: a gold ring goes around it, and a note at the bottom of the field names it and says where it is, like "Arc, middle: 2 steps inside the Side 1 45, 3 steps in front of Back Hash." Tab goes to the next handle and Shift+Tab to the one before. The arrow keys move the handle 1 step (Shift for 4 steps, Option or Alt for half a step), Enter keeps it where it is, and Esc puts it back where it was when you picked it. Tab past the last handle goes on to the rest of the page as usual.

**Who goes where.** The shape's options (the **Select** tab) have a **Who goes where** menu that decides which performer takes which spot. Change it any time, and the shape deals the spots again.

- **Shortest moves** (the usual choice) keeps the selected performers' total travel from the previous set as short as it can, so their straight paths don't cross each other. A performer you pin to a spot stays there, so two pins can make paths cross. It only looks at the performers you selected: someone you didn't select can still be in the way, so watch the move and check **Review** (it checks for close passes).
- **Closest dot** works from where they're standing in this set instead. If you've already set the performers roughly where you want them, a rough circle tidies up without anyone crossing to the far side. Each spot still gets just one performer, so it isn't always the single nearest one. It keeps working as you drag the handles.
- **Keep order** puts them along the shape in order, section by section and by number (T1, T2, T3, and so on), starting at the first handle. Use it when the order matters: firsts next to seconds, or a ripple that runs down the line.
- **Even steps** deals the spots so the biggest step anyone takes is as small as it can be. **Shortest moves** can give one performer a long walk so everyone else's can be short; **Even steps** spreads it out, even if the total walking is a little longer.

Your choice stays for the next shape, until you change it or close FreeFORM.

**Pinning someone to a spot.** To put a performer on a certain spot of the shape (the soloist in the center, the drum major on the end), drag them onto that spot while the shape is open. They're pinned there, with a square around them, and everyone else is dealt around them the way **Who goes where** says. They stay on that spot as you drag the handles or change **Who goes where**. Tap a pinned performer to unpin them, or click **Unpin all** under **Pin someone to a spot** in the shape's options, which also lists who's pinned. That section stays folded until you ask for it, and opens by itself once someone is pinned. Tapping someone who isn't pinned pins them where they are.

The performers on the ends of a line or an arc stand under its handles, so pressing them grabs the handle. To move one of them, open **Pin someone to a spot** in the shape's options and turn on **Pin** first: while it's on, a press always goes to the performer, not the handle. Turn it off to drag the handles again. It turns off when you finish the shape.

**Pinning without dragging.** With a keyboard, or if dragging is fiddly on a tablet, use the **Put** row under **Pin someone to a spot** in the shape's options: choose the performer (the list shows the spot each one is on now), type the spot number (1 is where the shape starts), and click **Pin there**. It pins them the same way a drag does.

**Swap spots.** To trade two performers' spots outside a shape, select just those two and click **Swap spots** in the **Select** tab, under the line that says how far apart they are. Like any move, the swap carries forward through holds, or not, with **This set only**.

**Adjust spacing.** When a student quits midseason, **Delete** their dot and the band marches the hole: everyone else keeps their spots. If there's time before your next performance and you want to close the hole, do it form by form. Go to the set, select everyone left in that line, curve, or circle (not the whole band), and click **Adjust spacing** in the **Select** tab. FreeFORM finds the hole and offers two ways to close it:

- **Slide** (one button for each end, named by the performer on that end, like **Slide T1's end**): everyone from the hole to that end moves up one spot. The spacing doesn't change, and the form gets one spot shorter at that end. Good for a hole near an end.
- **Spread**: the two end performers stay put, and everyone between them is spaced evenly along the same line or curve. Good for a hole in the middle. A circle or other closed form only spreads: everyone evens out around it.

FreeFORM starts with the one it suggests, and you can switch back and forth. Each choice starts over from where everyone stood before, and it all comes back with one **Undo**. The options show the biggest step into the set and out of it, anyone passing too close, and the later sets the change carries into (where they hold, unless **This set only** is on). **Who moves** lists each performer who moves and how far ("T3: 1.5 steps toward Side 1, sets 8–11"), to read out at rehearsal; **Copy** puts the list on the clipboard for a message or a set note. Click **Done** (or press Esc) when it looks right. Holes in a block, with performers on every side, are best fixed by hand: drag the dots, or use **Swap spots**.

![Adjust spacing closing the hole T5 left in an arc of trumpets, with Spread chosen and the who-moves list in the Select tab](img/adjust-spacing.png)

Curves can take extra points (**+ Curve point**) and Béziers extra segments (**+ Segment**). Blocks also take a number of **Columns**.

**Bézier handles.** In the shape's options (the **Select** tab), turn on **Independent handles** to drag one handle at a time with a finger, Apple Pencil, or mouse. Turn it off and drag a round handle at a joint to make that joint smooth again. The switch itself leaves the curve in place. You can also hold Option (Alt on Windows) while dragging to move a single handle.

![Independent Bézier handles on an iPad](img/shape-bezier.png)

**Polygons** are regular: every side is the same length. Set the number of **Sides** (3 for a triangle, 4 for a diamond, 6 for a hexagon). A polygon has two handles: the center, and a corner. Drag the corner to size the polygon and turn it.

**Stars** have three handles: the center, a point, and an inside corner. Drag the point to size the star and turn it. Drag the inside corner toward the center for long, thin points, or away for short, fat ones. It stays on its corner as you drag. Set the number of **Points**, or type how deep the inside corners sit in **Inner**, as a percent of the distance from the center to the points. Performers go evenly around the outline, starting at the corner under the handle. To put someone on every corner, use a number of performers that's a multiple of the corners (5, 10, 15 for a 5-sided polygon; 10, 20 for a 5-point star, which has 10 corners).

![A block shaped into a star](img/shape-star.png)

**Spirals** start in the center and wind out to the outer end. The first handle is the center and the second is the outer end. Set the number of **Turns**, and click the direction button to wind it **Counterclockwise** or **Clockwise**. The coils stay the same distance apart all the way out. Spacing is measured in a straight line from one performer to the next, so performers near the tight center get the same interval as everyone else. If the coils get closer than 2 steps, FreeFORM warns you, because performers on neighboring coils would be too close. Use fewer turns or make the spiral bigger.

![A block shaped into a spiral](img/shape-spiral.png)

**Letters** spell a word with performers. Type it in **Spell**: capital letters, numbers, hyphens, and spaces. The word fills the box between the two handles, and it starts as wide as the letters need, so they keep their shape. Drag the handles to make it bigger or smaller. Performers are shared out along the strokes, more on the long ones, and every letter reaches its corners. A letter reads best with about 8 to 12 performers, so a short word works better than a long one.

![The winds and battery spelling GO](img/letters.png)

**Tracing a picture.** To copy a logo or a sketch onto the field, open **Picture to trace** in the sidebar's **Show** tab (or click **Picture to trace…** at the bottom of the **Shape** menu) and click **Add a picture…**. It shows under the field, see-through. Set how **Wide** it is in steps, where it sits (**Across** is steps from the 50, **Up** is steps from the front sideline), and how strong it shows with **See-through**. Then place performers on it by hand or with the shapes. The picture stays in the browser you added it in: it isn't saved in the ordinary show file (only in a **Full backup…**), printed, or sent to phones. **Remove** takes it away, and Undo (or an earlier version) brings it back.

![A picture to trace under the field](img/trace.png)

## Rotate, stretch, and flip

Select two or more performers and a dashed frame appears around them.

![A selected arc with its rotate knob and corner handles](img/select-frame.png)

- **Drag the round knob** above the frame to rotate the selection around its center (or around a performer you pick in **Rotate and scale**'s **Around**). It lands on whole degrees and pulls toward multiples of 15°, so 45° and 90° are easy to hit.
- **Drag a corner** to stretch. Drag sideways to make the group wider or narrower, up or down to make it deeper or shallower, or diagonally for both. Each direction pulls toward 100%, so a slightly crooked sideways drag won't change the depth.

The amount shows in the bottom-left corner of the field while you drag, and each drag is one Undo. Stretching follows the field's lines (side to side and front to back), even after you've rotated a group.

Two menus do the same jobs with exact numbers.

**Mirror** flips the selection or copies one side onto the other:

- **Flip across the 50** swaps Side 1 and Side 2, and **Flip front ↔ back** swaps front and back. Both flip across the middle of the field, so the form moves to the other side or the other half.
- **Flip front ↔ back in place** and **Flip left ↔ right in place** turn the form over where it stands: they flip across the middle of the selection, so an arc that opens to the back now opens to the front, in the same spot, and a diagonal line that rises toward Side 2 now rises toward Side 1. They need 2 or more performers selected.
- **Copy Side 1 → 2** (or 2 → 1) gives the other side the mirror image. FreeFORM pairs each performer with the one in the mirror-opposite spot. The other side moves the same way, too: a delayed step-off, a turning move, or a follow-the-leader group on the side you copy comes along, so each partner holds, turns, or follows just like its twin.

**Rotate and scale** turns the selection by a typed number of degrees (**↺** counterclockwise, **↻** clockwise), and **Expand** and **Contract** scale it evenly by a typed percent. **Around** picks what it turns around: the center, or one of the selected performers. Pick the performer on the end of a line for a gate turn. The knob and corners on the field use the same choice, with a blue cross on that performer, and the readout says who it turns around ("Rotate 90° counterclockwise around T1"). It needs 2 or more performers selected.

**Mirror** and **Rotate and scale** keep the form you have and move or resize it. To change the form itself, like a block into an arc, use **Shape**.

Rotating or stretching usually leaves performers between grid steps. Select them and click **Snap to grid** if you want them back on whole, half, or quarter steps.

## Paths: straight, follow the leader, and custom

**Path** (in the toolbar) sets how the selected performers get to their spots in the move into the set you're on. It has three choices:

- **Straight**, the default: each performer goes straight to their spot.
- **Follow the leader** (FTL, for 2 or more performers): the others march the leader's path in order.
- **Custom** (one performer): they march through points you click on the field.

![The Path menu for the guard's follow-the-leader move into set 3, with the leader's turn](img/ftl.png)

**Follow the leader:**

1. Go to the set the move ends on, and select the group.
2. Open **Path**, click **Follow the leader**, pick the **Leader**, and put the others in order with the arrows.
3. Drag the leader to their end spot. Everyone else follows the trail.
4. For a route with corners, click **Add turns**, then click each turn on the field in marching order. Press Esc when you're done.

With the group selected, each turn has a blue handle you can drag. To move one by keyboard, click the field (so no button has focus) and press Tab: a gold ring goes around the first turn, and the note at the bottom of the field names it and says where it is, like "Follow the leader (G6 leads), turn 1: On the Side 2 30, 14 steps behind Front Sideline." Tab and Shift+Tab step through the turns, the arrow keys move the one you're on (Shift for 4 steps, Option or Alt for half a step), Enter keeps it, and Esc puts it back. **Remove last turn** and **Straight route** take turns back out, and **Straight** at the top of **Path** turns follow the leader off for that group. Turns move with the group when you drag, flip, rotate, or stretch it, and **Copy Side 1 → 2** copies an FTL group to the other side.

Everyone in an FTL move covers the leader's whole route at one steady step size, so a turn never makes anybody take a giant step.

**Smooth.** Once a route has turns, check **Smooth** to round the corners into a curve that passes through every turn. Everyone still marches it at one steady step size.

**Custom.** A soloist or drum major who loops around a form can have a path of their own. Select just that performer, open **Path**, and click **Custom**. Then click the field at each point they march through, in order, and press Esc. **Smooth** makes it a curve, you can drag the points to move them (or press Tab to step through them and move one with the arrow keys, as with follow-the-leader turns), and **Straight** goes back to a straight line.

![One trumpet's custom, smooth path into set 2](img/route.png)

**Counter-march.** Make an FTL group from a file, with the leader at the front of the file. Then click **Turn left** or **Turn right** next to **Counter-march**. The leader turns into the next lane, one step over, and marches back past the file. Everyone follows, so the file ends up reversed, one step beside where it started. Check the step size, since the leader marches the whole length of the file.

## Step-offs and turning moves

![The Move menu, with the battery gate-turning into set 2 after a 4-count hold](img/move.png)

The **Move** menu (in the toolbar) is about the move into the set you're on.

**Delayed step-offs.** Not everyone has to move on count 1. Select the performers, open **Move**, type the counts to **Hold** and the counts to **then move**, and click **Apply**. Hold 4, then move 12 means they stand still for 4 counts, step off on count 5, and arrive on count 16. If the two numbers add up to less than the move's counts, they hold at the end. **Move all counts** puts them back to stepping off on count 1. They take one step size the whole time they move, and the step-size warnings count only the counts they move.

**Turning moves.** When you rotate a group, its move into the set is a straight line for each performer by default, so a block turning 90° shrinks through its middle on the way. To march it as a real turn, select the group, open **Move**, and click **Turn as a group**. FreeFORM finds the turn that takes the group from its old spots to its new ones, and each performer marches an arc around it, at one step size. A gate turn on the end of a line keeps the end performer standing still. **Straight instead** goes back to straight lines. Rotate the group first (with **Rotate and scale** or the knob on the field); a group that only slides has no turn to march.

**The long way around.** A turning group turns the short way by default, the direction that fits its old and new spots best. Once it's turning, **Long way around** swings it the other direction to the same end spots: a 90° turn counterclockwise becomes 270° clockwise. The arcs are longer, so check the step size. **Short way around** turns it back.

A delayed step-off and a turning move work together: hold 4, then turn in 12, for example.

**Half time.** Select the performers who march the move half time and check **Half time** in the **Move** menu. They take a step every other count, so half as many steps, each twice as long. The dots still glide evenly on the field. The step size in the sidebar says **half time** (for example, "Move into set 3, half time: 4-to-5"), and the warnings and the students' phones use the half-time step. If only some of the selected performers are half time, the box is half filled and says how many. Uncheck it to go back to full time.

**Counter-march** is in **Path**, since it's built on follow the leader (see [Paths](#paths-straight-follow-the-leader-and-custom)). The **Move** menu has a reminder of where it is.

## Props

![The Props list in the sidebar, with the platform picked](img/props.png)

Props are things on the field that aren't performers: a platform, a backdrop, a ramp. Click **Add performer**'s **▾**, then **Prop**. It starts as a square 8 steps wide and 8 deep in the middle of the field (if a prop is already there, 2 steps right and 2 down from it, so they don't land on top of each other), in every set, and it's picked, with its box open in the sidebar. (**+ Prop** under **Props** in the sidebar does the same.)

- Type its name and pick its **Shape**: **Rectangle**, **Oval** (an oval or a circle), or **Triangle**. Sizes are in steps unless you pick **inches** in **Sizes in** at the top of the list, handy when you're working from a builder's measurements (a step is 22.5 inches). (That choice stays on this computer; the show itself always keeps steps, so it opens the same everywhere.)
- For a rectangle or an oval, set how **Wide** (side to side) and **Deep** (front to back) it is.
- For a triangle, type its three **Side lengths**, **1**, **2**, and **3**, as measured on the prop, in any order. FreeFORM draws the triangle those sides make. Side 1 runs along the front until you turn it, and while the prop is picked the field shows a small 1, 2, and 3 beside its sides. Changing one length keeps the other two. A carpenter's 3-4-5 (a square corner) is **1** 5, **2** 3, **3** 4, for example. If the lengths can't make a triangle (the longest side has to be shorter than the other two put together), a note says so and the prop waits: your lengths stay in the boxes, so you can keep typing, and the prop changes once all three fit. **Put them back** returns to the triangle's own lengths.
- **Drag it on the field** to move it in the set you're on. While you drag, the readout in the corner of the field shows where its center is, and **Center** in its box in the sidebar shows the same. Like a performer, it moves into later sets where it was still standing on its old spot, and it rolls from spot to spot between sets.
- **By keyboard**: with a prop picked, the arrow keys move it 1 step (Shift for 4 steps, Option or Alt for half a step), and the note at the bottom of the field says where its center is. To pick one without the mouse, Tab to its box under **Props** in the sidebar. Type its turn in **Turned**.
- **Turned** turns it in this set, in degrees counterclockwise. Between sets it turns the short way.
- Click it on the field to pick it (performers standing on it get picked first), and press Delete (the key or the button) or click **×** to remove it from the whole show.

Props show on the field, on printed charts, and on phones.

## Step-size and too-close warnings

![Paths into set 4 in the practice show, too fast on purpose](img/step-warnings.png)

FreeFORM checks every move against the counts it has:

- **Yellow** means someone's step is bigger than a 6-to-5.
- **Red** means a very big step: bigger than a 4-to-5 unless you change it. That's a rule of thumb, not a hard line: it's about as big a step as most performers can take.

The colors show on the path lines on the field and in the timeline's **Max** readout for each move. A red path is also solid and wider than the others (the rest are dashed), so it stands out even for someone who can't tell red from green. On the timeline, a big step's **Max** has a caution sign (a triangle), and a very big one has a stop sign (an octagon) and says **very big**. On the field, everyone taking a very big step in the move you're looking at also gets a red ring, so you can see who it is. A move's **Max** is underlined when it's yellow or red: click it to go to that set and select who takes those steps, and a note at the bottom of the field names them. Yellow selects everyone taking a step bigger than a 6-to-5. Red selects everyone taking a very big one. Yellow is fine as written, so it isn't in Review; the click just shows you who it is. To fix a red move, add counts, shorten the distance, or split the move with a sub-set.

**Changing what counts as very big.** Open the sidebar's **Review** tab and type a number in **Very big: bigger than** at the top. It's a setting, not a warning: it tells Review when to warn. The number works like the step size itself: the smaller the number, the bigger the step. So a smaller number allows bigger steps, and a bigger number is stricter. A younger band might use 6 (anything bigger than a 6-to-5, about 30 inches, turns red). A corps-style show with big moves might use 3 (only steps bigger than a 3-to-5, about 60 inches, turn red). For reference, an 8-to-5 is 22.5 inches, a 6-to-5 is 30, a 4-to-5 is 45, and a 3-to-5 is 60. It's saved with the show, from a 2-to-5 up to an 8-to-5.

**Too close.** FreeFORM also checks every move, start to finish, for two performers less than a step apart, even if they're fine at both ends. It checks between counts, too. Curves and corners are approximated with short straight stretches. Counts are rounded to the nearest quarter count. Watch tight passes yourself, especially around turns and props. This check compares performers' dots, so it can't tell you whether instruments, flags, or props will clear. The timeline shows how many pairs come too close in each move ("2 too close" in red). Click that warning to jump to the count where the closest pair is nearest: both performers are selected, and a note at the bottom of the field says who they are and how close they get. Open **Move** to see every pair, how close they get, and on what count. **Select** picks a pair so you can fix them, by spreading their spots, giving one a delayed step-off, or changing who goes to which spot.

![A too-close warning, clicked](img/too-close.png)

## Review the whole show

![The Review tab, with its very big steps setting](img/review.png)

The warnings on the timeline cover one move at a time. The sidebar's **Review** tab lists the problems it checks for across the whole show in one place, in show order. It stays open beside the field while you fix them, and the number on the tab shows how many there are. It lists:

- **Very big steps**: everyone taking a step bigger than the setting (a 4-to-5 unless you change it) in a move.
- **Too close**: pairs found less than a step apart and the approximate count of their closest pass.
- **Straight now**: imported Pyware paths that are straight lines now (see below).
- **No spot**: performers missing a spot in a set (this can happen with an imported show).
- **Off the edge**: performers whose spot in a set is past a sideline or the back of an end zone (or, indoors, off the floor). A spot on the line counts as on. If they're entering or leaving on purpose, dismiss the warning (below).
- **Off mid-move**: performers whose two spots are on the field, but whose route swings off it partway through the move and back. Only curved routes can do this: a turning group (especially the long way around), follow the leader, and custom or imported paths. FreeFORM checks these routes every eighth of a count and reports the first exit it detects to the nearest quarter count.
- **Not written**: counts in your **Movements** that don't have sets yet.
- **Same letter**: two sections that share a letter (only in a show from an older file, since FreeFORM won't let you make them), so their labels clash.

Open an item to go to its set or count. FreeFORM selects the performers and shows just that warning in the inspector. Keyboard focus moves to the warning, then you can Tab to **Previous**, **Next**, or **Show list**. **Show list** brings the list back and puts focus on the warning you were viewing. Review groups warnings by move. **This move** narrows the list to the move you were on when you turned it on. **Focus on these performers** zooms in on the dots and dims unrelated paths; tap it again to fit the whole field. Fix the problem and it leaves the list, and the panel shows the list again. The list updates when you finish dragging, and it says "Nothing to fix" when none of those problems are left, with a check mark beside each thing it looked at. Under that, it names the biggest step anyone takes in the show, like **Biggest step: 4.6-to-5 into set 4 (H1, N2, N3, T2)**, even when it's under your limit. Click it to go to that move with those performers selected. Watch the show through before you send it.

![One warning, with Previous and Next](img/review-one.png)

**Practice first.** **Help**, then **Try the practice show**, opens the sample show with three problems left in: two trumpets who cut through the line and pass too close in the move to set 3, a move into set 4 that's too fast for its 8 counts, and counts in the Opener with no sets yet. Each set's notes say what's wrong and how to fix it. Open **Review**, fix all three, and watch it say "Nothing to fix." It opens as a show of its own, so yours stays under **My shows…**. (The plain sample show is finished, so Review has nothing to say about it.)

**Dismissing a warning.** Some warnings are fine as written: two performers who pass each other on purpose, or one long step you've already planned for. Check the box beside it (or beside several, or **Select all** at the top of the list) and click **Dismiss**. They leave the list and the count on the **Review** button, and they're saved with the show. If a problem changes (another performer joins it, say), it shows up again as a new warning. It also comes back if it gets worse than when you dismissed it: a 2-to-5 you dismissed shows again if it becomes a 1-to-5, and a pair you dismissed at 0.8 steps apart shows again if they get closer. If it gets better, it stays dismissed. Once you've dismissed any, the list has two tabs, **To check** and **Dismissed**. To bring warnings back, open **Dismissed**, check one, several, or **Select all**, and click **Bring back**.

**Imported paths that go straight.** A move imported from Pyware count by count (a follow-the-leader, a delayed step-off, a rotation) keeps its route only while both of its sets and its counts stay as they came in. If you move one of those performers in either set, or change the move's counts, that performer marches a straight line instead. When an edit does that, a note at the bottom of the field says so, like "4 imported paths in the move into set 7 are straight lines now." Undo brings the routes back, and so does putting the spots and counts back the way they were. Until then, Review lists them.

## Dot labels

FreeFORM keeps labels from overlapping each other or covering another dot. Each one sits above its dot, or below, beside, or on a diagonal when that spot is taken. On a curve (an arc, a circle, the bend of an S), the numbers go on the outside of the curve, so each one is clearly next to its own dot. If there's no room right beside the dot, the number moves a little further out, still outside, with a thin line back to its dot. When an arc is so crowded that some numbers would hide (zoomed out, say), every other number moves out a row, so the numbers make two staggered rows outside the arc and more of them show. In a tight block, some labels hide until you zoom in.

To place labels yourself, select performers, open **Labels**, and click a direction on the compass for the current set. The center **A** goes back to automatic, and **Hide** hides them. For a curve of three or more performers, **Inside curve** and **Outside curve** point every label toward or away from the curve's center.

In the editor, a lettered performer's number shows only when they're selected or under the pointer (the letter's dot already marks the spot), or for everyone at 300% zoom and up. With **Dots**, every label shows, except while a show plays (they'd jump around). Printed charts always show every label, with a thin leader line when one has to move away from its dot to find room.

## Markup and notes

**Markup** (in the toolbar) puts notes on the field for the current set only:

- **Text**: click the field and type. (Press **T** as a shortcut.)
- **Arrow**: drag from where the arrow starts to where it points.
- **Draw**: drag to draw freehand.

Press Esc (or V) to go back to **Select** when you're done. Click a piece of markup to select it, drag it to move it, and press Delete to remove it.

There are two kinds of written notes in the sidebar:

- **Ensemble notes** belong to a set and print under that set's drill chart, for everyone.
- **Performer notes** belong to the selected performers and print on their dot sheets for that set ("Slide L, horns 45"). Write facings and equipment here too: "Face Side 2," "Pick up flag."

## Play it back

The play controls are at the left end of the timeline: back to the start, back one count, play or pause, and forward one count.

- Play starts where you are and goes forward. Pick a set, then press the green **Play** (it's **Pause** while playing). When focus is on the field, Space also plays or pauses.
- The opening tempo (**♩ =**, beside Play) is the show's tempo from the start. It's saved with the show, and phones start there too. A set can change it, starting with the move out of that set (**Tempo from here** in the sidebar; see [Sets, counts, and the timeline](#sets-counts-and-the-timeline)), and playback, the click, videos, and phones all follow the changes. The **Tempo** box only sets the opening tempo: sets that change it play as written.
- Check **Metronome** for a click: a click on every count, and a higher click where each set lands. It plays only at the tempos; when playback follows your recording, the music is the click (and sets the pace, so tempo changes in the sets don't apply).
- **Play all** opens a menu to limit playback to a range of sets (**Play set … to …**) and to check **Loop** to repeat it. Its button then says what will play, like **Play 2–5, loop**. **Whole show** goes back to playing everything.
- The left and right arrow keys step one count at a time (when no one is selected).

## Add your music

![The Music menu](img/music.png)

FreeFORM can play your drill along with the recording, so the moves line up with the music the way they will on the field.

**The easy way, from your notation program:**

1. In your notation program, export the score as audio (mp3).
2. In FreeFORM, open **Music** (beside Tempo) and click **Add the score…**. From MuseScore, choose the `.mscz` file. From Finale, Sibelius, or Dorico, export the score as MusicXML first and choose that (`.musicxml`, `.xml`, or `.mxl`). MIDI works too.
3. Click **Add the recording (mp3)…** and choose the mp3 you exported.

You can do steps 2 and 3 in either order. When both are ready, **Preview music sync** shows which sets fit their measures and which need a look. It also warns when the recording and score lengths suggest you picked different versions. FreeFORM keeps your movement lengths, set numbers, counts, and measure labels, including blank ones.

![Music sync preview with one hold selected](img/music-sync.png)

Check each suggested hold you want to add for an intro, a G.P., or another gap in the music. The preview updates as you check them and shows the count where each set arrives. A hold adds counts before the next set and can push later sets past a movement boundary. Choose **Apply music sync** to use the timing and add the selected holds. Choose **Cancel** to edit the drill first. If the recording is already loaded, use **Music → Preview music sync…** to review the fit again.

**With a band or studio recording and its score:** a recording of real players (or one your arranger made) doesn't keep the score's tempo exactly, so the score alone drifts away from it. Add the score and the recording as above, then choose **Line up the downbeats…** in the preview (or in **Music**). Press **Start** and tap **Space** on beat 1 of each bar as the recording plays. That's a quarter of the taps of counting every count, and FreeFORM fills in the other counts from the score, so meter changes and odd bars come out right. Each tap is moved onto the beat FreeFORM hears in the recording when there's one close by, so you don't have to tap perfectly. Before your first tap and after your last, the counts keep the pace of the bars you tapped.

You don't have to do it all at once. Tap the whole piece for the closest match, or just a stretch (where the band pulls away from the score, say), then **Done**. **Tap more bars…** picks up where you stopped, or set **Start at bar** to fix a stretch. Back in the preview, choose **Apply music sync**.

![Lining up a band recording: tap beat 1 of each bar](img/music-lineup.png)

**Repeats, endings, D.C., D.S., Fine, and Coda** are played out the way MuseScore plays them, and the bars are numbered in the order you hear them. Say the score repeats m. 5–12, with a 1st ending on m. 12 and a 2nd ending on m. 13. Played through, that's m. 1–12, then m. 5–11 again, then the 2nd ending. In FreeFORM, the second time through is m. 13–19 and the 2nd ending is m. 20, so type each set's **Measures** that way. When you add the score, FreeFORM tells you how many bars it plays and gives an example from your score. It's the same numbering a MIDI exported from MuseScore uses.

Students read the printed part, though, so FreeFORM says both. Once you've added the score, a set whose bars come around again shows the printed bars under **Measures** in the **Set** tab (**In the printed music: m. 5–11, second time**), and dot sheets and drill chart headers say it too (**m. 13–19 · printed m. 5–11, second time**). A set that crosses a repeat names both stretches (**printed m. 11–12, then m. 5–6 (second time)**). Scores with no repeats don't need it, so nothing extra shows.

**With any recording, by tapping:** add just the recording (mp3, m4a, or wav), then choose **Tap counts…**. FreeFORM plays it from the top while you press Space on every count, starting with count 0 (set 1). You can undo a tap, pause, or start over. To fix part of it later, set **Redo from count** first.

**With no recording, a rehearsal track:** add a MuseScore score (`.mscz`), MusicXML (`.musicxml`, `.xml`, or `.mxl`), or MIDI, then choose **Make a rehearsal track**. Review **Preview music sync** when the track is ready. The counts follow the same repeats, endings, and tempos as the audio. For MuseScore and MusicXML, FreeFORM plays the notes and ties with a steady volume. MuseScore parts use their starting instruments.

Recognized marching snares, tenors, bass drums, and cymbals get their own sounds. Other unpitched parts use the standard kit. If your notation program exports a generic drum track, use the native MuseScore score or export MusicXML with the marching instruments named.

It takes a few seconds. The first time, FreeFORM downloads the instrument sounds (about 7 MB, plus 1.4 MB if the score uses marching percussion). After that, the downloaded sounds work offline. The track goes along in **Full backup…** and in shared files with the music included. When the real recording comes in, choose **Use a real recording instead…**.

When the counts are in, Play follows the music, rubato and all, and the recording's waveform shows along the bottom of the timeline. Uncheck **Play with music** to go back to the Tempo setting.

The recording stays in your browser. It isn't saved in the ordinary `.freeform` file, but the counts are, so on another computer you can add the same recording again and everything lines up. To take the recording along, use **Full backup…** (see [Saving, backing up, and opening files](#saving-backing-up-and-opening-files)). **Remove music** takes the recording off the show, and Undo (or an earlier version) brings it back.

## Print dot sheets and drill charts

Click **Export** in the top bar, then **Print…**.

![The Print dialog](img/print.png)

Choose **Dot sheets** or **Drill charts**, and who to print for: **Everyone**, one **Section**, or the performers you have **Selected**. **Sets … to …** prints just part of the show, for a rehearsal packet ("work sets 8 to 10 tonight"); **All** puts it back to the whole show. The dialog shows how many performers or sets and how many pages will print. **Previous page** and **Next page** let you check each page in the preview. When you click **Print**, FreeFORM opens your browser's print dialog. To get a PDF instead of paper, pick **Save as PDF** there.

**Only what changed.** After a revision, you don't have to reprint the whole show. Check **Only what changed since** and pick what to compare with: the copy you last sent to phones ("Revision 6, sent to phones Nov 18, 7:05 PM"), or one of the show's earlier versions. FreeFORM lists the sets that changed. Drill charts print just those sets, including every set a performer you added or deleted was in. Dot sheets go only to performers whose spot, counts, measures, route, or notes changed, with just those sets on their card, so a change to two trumpets' dots prints two cards, not the whole band's. **Who** still narrows it to a section or the performers you selected. The paper says what it is, like "rev 7 · changes since rev 6" (publish first, so the number matches the phones). FreeFORM keeps the copy each time you publish, or download a locked file, so this works from your next publish on.

![Print only what changed since revision 6](img/print-changed.png)

Once you've published the show to phones, charts and dot sheets print its revision number next to the title ("rev 6"), so paper and phones can be compared. If you've changed the drill since you published, it prints "rev 6 + changes" instead. Publish, then print, so the number matches what students have.

Dot sheets come four cards to a page. Each card has the performer's label, name, and section, then every set with its counts, measures, and coordinates. Under a set go any notes for it: a delayed step-off ("Hold 4, move 12") and the performer notes.

![A page of dot sheets](img/dot-sheet.png)

For bigger print, choose **1 per page, bigger, with a notes column** under **Layout**. Each performer gets a whole page, and the notes go in their own column.

![The top of a one-per-page dot sheet](img/dot-sheet-page.png)

To give performers a dot book, choose **1 per page, with a small field picture for each set**. Each set's row gets a little picture of the whole field, with everyone else faint and that performer as a big black dot, so a student can see the shape of the picture at a glance. It takes more paper: about 12 sets fit on a page.

![A dot sheet with a field picture on each set](img/dot-sheet-pictures.png)

Drill charts are one page per set, with every dot labeled, the set's markup, props, and its ensemble notes underneath. They're black on white so they copy well. Sections with a color print as colored dots, which come out as shades of gray on a black-and-white printer.

![A drill chart for set 2](img/drill-chart.png)

Check **Show the paths into each set** to add a thin dashed line from where each performer was in the set before, along the route they march (follow-the-leader trails and turning moves included).

![Set 3's chart with its paths](img/drill-chart-paths.png)

## Make a video

**Video…** (under **Export** in the top bar, next to **Print…**) makes an MP4 of the show: the whole field from the press box, with the show's title, the piece (from **Movements**), the set, and the count across the top. Post it in the band's group chat, send it to your staff, or show it at a booster meeting.

![The Make a video dialog](img/video.png)

1. Pick the sets with **Sets … to …** (**All** puts it back to the whole show).
2. If the show has its recording and counts (see [Add your music](#add-your-music)), **With the music** puts the recording in the video, and the drill follows it. Without a recording, the video moves at the **Opening tempo**, with the tempo changes in your sets, and has no sound.
3. Click **Make the video**. A bar shows how far along it is, usually much faster than the show plays. Keep the tab open until it's done. The file goes where your browser saves downloads.

The video is 1920 by 1080 (full HD). It needs a current browser; one that can't make videos says so. The sound is saved as AAC when the browser can; otherwise it's saved as Opus, which plays in browsers and most video players but not in some older Apple apps. If the sound matters, try Chrome or Edge on a Mac or Windows computer first, and check the file before you send it.

## Send the show to your performers

**Send it to your band, step by step.** **Help**, then **Send it to your band**, opens a short checklist in the field's corner, like Getting started: check for problems (**Open Review**), get a link (**Open Share…**), send it with the student guide, and check phones at rehearsal. The third step has a message ready to paste into a text, email, or team app: the show's link (if you've published it; otherwise a spot to paste the link from **Share**), a line about what to do, and the two-minute student guide in English and Spanish. **Copy the message** copies it. Each step ticks itself off, and **Close** turns the checklist off for that show.

![The Send it to your band checklist on its third step](img/send-band.png)

Click **Share…** in the top bar. The dialog has two choices at the top, and each one says what's included before it gives you a link.

![The Share dialog with a link and QR code](img/share.png)

**Send this version** is the quick way. A snapshot of the drill is packed inside the link, so there's no server and no account involved. Use **Copy link**, then text it, email it, or post it in your band's group chat. If the link is too long for a QR code, **Use Keep phones up to date** takes you to the option that makes a shorter link. Keep these points in mind:

- Anyone with the link can see the show, so the roster's names are left out. Notes are included as written, names and all.
- A link can't carry audio, so the music isn't included. Phones can still play at a tempo.
- Changes you make later aren't sent. After you edit, share a new link.
- A bigger show makes a packed QR code that's hard to scan from across a room. Choose **Use Keep phones up to date** for a shorter link and a simpler code.

**Keep phones up to date** is better for a real season. Click **Publish to phones**, and you get one short link (and a QR code that scans easily) that keeps working when you change the show: after an edit, click **Publish update**, and performers' phones pick up your latest version the next time they open it online, usually within a minute or so. There's no account and no setup. Anyone with this link can see the roster and all the notes. To keep names off phones (some schools don't want a roster online), check **Leave names out** under **Included**: phones show drill numbers (B5, P1) instead, and **Find my dot** searches by dot only. It's saved with the show, so a new computer publishes the same way. Names typed into notes or field text still go, and the dialog lists any it finds. They can also play the music if you include it. The music goes up once: an update that doesn't change the recording sends only the drill, so phones don't download the music again (and students don't use up their data on it). The first time you publish a show (and whenever you use **Send feedback**), Cloudflare checks that you're a person and not a program flooding FreeFORM's service. It's usually invisible. If a small box appears at the bottom of the screen, click it.

![Keep phones up to date](img/share-update.png)

**Put the QR code on a slide, a handout, or an email.** Under either QR code, **Copy picture** copies it so you can paste it straight into PowerPoint, Keynote, Google Slides, a document, or an email. **Save picture** saves it as a PNG file, big enough to fill a projector screen or a printed page. **Save as SVG** saves a copy that stays sharp at any size, for a poster. With the box checked (it starts checked), the picture has the show's title above the code and "Scan with your phone's camera" below it, in English and Spanish; uncheck it for just the code. A few tips:

- For a slide or a poster, use the **Keep phones up to date** code. Its link is short, so the code has big squares that scan from the back of a band room, and it has the FreeFORM Drill logo in the middle. A **Send this version** code holds the whole show, so its squares are tiny, it needs to be big and close, and it has no room for the logo.
- In an email, include the link too. Most students read email on their phones, and a phone can't scan a code on its own screen. The picture helps the ones reading on a laptop.
- Anyone who can scan the picture can open the show, so share it the way you'd share the link. A slide you post online for everyone shares the show with everyone.

**Your show is encrypted before it leaves your computer.** FreeFORM locks the show in your browser with a secret key, and the key is only in your link: in the part after the #, which browsers never send to any server. The file that goes online is unreadable without that key. No one can open your show, not even FreeFORM or me, unless they have your link. That makes **the link the password, so share it only with your band.** Your browser remembers the link, but keep a copy too (your band's group chat is fine): without the link, no one can recover the key.

FreeFORM's service keeps published shows for free. The service deletes a show about six months after the last recorded online check or update. **Stop sharing** removes the online copy, including its recording. Phones keep copies they already saved. Leaving music out of an update can leave the earlier recording stored online until you replace it or remove the show.

**A new computer or iPad mid-season.** Only the browser that published a show can update it: the link alone can't, or any student could change the drill. To keep updating the same link from a new device, bring the show's publishing with you, either way:

- **Full backup…** carries it (along with the recording and tracing picture). **Import…** the file on the new device, and **Publish update** keeps the same link.
- **Use on another device**, under the link in the Share dialog, shows a **recovery code**, with the steps to use it written right above it. Click **Email it to yourself** (or **Copy recovery code** and keep it somewhere safe), so the steps travel with the code. On the new device, click the show's name, then **My shows… → Open from a link or recovery code…**, and paste the whole message. You can also paste it under **Published this show from another device?** in the Share dialog. **Keep the code private:** like the link, it's a password, and it can also change the show.

To recover the version you shared, paste a plain link, a still-active published link, or its recovery code into **My shows… → Open from a link or recovery code…** (under the show's name). A published link or recovery code needs the online copy. Edits you haven't shared won't come back this way. How much comes back depends on what you have:

| What you have | Performers' names | Recording | Tracing picture | Keeps updating the same phone link |
|---|---|---|---|---|
| A file from **Save** | Yes | No | No | No |
| A **Full backup…** file | Yes | Yes (up to 25 MB) | Yes (up to 10 MB) | Yes |
| A **Send this version** link | No: drill numbers only (B5, P1) | No | No | No |
| A **Keep phones up to date** link | Yes, unless you left names out | If uploaded | No | No |
| The recovery code | Yes, unless you left names out | If uploaded | No | Yes |

Without the recovery code (or a Full backup), publishing from the new device makes a new link, so send students the new one. To check a copy before you need it, **Import…** it. A note at the bottom of the field says what the file brought back and what it left out, like "In this file: performers' names and the phone link (Publish update keeps it). Not in it: the recording." Saving a **Full backup…** shows the same note for the file you just made.

**Other ways to host it**, at the bottom of the dialog, is for directors who'd rather keep the file themselves. It's the same locked file: download it and upload it anywhere that gives you a direct link to it. Paste that address into the box, and FreeFORM makes your short link.

**Revision numbers.** Each time you click **Publish to phones** (or **Publish update**), or download a locked file, the show's revision number goes up by one. Phones show it under the set ("Revision 6"), and so do printed charts and dot sheets. If you change the drill after publishing, paper you print says "rev 6 + changes" until you publish again, so a newer chart can't pass for what's on the phones. **Share** says so too. At rehearsal, "Does everyone have revision 6?" is a quick check. Share links don't change the number.

**What the phone says about its copy.** One line at the top of **My dots** (and under the field) tells a student where they stand, like "Ready offline · Revision 6 · checked for updates 3:42 PM":

- **Ready offline** (or **Ready offline, with the music**): the show and FreeFORM itself are saved on the phone, so it works with no signal. It doesn't say this until both are true.
- **Revision 6**: which version they have.
- For a hosted link, whether it's the latest: **checked for updates 3:42 PM**, **checking for updates…**, **Offline: using the copy on this phone (last checked 3:42 PM)**, or **Couldn't check for updates: using the copy on this phone**. A **Check for updates** button under the line checks again right away, and the phone checks on its own when it gets signal back.

**What changed for them.** When an update reaches a phone, FreeFORM compares it with the copy the phone had, for the performer using it. The line at the top says "Updated to revision 7. Your part changed in sets 8 and 9. See My dots." (or "Nothing changed for you."). **My dots** starts with a box, **What changed for you in revision 7**, with a button for each changed set saying what changed: **your spot**, **its counts**, **its measures**, **the tempo** (a tempo change carries into every move after it until the next one), **how you get there** (the same spot, reached a different way: a hold before stepping off, a path, a follow-the-leader, or a new spot in the set before, which means a new step into this one), **your notes**, **the ensemble notes**, or **a new set**. It also lists any sets you took out. Tap a set to jump to its card. Each changed card also says **Changed:** and what, with a dashed outline, until the performer taps **Got it**. If two updates arrive before they look, the box covers both. On **Staff (whole band)**, the summary covers the band's dots, routes, counts, and ensemble notes. Individual notes appear in the performer's own comparison.

![What changed after an update, on a phone](img/phone-changed.png)

So a quick way to run a rehearsal after you publish: "Revision 7 is out. Check what changed for you, then we'll start at set 8." Sets keep their identity when you rename or move them, so renaming set 8 to 8A doesn't count as a change.

To cut off a link (say, a student leaves the program), click **Stop sharing**, then **Publish to phones** again for a new link, and send the new one to everyone else. Phones that already had the show keep their copy but get no more updates, and a student who opens the old link is told it isn't online anymore.

## What performers see on their phones

**A two-minute guide for students.** Send your students [freeformdrill.org/students/](https://freeformdrill.org/students/) (in Spanish, [freeformdrill.org/es/students/](https://freeformdrill.org/es/students/)) with the show link the first time. It walks them through opening the link, picking who they are, reading their dots, watching a move, and checking their revision. Students can open it under **My dots** or from the phone's welcome page before they load a show.

When a student opens your link on a phone held upright, the first screen asks who they are: the show's name, a big green **Find my dot**, and **I'm staff: show the whole field** for staff. It also says whether the show is **Ready offline** yet.

![A phone's first screen for a new show](img/phone-first.png)

**Find my dot** opens the list of the band, upright.

![Picking who you are on a phone](img/phone-who.png)

They can search by name, by dot (P4), or by section, and **Staff (whole band)** at the top shows everyone. FreeFORM remembers their choice for that show (they can change it at the top of the screen), and once the top of **My dots** says **Ready offline** (see below), the show works with no signal. (If the phone can't save it, say in a private window or with its storage full, a warning says so: the show will be gone when they close it and won't work offline, so they should open it in a regular window.)

**Upright, the phone shows their dots, one set at a time.** Holding the phone upright, a performer sees **My dots**: the set buttons along the top (the set they're on stays in the middle of the row), then a card for the set they're on, like one line of their printed dot sheet. The card has the set's name, its counts and measures, and the side-to-side and front-to-back spot. It gives the step into it, like "Step: 8-to-5, moving back and to your left (facing the front)", and the same move marched half time ("Half time: 4-to-5"), each with ⚠ in front only when the step is bigger than the show's limit, plus any hold before stepping off, their own notes, and the ensemble notes. When the route isn't a straight line (a custom path, a follow-the-leader, or a turn), it says so and gives only where they end up, since the straight-line direction would point them the wrong way. **▶ Watch move** plays the move into that set on the field. **Back to my dot** takes you back to that set card. On the field, the Play and Loop controls stay in reach as you scroll through notes. **‹ Previous set** and **Next set ›** stay at the bottom of the screen, wherever the card ends, with **All sets** between them: the whole list, like the printed dot sheet, with **Jump to** at the top. Tap a set in the list to see it as a card again. The two lines of the spot are the biggest on the card, since that's what a student reads first. **Aa**, beside the sun/moon button, makes the cards' text **Large** or **Larger** and turns on **Sunlight** (black on white with heavier edges, for a sunny field); the phone remembers both.

![A performer's set 2, on an upright phone](img/phone.png)

![All sets: the whole list, like a dot sheet](img/phone-all.png)

**Sideways, the phone shows the field.** Turn the phone on its side and the field takes the left side of the screen, with the controls in a column on the right:

![The field and playback on a phone held sideways](img/phone-field.png)

- Under the one line of where they are, the **Field** screen shows the set's notes too: their own (**My notes**) and the **Ensemble** notes.
- **My dots** and **Field**, next to who they are, switch between the two by hand. **Field** is always laid out sideways: on an upright phone it's drawn turned a quarter turn, so turning the phone reads it, with rotation lock on or off. Turning the phone goes back to its own view.
- **Follow my dot** keeps their dot in the middle through each move. Tap it off to see the whole field. Pinch-zoom works either way. Zoomed out on the whole band, performers show as dots until a pinch makes room for their letters.
- The field view button, next to the show's title, reads **Director view** when the field is drawn the way the editor shows it, from the press box. Tap it to switch to **My view**, which turns the field around to match what they see facing the front.
- One line under the field (or at the top of the column) says the set and the spot they're standing on. On the field, the performers closest to them are drawn a little brighter and labeled.
- They can play, step count by count, scrub, or tap a set number to jump to it. Play starts at the show's tempo and follows its tempo changes. The **bpm** box changes the opening tempo on their phone; sets that change the tempo still play as written. If the show has music, Play follows it, and **♪ Music** switches back to the tempos.
- **White field**, next to **Follow my dot**, draws the field white with black lines and letters, for anyone who finds it easier to read. Tap it again for green. On a court or custom floor it's **White floor**. The phone remembers it.
- **Staff (whole band)** always sees the field, upright or sideways.

**Loop a few sets.** **Loop** (next to the tempo) opens a panel to pick **Sets … to …**. Tap **Loop these sets**, and Play starts on the first set and jumps back to it each time it reaches the last one, at the tempo or with the music. The button then reads **Loop 8–10** (or whichever sets). Tap it again to change the sets or **Stop looping**.

![Picking sets 2 to 3 to loop on a phone](img/phone-loop.png)

**Count-in.** The same panel has a **Count-in** checkbox. With it on, every time they press Play the phone clicks 4 counts (and shows 4, 3, 2, 1 over the field) before the drill starts moving, at the tempo, or at the music's pace if it's playing with the music. Tap Pause during the count-in to cancel it. The phone remembers the setting.

**A click for rehearsal.** When there's no recording (or **♪ Music** is off), a **Click** button sits next to the tempo. It clicks every count while the drill plays, with a higher click where each set lands, so a section can run a move with the phone in a pocket or on a stand.

**VoiceOver and big text.** The phone view works with VoiceOver, the iPhone's screen reader: each **My dots** card reads in order with pauses ("Set 2. 16 counts, measures 1 to 4. Splitting 35 and 40 on Side 2. 14 steps behind Front Sideline…"), the name button says "Who are you? G6," and the field says its set and spot are in the line with it. With Safari's **aA** text size turned up (up to 300%), the buttons wrap onto more lines instead of running off the screen, and the student's name always shows.

**Several shows on one phone.** If your Opener, Ballad, Drum Feature, and Closer are separate files, send each one's link. Every link a student opens is added to the list on their phone instead of replacing what's there. The show's title at the top of the screen is a menu: tap it and pick another show to switch. Each show remembers who they are, and a new show starts on the same dot (B5 in the Opener starts as B5 in the Ballad). Opening a link for a show that's already on the phone (an updated version of the same hosted link, or a new share link of the same show) replaces it in place. Two different shows that happen to have the same title are kept apart. Each show has its own permanent id, made when the show is started, so the copy of the Opener on a phone knows it's your Opener and not another band's. **＋ Add a show…** in the same menu opens a box to paste a link or **Scan QR code**, and **Remove this show…** takes the open show off the phone. A phone keeps up to 12 shows.

**In Spanish.** On a phone set to Spanish, the performer view is in Spanish, coordinates included ("3 pasos adentro de la 45 del Lado 2"). **Español** or **English**, at the bottom of the who-are-you list and on the start screen, switches it. The front page has a Spanish version too (freeformdrill.org/es/). The editor and this guide are still in English. The Spanish is a first draft: if you direct a band in Spanish, please tell me how your band says the drill terms.

Students can add FreeFORM to their home screen. In the home-screen app, they open a show with **Scan QR code** or by pasting the link, and add more with **＋ Add a show…**.

To check a performer's view while you write, select one performer and click **Performer view** in the sidebar's **Select** tab. (It's there only when exactly one performer is selected.) You see the show you're editing the way they see it on their phone, starting on them, and you can pick someone else, or **Staff (whole band)**, from the list at the top. It's a preview: it doesn't replace a show saved on that computer or iPad from a link. **← Editor** takes you back. **Open performer view here** in the Share dialog opens a share link on the same screen.

## Using an iPad

![The editor on an iPad](img/ipad.png)

The editor works on an iPad the same way it does on a computer, with a few touch habits:

- **One finger** does whatever the tool does: tap to select or add, drag to move, drag on open field for a box (or, with **Lasso** on, draw around performers to select them).
- **Two fingers** pan and pinch-zoom the field. To move around with one finger, turn on **Pan** in the field's top-right corner, then turn it off to select again. If a second finger lands while the first one has started something, FreeFORM takes that back and moves the view instead.
- While editing a Bézier, use **Shape → Independent handles** to move one handle. Turn it off and drag a round handle at a joint to make the joint smooth again. Pinch with two fingers to get closer without moving the handles.
- **With an Apple Pencil**, the Pencil does the editing. Once you've used it on the field, a single finger or a palm resting on the screen does nothing there, so you can rest your hand while you work. Two fingers still pan and zoom, and they never undo what the Pencil just did. To go back to editing with your finger, reload the page.
- Turn on **Add to selection** to build up a selection without a Shift key.
- On the timeline, tap a set to go to it and swipe to scroll. To move a set to a new count, touch and hold its button until it lifts, then drag. This works the same with a finger or an Apple Pencil. That way a tap or a swipe can't move a set by accident.
- Tap **More tools** for the other drill tools. Tap it again to give that space back to the field. On a smaller iPad on its side, the metronome shows its picture beside its box.
- On an upright iPad, the inspector starts open, below the field and timeline. The field is as wide as the screen either way, so hiding it (the sidebar button) only leaves empty space. When you pick a shape, **Select** opens there automatically, with the handles up on the field. Use **Shape** in the toolbar to switch shapes and scroll inside the inspector to see more options.
- For more room, hide the timeline, the inspector, or both with the buttons at the right end of the toolbar. The field grows to fill that space and fits again.

![Editing an arc with the inspector docked below the timeline on an upright iPad](img/ipad-portrait.png)

With a keyboard attached, the [keyboard shortcuts](#keyboard-shortcuts) work too.

## Saving, backing up, and opening files

**Get a show back.** Lost something? **Help**, then **Get a show back** (also at the bottom of the show menu), asks what happened and has the button for each case: **Undo** for a mistake you just made, **See earlier versions** (below), **Open My shows…** for another show missing from the screen, **Import a file…** when it's gone from this browser (a new computer, or cleared history) and you saved a file, and **Open from a link or recovery code…** for anything else (if you published the show to phones, its link brings the drill back; [the table under A new computer or iPad mid-season](#send-the-show-to-your-performers) says what each kind of copy carries). It also says when you last saved the open show to a file.

![Get a show back](img/recover.png)

**Is my work saved?** The word or two beside the show's name, in the top bar, answers that, and says where: **✓ Saved in browser**, **✓ Saved to file** (the browser has it too), **File needs saving**, **Unpublished changes**, or **⚠ Not saved** (the most urgent one shows). If you undo your way back to the show as you last saved it, the words go back to saying it's saved. Click the show's name for a line about each place your show can be:

- **Browser**: every change is saved in this browser as you go. If the browser can't save (its storage is full), it says **Browser: not saved**.
- **File**: when you last saved a .freeform file, or **unsaved changes** if you've changed the show since.
- **Phones**: the revision your performers have, **rev 6 + changes** if you've changed the drill since you published, or **not published**.

When something isn't saved somewhere it could be, the words turn yellow with a dotted underline, and you can click them to fix it: **File needs saving** and **⚠ Not saved** do the same as **Save** (⌘S), and **Unpublished changes** opens **Publish update…**. The show menu has **Save**, **Save As…**, and **Full backup…** (when the show has music, a tracing picture, or a phone link) right under them, and **Share…** or **Publish update…** is in the top bar.

![The show menu, with the save status](img/save-status.png)

- **Autosave**: every change is saved in your browser right away.
- **Several shows: Opener, Ballad, Closer.** Every show you start, import, or open from the sample is kept in this browser. **My shows…** (under the show's name) lists them, newest change first. **Open** switches to one (the show you had open is saved first). **Open from a link or recovery code…** brings in a show from a link students use, or from a recovery code (see [Send the show to your performers](#send-the-show-to-your-performers)). **Rename…** changes a show's title, **Duplicate** makes a copy to try something new (with its own copy of the recording and tracing picture), and **Delete** removes a show from this browser after asking. Delete can't be undone, so save a file first if you might want the show again. **New show** starts a blank one. Each show keeps its own recording and tracing picture. Undo works within one show: opening another starts its Undo fresh.

  ![The Shows list with three shows](img/shows.png)
- **Earlier versions.** While you work, FreeFORM keeps a copy of each show at most every 10 minutes, including the last 20 and the last one of each day for 60 days. In **My shows…**, click **Versions of "…"**, then choose **Preview** beside the version you want to see. Under the title, **Compared with now** says what's different between that copy and the show as it is now: performers or sets added or gone, sets whose counts changed, and sets where spots differ. On the field, gold rings mark anyone who stands somewhere else now, and the line under the field says how many. Use **Previous set**, **Next set**, or the set menu to look through its formations. Choose **Back to versions** to look at another copy or **Restore this version** to put it in the editor. **Undo** takes the restore back, and FreeFORM keeps a copy of the show as it was before the restore.

  ![Previewing set 2 of an earlier version](img/version-preview.png)
- **Checkpoints.** Before a big change (a midseason rewrite, say), or to keep the version you performed at a competition, click **Save a checkpoint…** at the top of the versions list and give it a name. A checkpoint stays until you delete it (**Delete…** beside it), however many versions come after. It's kept in this browser, like the other versions, so save the show to a file too.

  ![A checkpoint named Before the rewrite, previewed on set 2: Compared with now lists counts changed and spots differing in set 2, and gold rings mark the 15 performers who stand somewhere else now](img/checkpoint.png)
- **Two tabs.** If the same show is open in two tabs (or two windows) and you change it in one, the other says "This show was changed in another tab" and stops saving until you choose: **Load that version** brings in the other tab's changes (Undo goes back), and **Keep this one** saves this tab's version over it. Until you choose, the top bar says **⚠ Not saving**, this tab won't open another show, and opening **My shows…** writes nothing over the other tab's changes.
- **Save** saves the show as a `.freeform` file. This is your real backup, because the autosave lives in only that one browser. Save before big changes and at the end of every session. Where the file goes depends on the browser:
  - **Chrome and Edge** on a computer open a Save dialog the first time, so you pick the folder and the name (a Dropbox or Google Drive folder works well). After that, **Save** writes to that same file without asking, and a note at the bottom of the field says "Saved to Opener.freeform." **Save As…** (next to **Save**) always asks, for a copy with a new name or in a new folder; later Saves go to the new file.
  - **On an iPad,** the share sheet opens. Choose **Save to Files** and pick a folder (iCloud Drive, On My iPad, or a Dropbox or Google Drive folder you've added to Files).
  - **Safari and Firefox** on a computer download the file. It goes to your Downloads folder unless you've set the browser to ask where to save each download (Safari: Settings, General, File download location: Ask for each download; Firefox: Settings, General, Always ask you where to save files).

  In Safari, Firefox, and on an iPad, **Save** and **Save As…** do the same thing (the share sheet or a download), since those browsers can't save back to a file you chose earlier.

  **⌘S** (Ctrl+S on Windows) is the same as **Save**, even while you're typing in a box. FreeFORM forgets the file when you open or start another show, or close the page; the next Save asks again.

  If a show with performers has changes you haven't saved to a file for a week, a note over the field reminds you, with a **Save** button (and **Full backup…** if the show has a recording or a tracing picture). **Later** asks again tomorrow. In **My shows…**, **Backup due** stays beside each show that needs a file copy, even while it's closed or the field reminder is snoozed. Saving a file clears the label.
- **Full backup…** (next to **Save As…**) saves a `.freeform` file that also holds the show's recording and tracing picture, and its publishing if you published it to phones from here, so the show moves to another computer complete and keeps updating the same phone link. Keep a full backup private, since it can change the published show. It's much bigger than an ordinary save (a 4-minute mp3 adds about 8 MB), so keep using **Save** for everyday backups. It always asks where to save, and ⌘S never writes over it. **Import…** on the other computer brings the show in with its recording and picture. Share links never carry the recording.

  A Full backup can carry a recording up to 25 MB and a picture up to 10 MB. A long WAV file is often bigger than that, so use an MP3 of the same music. FreeFORM tells you when you add a recording or picture that's too big, and again when you click **Full backup…**: it names what has to stay out (too big, or no longer in this browser) and asks before saving the backup without it. That way, a backup that saves always opens again.
- **If the autosave fails.** If the browser refuses to save (its storage is full, or it's a private window), a note over the field says so, with **Save now**. Until it's fixed, your work is only in that open tab and any file you save. If you try to open another show then (**New**, **Open**, **Import…**, the sample, or a link), FreeFORM doesn't switch yet. It asks first: **Save a file, then continue**, **Continue without saving** (the latest changes that didn't save are lost), or **Stay here**.
- **Import…** opens a `.freeform` file (older `.freeform.json` files too) as a new show; the one you had open stays under **My shows…**. A file of a show that's already in this browser comes in as a copy beside it, never over it. A file from before November 7, 2026 with facings or guard equipment set opens with them as performer notes on the same set ("Face Side 2," "Flag").
- **Pyware 3D files (`.3dj` and `.3dz`)**: **Import…** also opens these. They've been tested with files from Pyware 8 and older and from Pyware 10. Pyware 11 shows don't open: Pyware 11 saves the dot positions encrypted, and FreeFORM doesn't decrypt drill. If your Pyware can save a copy for an older version, try that copy. A `.3dz` is Pyware 10's package: the drill, its recording, and its pictures. Open the `.3dz` itself (not the `.3dj` inside it) and the music comes in too, already timed to the counts the way it was synced in Pyware, so playback follows it right away.

  You get the sets with their counts and names (sub-sets like 3A, kept as they are when you add or delete sets), measures and notes, sections from Pyware's symbols, label positions, and the roster names in older files. In Pyware 10 files, the measures come from each set's title ("A, 3 - 6" gives measures 3–6, and the whole title stays at the top of the set's note), and set colors come in as the nearest FreeFORM set color. FreeFORM keeps red, yellow, and green for warnings, so a red set comes in Pink. The tempo changes play where they do in Pyware. Pyware keeps a tempo on the set a move goes *to*, and FreeFORM on the set where it starts, so each one shows up one set earlier than in Pyware: the 88 on Pyware's set 9 is **Tempo from here** on set 8. When the show has its recording, Play follows the music, so the music sets the pace. Pyware 10 files don't say which instrument each symbol is, so FreeFORM names those sections from your own section list if you have one (see [Set up a new show](#set-up-a-new-show)), or from FreeFORM's letters, and the summary lists what it guessed; rename any that are wrong under **Sections**. Moves that aren't straight in Pyware (follow-the-leader, rotations, delayed step-offs) come in count by count, with even steps. If a follow-the-leader was only described in the set's note, Pyware saved it as straight lines that run through each other; FreeFORM rebuilds it as a follow-the-leader group when the two sets fit one exactly, and you can change its leader or turns with **Path**. Check which end leads: when the file could have turned at either end, FreeFORM picks the leader nearest the front. Props, drawn markup, and the 3D figures don't come over.

  Pyware 10 saves its music as an Ogg file. It plays in Chrome, Edge, and Firefox. If it won't play in Safari or on an iPad, use one of those.

  If a file looks locked or encrypted, FreeFORM says so plainly instead of calling it damaged. Drill writers can lock a show they sell, and FreeFORM never unlocks or decrypts drill, so for a locked show, ask the drill writer for an unlocked copy. If a show of your own won't open, please tell me with **Send feedback**, and say which version of Pyware saved it.
- **OpenMarch files (`.dots`)**: **Import…** opens these too. You get the pages as sets, with OpenMarch's names (0, 1, 1A, 2, and so on, kept as they are when you add or delete sets), their counts, measures, and notes; a section for each of OpenMarch's sections, with each marcher's drill number (T12 stays T12) and name; and the field, a football field with the nearest of FreeFORM's hashes, or a floor the same size. A curved path comes in count by count, with even steps. If the show file has its music in it, the recording comes along, timed to OpenMarch's beats, so playback follows the music right away. Midsets, shapes, tags, colors, and the field picture don't come over. If a show doesn't come in right, please tell me with **Send feedback**.

  **What each version brings in.** A quick reference; the paragraphs above have the details.

  | File | Opens? | Drill | Sets | Sections and names | Music | Left behind |
  |---|---|---|---|---|---|---|
  | Pyware 8 and older (`.3dj`) | Yes, tested | Every count, so curved, follow-the-leader, and delayed moves come through | Counts, names, notes, label positions | Sections from Pyware's 3D figures; roster names | Not in the file (add it under **Music**) | Props, markup, 3D figures |
  | Pyware 9 (`.3dj`) | Not tested yet | | | | | |
  | Pyware 10 (`.3dj`) | Yes, tested | Every count | Counts, names, notes, measures from set titles, colors, tempos | Sections named from your section list or FreeFORM's letters (check them) | Not in the `.3dj` (open the `.3dz` instead) | Props, markup, 3D figures |
  | Pyware 10 package (`.3dz`) | Yes, tested | Every count | Same as the `.3dj` | Same as the `.3dj` | The recording, timed the way it was synced in Pyware | Props, markup, 3D figures |
  | Pyware 11 (`.3dj`) | No | The dot positions are encrypted, and FreeFORM doesn't decrypt drill | | | | |
  | OpenMarch (`.dots`) | Yes, tested with the format as of late 2026 | Spots on each page, and curved paths count by count | Counts, names (0, 1, 1A), measures, notes | OpenMarch's sections, drill numbers, and names; the field or floor | The recording, when the file carries it | Midsets, shapes, tags, colors, the field picture |

  If you have a Pyware 9 show (or one that doesn't open), please send it with **Send feedback** so it can be tested.

  **After a Pyware or OpenMarch import**, a summary says what came in: performers and sections, sets and counts, measure numbers (or that there aren't any), curved and follow-the-leader routes, and the recording. Under **Check before you teach it**, it lists anything FreeFORM had to work out or leave behind (a follow-the-leader rebuilt from straight lines, a marcher with no spot in the first set, midsets that didn't come over) and what **Review** finds, like moves with very big steps. **Go to the first problem** jumps there, and **Open Review** opens the whole list.

  ![The summary after opening an OpenMarch show](img/import-summary.png)

## Keyboard shortcuts

Press **?** in the editor (or open **Help**, then **Keyboard shortcuts**) to see this list without leaving your show.

![The keyboard shortcuts list, opened with ?](img/shortcuts.png)

### Tools

| Do this | Press |
|---|---|
| Select tool | V |
| Add performer tool | A |
| Text note tool | T |
| Shape the selection (2 or more): Line, Arc, cUrve, Bézier, circle (O), Polygon, star (X), Spiral, blocK, Letters (W, for word) | L, R, U, B, O, P, X, S, K, W |
| Close a menu; back to Select from any other tool; then clear the selection | Esc |

### Selecting and moving

| Do this | Press |
|---|---|
| Select everyone | ⌘A (Ctrl+A on Windows) |
| Lasso: select everyone inside an outline you draw | Option-drag (Alt-drag) on open field |
| Move the selection 1 step | ← → ↑ ↓ |
| Move the selection 4 steps | Shift + arrow |
| Move the selection half a step | Option (Alt) + arrow |
| Move the picked prop 1, 4, or half a step | Arrow, Shift + arrow, Option (Alt) + arrow |
| Copy or paste the selection's spots | ⌘C or ⌘V (Ctrl+C or Ctrl+V) |
| Delete the selection (asks first) | Delete |

### Shape handles, turns, and path points

| Do this | Press |
|---|---|
| With a shape open, or a follow-the-leader group or custom path selected: step through its handles, turns, or points | Tab, or Shift+Tab to go back |
| Move the handle you're on 1, 4, or half a step | Arrow, Shift + arrow, Option (Alt) + arrow |
| Keep the handle where it is, or put it back | Enter, or Esc |

### Playing and the timeline

| Do this | Press |
|---|---|
| Play or pause | Space |
| Back or forward one count (no one selected) | ← or → |
| Move the playhead by keyboard | Tab to the timeline, then ← or → (Home and End for the start and end) |

### The field

| Do this | Press |
|---|---|
| Zoom the field in or out | ⌘+ or ⌘− (Ctrl on Windows), with the mouse over the field |
| Fit the whole field | F, or ⌘0 (Ctrl+0) with the mouse over the field |
| Move around the field | Scroll, or right-drag (or drag with the wheel button) |
| Zoom | Pinch, or ⌘/Ctrl + scroll |

### The show

| Do this | Press |
|---|---|
| Save | ⌘S (Ctrl+S on Windows) |
| Undo | ⌘Z (Ctrl+Z on Windows) |
| Redo | ⇧⌘Z (Ctrl+Y or Ctrl+Shift+Z on Windows) |
| Show this list of shortcuts | ? |

Arrows move the selection the way it looks on screen: ↑ is toward the back sideline. Shortcuts don't fire while you're typing in a box, except ⌘S. When you've moved to a button with Tab, the arrows belong to it, so they never nudge the performers behind it: on the sidebar's tabs, ← and → (and Home and End) go from tab to tab. Click the field to nudge again. With the mouse anywhere but the field, ⌘+, ⌘−, and ⌘0 zoom the whole page, the way they do on any website, so you can make the buttons and text bigger.

## If something goes wrong

**My show is gone.** First look in **My shows…**: another show may be open. Make sure you're in the same browser on the same computer you used before. The autosave doesn't follow you to other browsers or devices. If you saved the show to a file, use **Import…** to open it. If you published it to phones, click the show's name, then **My shows… → Open from a link or recovery code…** to recover the published copy while the link is active.

**I made a mistake.** Undo (⌘Z or Ctrl+Z) works for every edit, including deleting performers. For something older than Undo reaches, try **My shows…**, then **Versions of "…"**.

**A student's phone shows an old version.** A share link holds the show as it was when you made it, so send a new one. A hosted link updates itself when the phone opens it while online. If you changed the file online but the phone hasn't caught up, have the student tap **Check for updates** (at the top of **My dots**) while connected. The line above it says which revision the phone has, when it last checked, and whether it's offline.

**The browser says it's too old.** Update your browser, or on an iPad, update iPadOS to 16.4 or later.

**FreeFORM hit an error.** The error page has **Download autosaved show**, so you can save your work before you reload. If it keeps happening, please [tell me about it](https://github.com/Tillerdawg/freeform-drill/issues/new/choose) and say what you were doing.
