ticket: 100-stage-title
assessment: meets
must-fix: 0

## What the ticket asked for, as I understood it
In play, a one-line title "7 : The Long Way" at the top centre, between the Goal column and the Undo/Reset column. Its name shrinks (ellipsis, then the number alone) before it ever pushes the HUD down, and it takes its own row only at phone widths. Nothing collides with it, and stage names are shown in title case in the title, Stage Select and the win splash.

## Does the branch do it?
This is round 2, reviewed at head 4487c22 and diffed against `origin/main` (54e9b2d). The round-1 must-fixes were the win banner covering the title and the missing `titleCase` test. Both are fixed in 4487c22. CI did not run because of the GitHub Actions outage. I ran the branch's own tests in D:\rest-t100: `progress.test.ts`, `blockers.test.ts` and `win.test.ts` all pass (31 tests, 1.35 s), and `npx tsc --noEmit` exits 0.

1. **The words.** Met in effect, as in round 1. `stageTitle(key, name, short)` returns a string rather than the ticket's `{ number; name }`. The behaviour is the one the ticket asks for: no leading zero, the `NN · ` prefix dropped, and a pilot or a `locked/` copy reading its name alone. The case "reads a series stage as 'N : Name' ..." in `src/ui/progress.test.ts` checks it.
2. **Drawn at the top centre.** Met in effect. `h1.stage-title` is drawn only when `deps.title` is given, with `nowrap`, and `open()` passes it using `entry.key`. It is one text node, not two spans.
3. **Plain text, readable.** Met in the code (`index.html`): no background, border or padding, `var(--ink)`, 16 px, weight 600, and two dark text shadows. Whether it reads over a lit building is for Josh to judge by eye.
4. **Changes with the stage.** Met. It is built in `mountUI`, which `open()` calls for every stage, and it sits inside `#ui`.
5. **Nothing collides with it.**
   - One row, shrinks before it moves, own row only when the number alone does not fit: `placeTitle()` in `src/ui/index.ts`. Unchanged since round 1, and met.
   - **Win banner (round-1 must-fix 1): fixed.** `placeBanner()` (`src/ui/index.ts` ~938) sets the banner's `top` to 8 px under `topRowBottom()`, the lowest of `.hud-left`, `.hud-right` and the title. `update()` calls it every frame, after `placeTitle()` and after the banner is unhidden, so it follows a resize or a change of row. The inline `top` overrides the `top: 16px` in `index.html`'s `.banner` rule. The banner can no longer sit over the title.
   - `placeNotices` and `placeSplash` now use `topRowBottom()` too, so they count the title (round-1 could-improve 3, done). The splash still counts the banner's bottom when the banner shows.
   - Map fit (`hudTopInset` counts `.stage-title`), `BLOCKER_SELECTORS` (with its rewritten case in `blockers.test.ts`) and `pointer-events: none`: met, unchanged.
6. **Josh sees it.** Browser check; I did not run it.
7. **Title case (round-1 must-fix 2): fixed.** A new `titleCase` case in `src/ui/progress.test.ts` checks the ticket's examples:
   - "This way or that" becomes "This Way or That".
   - "Let it blow" becomes "Let It Blow".
   - "Turn and turn about" becomes "Turn and Turn About".
   - "What it runs on" becomes "What It Runs On", so a short word in last place takes a capital.
   - "Lantern Post Seven" is left unchanged.

   `from` and `up` were dropped from `TITLE_SMALL_WORDS`, so the word list now matches the ticket (round-1 could-improve 2, done). Casing is applied in the title, in `stageList` rows and in the win splash. No puzzle file is edited.

**Test count against `origin/main`:** 4 cases, which is what the ticket planned and well under 15.
- 2 added: the `stageTitle` case and the `titleCase` case.
- 2 rewritten: the `BLOCKER_SELECTORS` case and the `stageList` case's expected rows.

No city is built in any test.

## Rule conflicts and risks
- No change to `src/grid/`, `src/night/`, `src/core/`, `src/play/`, `src/render3d/` or `puzzles/`. No new dependency, and no GDD rule is touched. Every file changed is in the ticket's list.
- As in round 1, `titleNaturalWidth` caches each width the first time it measures it. If a later code path mounts the UI while `#ui` is hidden, the cached width could be 0. This may occur, not checked; every current path unhides `#ui` first.

## Must fix
none

## Could improve
1. Bring the ticket and the code back into line (carried from round 1). Criteria 1 and 2 name `{ number; name }`, `UIDeps.title?: { number; name }` and two spans. The branch has a string, a `short` flag and `titleShort`, and it uses a 60 px `NAME_ROOM` threshold. The behaviour matches, but the ticket's interface text does not.
2. In `titleNaturalWidth`, don't cache a measurement of 0, so that a future mount while hidden cannot leave the title 0 px wide.
