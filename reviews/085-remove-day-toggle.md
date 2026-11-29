ticket: 085-remove-day-toggle
assessment: meets
must-fix: 0

## What the ticket asked for, as I understood it
Delete the dev-only Day / Night toggle (ticket 060 B: the button and the L key) and its 12 tests, unhook it from the city view and the plan view, and fix the two pieces of text that describe it. The `light=` parameter and the pipeline city's day default stay (Josh's answer to Open question 1).

## Does the branch do it?
- **Criterion 1 (files and wiring gone).** Met. `src/render3d/daytoggle.ts` and `src/render3d/daytoggle.test.ts` are deleted. In `src/render3d/cityview.ts` the import, `toggleHost?` in `CityPlayOptions`, the `import.meta.env.DEV` toggle block and `toggle?.dispose()` are removed. `src/render3d/plan3d.ts` has the same four removals, including the `toggleHost` option in `PlanRendererOptions`. A grep of `src/`, `tests/`, `tools/` and `docs/city-style/` for `daytoggle`, `toggleHost`, `DayToggle`, `isFlipKey` and `createDayToggle` finds nothing. CI's typecheck is green, so no dangling references are left. `applyLightMode` on model load is kept in both views, as the ticket says.
- **Criterion 2 (12 cases removed, none added).** Met. The deleted test file on origin/main holds exactly 12 `it(`/`test(` cases, and the diff adds none. Coverage of the behaviour that stays (`lightModeFor`, the production build always at night, the plan view opening in day) is in `lighting.test.ts` and `plan3d.test.ts`, which this branch leaves untouched.
- **Criterion 3 (browser).** I can't check this from code; the main session says it saw no button, L did nothing, and s01 was at night. The code agrees: nothing else mounts a button or listens for L, and the opening light mode still comes from `lightModeFor`, which hasn't changed. Nobody has looked at `city=tiles` in a browser, but it uses the same unchanged `lightModeFor` path, so it should still open in day.
- **Criterion 4 (text).** Met. The plan3d doc comment no longer mentions the L key and the button. `docs/city-style/testing-daylight.md` line 18 drops the L key / button sentence and keeps the `light=` sentence.

## Rule conflicts and risks
- None found. The branch touches only the ticket's files (plus the ticket itself). It touches nothing in `src/grid/` or `src/night/`, changes no GDD rule and adds no dependency.
- `docs/handoff-2026-11-19.md:13` still mentions "L key" under 060. That is a dated handoff record, outside the ticket's files, and it is right to leave it.

## Must fix
none

## Could improve
none
