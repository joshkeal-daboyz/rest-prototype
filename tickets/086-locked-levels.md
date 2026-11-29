# 086 · Locked stages on itch

owner: ui (src/ui/, src/main.ts)
status: approved (G1, Josh, 29 Nov 2026, on a card: "Approve (Recommended)"; the card gave the recommended answers to Q3 to Q6 as part of what he approved). Q1: "A win (Recommended)". Q2: "?stages=all (Recommended)".
branch: ticket/086-locked-levels

## Josh's words (29 Nov 2026, in chat)
> "You shouldn't be able to skip levels in the menu on itch.io."

He sent a screenshot of the HUD's **Map** dropdown (top left) open on itch, listing every stage, "01 · First light" to "20 · Turn and turn about", each one choosable.

## Goal
On the itch build, a player can only open a stage once they have won the one before it. The HUD's Map dropdown still lists every stage, so the player sees what is ahead, but a stage not yet reached is greyed out, reads "· locked" and can't be chosen. Winning a stage opens the next one straight away, in the same dropdown, without a reload. Stages already won stay open for replays. `npm run dev` keeps every stage open as today, and Josh can open everything on the itch build with an address flag (Q2).

## What the code does today (read 29 Nov 2026, on `origin/main` 3cfd1cd)
The routes to a later stage on the itch build (`vite build --mode itch`, so `import.meta.env.DEV` is false):
1. **The HUD's Map dropdown** (`src/ui/index.ts`, `#map-picker`). It lists every entry of `collectCityMaps` (all 25 series stages on main today; the screenshot's build had 20), each choosable. `onPick` in `src/main.ts` opens any id. **This is the hole.**
2. **The stage select** (`src/ui/screens.ts`, filled by `stageList` in `src/ui/progress.ts`). It already lists only the won stages and the next one (lowest not won), per Josh's words of 25 Nov 2026 (081 T3: "displays all stages completed and the next stage to complete"). It can't skip. Unchanged by this ticket (Q4).
3. **The win splash's Next** (`nextMap`). It opens the stage after the one just won. The win is recorded on the Relight's first frame, before the splash, so Next only ever opens a stage that this ticket opens too. Unchanged.
4. **`?puzzle=<id>`.** Inside itch's iframe the player can't type an address. Even when the frame's address is opened in its own tab, a non-dev build ignores `puzzle=` (`startScreen` returns "splash" when not dev) and opens on the splash. The one exception is the fallback in `main.ts` when the title can't load stage 01: it then opens `?puzzle=`'s stage, or the first entry. This ticket closes that fallback too (criterion 4).
5. **Keyboard shortcuts.** None change the stage. The only keys that open a stage are Enter on the stage select (route 2) and Enter on the win splash (route 3). The arrow keys on a focused Map dropdown are the browser's own: they skip disabled options in Chrome, Edge and Firefox, and criterion 3's guard covers any browser that doesn't.

**Wins are already recorded.** `recordWin` and `saveProgress` (`src/ui/progress.ts`, ticket 081 T2/T3) keep each won series stage (ids `sNN-...`) under `localStorage["rest-circuits.progress.v1"]` on the frame the job completes. "Won" in this ticket means an entry there. Nothing new is stored. The first-time callouts' "seen" set (084 C3) has nothing to do with this rule. "Clear progress" on the stage select empties the record, which locks every stage after 01 again.

## Acceptance criteria
One PR. It adds at most 3 test cases (aim 2). It removes no tests.

1. [ ] **The rule.** `openStages(entries, progress)` in `src/ui/progress.ts` gives the ids a gated page may open:
   - the lowest-numbered series stage;
   - every won stage (replays stay allowed, Q3);
   - every stage whose previous stage, by number among the listed series stages, is won (a gap in the numbering doesn't block);
   - every entry that is not a series stage (`stageNumber` null), so a dev puzzle is never locked.

   A locked copy (`entry.locked`) is never open when gated. A stage won out of order (through a dev address, before this ticket) stays open, and so does the one after it.
   **test**: 1 case on a fixture of `s01`, `s02`, `s03`, `s05` and one non-stage id. With no progress, only `s01` and the non-stage id are open. After `s01` is won, `s02` opens. With only `s03` won, `s01`, `s03` and `s05` are open and `s02` is not.
2. [ ] **When it applies.** `stagesGated(search, dev)` in `src/ui/logic.ts` returns true on every non-dev build (today that means the itch build; the plain `npm run build` stops at its notice and plays nothing). It returns false in dev unless the address has `stages=locked`, which lets Josh and a builder see the locks in `npm run dev`. On a non-dev build, `stages=all` turns the locks off for that load (Q2). The flag is not added to `DEV_ROUTE_PARAMS`, so a plain dev address with `stages=locked` still opens on the splash.
   **test**: 1 case: dev → false; dev with `stages=locked` → true; not dev → true; not dev with `stages=all` → false.
3. [ ] **The Map dropdown.** `mountUI` takes an optional `isOpen?: (id: string) => boolean`, where absent means every entry is open, as in dev today. An entry that isn't open gets a `disabled` `<option>` and reads `03 · Not enough for all · locked` (Q5). The text says it, so colour isn't the only signal. `mapLabel` gains the closed form. The `"(locked)"` suffix for a locked copy is unchanged; `isOpen` is a different thing and the code never calls it "locked". `main.ts`'s `onPick` also refuses an id that isn't open: it leaves the session as it is and resets the dropdown to the current stage. **test**: the label's closed form is folded into criterion 2's case if `mapLabel` sits in `logic.ts`. Otherwise **no test**: the dropdown itself is **browser**.
4. [ ] **The page wires it.** In `src/main.ts`, `stagesGated(location.search, import.meta.env.DEV)` is read once at load. When gated, `isOpen` reads `openStages(puzzles, progress)` against the current progress. The fallback first map (route 4 above) opens `?puzzle=`'s stage only if it is open, and the first open entry otherwise. When ungated, `isOpen` is not passed and the page behaves exactly as today. **no test** (wiring; criterion 6 checks it).
5. [ ] **A win opens the next row at once.** `UI` gains `refreshPicker(): void`, which re-reads `isOpen` and re-labels and re-enables the options in place, keeping the current stage chosen. `main.ts` calls it right after `saveProgress` on the Relight's first frame. A player who wins 03 can pick 04 from the Map dropdown without a reload and without using Next. **browser**.
6. [ ] **Josh's check.** In `npm run dev` at `/?stages=locked`, after Clear progress on the stage select, play 01 (the select offers only 01, as today). The Map dropdown shows 02 to 25 greyed, each with "· locked". Win 01: 02 becomes choosable at once, and 03 stays locked. Replay 01 from the dropdown. A plain `/` in dev shows every stage open. Then, if Josh wants, `npm run build:itch`, upload it, and repeat on itch without the flag. **browser**.

**Count.** At most 3 (criteria 1 and 2, plus 1 spare if the builder splits the label from criterion 2). Both cases go in the existing `src/ui/progress.test.ts` and `src/ui/logic.test.ts`. No new test file, no city.

## Files
- `src/ui/progress.ts`, `src/ui/progress.test.ts` (`openStages`).
- `src/ui/logic.ts`, `src/ui/logic.test.ts` (`stagesGated`, `mapLabel`'s closed form).
- `src/ui/index.ts` (the `isOpen` dep, disabled options, `refreshPicker`).
- `src/main.ts` (the wiring, the `onPick` guard, the fallback).
- `index.html` only if the disabled option needs a style to read as greyed on the HUD's dark dropdown. The browser's own disabled grey is enough if it reads.

**Must not:** `src/ui/screens.ts` and `stageList` (the stage select is unchanged, Q4), `src/core/`, `src/render3d/`, `src/play/`, `src/grid/`, `src/night/`, `puzzles/`, `tools/`.

## Interfaces
None in `src/core/`. The progress shape is the page's (`src/ui/progress.ts`, the 081 T2 precedent), and the gate is the page's choice, not a puzzle or game rule. The new signatures, all in `src/ui/`:

```ts
// src/ui/progress.ts
export function openStages(entries: readonly StageEntry[], progress: Progress): ReadonlySet<string>;
// src/ui/logic.ts
export function stagesGated(search: string, dev: boolean): boolean;
export function mapLabel(map: { name: string; locked: boolean }, open?: boolean): string; // open defaults to true
// src/ui/index.ts
//   MountUIDeps: isOpen?: (id: string) => boolean
//   UI: refreshPicker(): void
```

No event, no new dependency. The ticket enforces no GDD Decided rule, so `tickets/rules-coverage.md` is unchanged.

## Open questions
None open. All six were answered on one card with G1, 29 Nov 2026.

1. **What opens the next stage: a win, or just reaching the stage?** A win means the job completes and the Relight starts, the moment `recordWin` already stores. Reaching a stage isn't recorded anywhere, and it would let a player open a stage and then skip it straight away. Options: "A win (Recommended)" / "Reaching it".
   **Answered** (Josh, 29 Nov 2026, on a card: "A win (Recommended)"): a win opens the next stage.
2. **How Josh opens everything on itch.** Inside itch's frame nobody can type an address. Josh can open the game's own frame address in a tab (itch serves it from `html-classic.itch.zone/html/<id>/index.html`; devtools shows the iframe's `src`) and add `?stages=all`. That tab keeps its own progress, separate from the one inside itch's page, so his testing doesn't touch his player progress. A tester who found the flag could use it too; the page is password-gated. For his own testing, `npm run dev` already has everything open. Options: "Address flag `?stages=all` (Recommended)" / "No way on itch; test in npm run dev" / "A hidden key on the title screen" (more code, and needs its own wording).
   **Answered** (Josh, 29 Nov 2026, on a card: "?stages=all (Recommended)"): the address flag `?stages=all` on a non-dev build.
3. **Can a won stage be replayed?** Josh already said yes for the stage select (081 T-Q7, "Replay any (Recommended)"). This applies the same rule to the Map dropdown. Options: "Replay any won stage (Recommended)" / "Only the newest stage".
   **Approved with G1** (Josh, 29 Nov 2026, on a card: "Approve (Recommended)", the card giving this recommended answer): any won stage can be replayed.
4. **Does the stage select change?** It already shows only the won stages and the next one, as Josh asked on 25 Nov 2026 ("displays all stages completed and the next stage to complete"). So the locked stages are visible in the Map dropdown only. Options: "Leave the stage select as it is (Recommended)" / "Show the locked stages greyed in the stage select too" (adds `src/ui/screens.ts` and a change to `stageList`, at most 1 more test case).
   **Approved with G1** (Josh, 29 Nov 2026, on a card: "Approve (Recommended)", the card giving this recommended answer): the stage select is left as it is.
5. **Where the locks apply.** Every non-dev build. Today that is only the itch build, because the plain `npm run build` (GitHub Pages) stops at its notice. Dev stays open unless the address says `stages=locked`. Options: "Every non-dev build (Recommended)" / "The itch build only (`MODE === ITCH_BUILD_MODE`)". The two differ only if a second playable build is ever added.
   **Approved with G1** (Josh, 29 Nov 2026, on a card: "Approve (Recommended)", the card giving this recommended answer): every non-dev build.
6. **What a locked row says.** It is greyed (the browser's disabled option) and the text says it too. Options: "`03 · Not enough for all · locked` (Recommended)" / "`03 · Not enough for all · win 02 first`" / "Greyed only, no extra words" (colour alone, against the rule the title screens follow). The row stays one line in the HUD's narrow dropdown.
   **Approved with G1** (Josh, 29 Nov 2026, on a card: "Approve (Recommended)", the card giving this recommended answer): `03 · Not enough for all · locked`.
