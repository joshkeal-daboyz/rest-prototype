ticket: 086-locked-levels
assessment: meets
must-fix: 0

## What the ticket asked for, as I understood it
On every non-dev build (the itch build), the HUD's Map dropdown lists every stage, but a stage whose previous stage hasn't been won is disabled and reads "· locked". A win opens the next stage at once without a reload, won stages stay open for replays, dev stays fully open unless `?stages=locked`, and `?stages=all` lifts the gate on a non-dev build.

## Does the branch do it?
Diffed against `origin/main` (local `main` is stale). The branch touches only `src/ui/progress.ts`, `src/ui/progress.test.ts`, `src/ui/logic.ts`, `src/ui/logic.test.ts`, `src/ui/index.ts`, `src/main.ts` and the ticket. All of them are on the ticket's list.

1. **The rule: met.** `openStages` in `src/ui/progress.ts` skips locked copies and adds every non-stage entry. It sorts the series stages by number and opens a stage if it is the first, or won, or its predecessor in the sorted list is won, so a gap doesn't block. The test "opens the first stage, every won stage, the stage after a won one and non-stage entries" in `progress.test.ts` uses the ticket's fixture: s01, s02, s03, s05, a non-stage id, plus a locked copy s04. It checks all three cases the ticket names, and also that the locked copy stays shut. A broken rule (say, "next" counted by number+1 rather than by list order) would fail the s03→s05 assertion.
2. **When it applies: met.** `stagesGated` in `src/ui/logic.ts` gives `dev ? stages === "locked" : stages !== "all"`. Its test in `logic.test.ts` covers the ticket's four cases. `DEV_ROUTE_PARAMS` is still `["puzzle", "city", "title", "assets"]`, so `stages=locked` alone still opens on the splash.
3. **The Map dropdown: met.** `UIDeps.isOpen?` is optional, and absent means open (`deps.isOpen?.(map.id) ?? true`). A closed option gets `disabled` and `mapLabel(map, false)`, which reads `"<name> · locked"`. A locked copy keeps `"(locked)"`. The label case is a separate test (the spare the ticket allows). `onPick` in `main.ts` refuses a closed id and calls `refreshPicker()`, which sets `selected` back to the current stage. The main session's browser check agrees: choosing s03 snapped back to s01 and no stage loaded. No style was added to `index.html`; the browser's own disabled grey was accepted in the session's check.
4. **The page wires it: met.** `gated` is read once at load. `isOpenNow` reads the live `progress` each call, and `isOpen` is passed only when gated (`...(gated ? { isOpen: isOpenNow } : {})`). The fallback first map takes `?puzzle=` only if it is open, and otherwise the first open entry. Ungated, `isOpenNow` is always true, so the fallback is today's `entries[0]`.
5. **A win opens the next row at once: met in code, not seen in a browser.** `s.ui.refreshPicker()` follows `saveProgress` on the Relight's first frame, inside the `stageNumber !== null` branch. `paintPicker` re-reads `isOpen` and re-labels and re-enables the existing options in place. The main session did not see a real win refresh the dropdown without a reload, so that part is left to Josh (criterion 6).
6. **Josh's check: browser.** The session's facts cover the locked list, the snap-back, the reload after a win, and plain dev staying open. A live win, Clear progress and itch are left to Josh.

**Merge resolution** (`cbd5de1`, `src/ui/index.ts`): the return now holds 084 I's `partsAnchor` and `focusParts` plus `refreshPicker: paintPicker`, and both function bodies are kept. It is correct, and the `UI` interface declares all three.

**Tests.** 3 new `it(` cases against `origin/main`, none rewritten or removed. That is within the ticket's cap of 3 and the policy's 15. Each has the rule in its name and would fail if the criterion broke. They are fixtures, not cities. `npx vitest run --maxWorkers=2 src/ui/progress.test.ts src/ui/logic.test.ts`: 51 passed, 1.37 s.

## Rule conflicts and risks
- No `src/grid/` or `src/night/` change, no new dependency, no GDD Decided rule touched, no file outside the ticket's list.
- Clear progress happens on the stage select, before any session's UI is mounted, and each `open()` mounts a fresh UI with the current progress. So a stale dropdown after Clear can't arise on the paths I read. Not run in a browser.
- The win splash's Next (`nextMap`) is not gated. As the ticket says, the win is recorded first, so Next only opens a stage that is already open. That holds as long as `nextMap` keeps the same order as `openStages`; both run over `puzzles`.

## Must fix
none

## Could improve
1. `isOpenNow` rebuilds the whole `openStages` set on every call, and `paintPicker` calls it once per option: 25 × 25 work per repaint. That is harmless at this size. Building the set once inside `paintPicker` (say, an `openSet()` dep) would be tidier, but it isn't worth a round.
