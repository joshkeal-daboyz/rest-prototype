# 085 · Remove the day and night toggle

owner: renderer (src/render3d/, docs/city-style/)
status: approved (G1, Josh, 28 Nov 2026, on a card: "Approve (Recommended)"). Asked for in chat the same day: "Get rid of the option to toggle between day and night."
branch: ticket/085-remove-day-toggle

## Josh's words (28 Nov 2026, in chat)
> "Get rid of the option to toggle between day and night."

## Goal
In `npm run dev`, Josh sees no "Day / Night" button at the bottom left of any view, and pressing L does nothing, on a city puzzle and on the pipeline city (`city=tiles`, `city=plan`). The game plays in its night light as before. The toggle was ticket 060 B, a dev-only testing aid (`src/render3d/daytoggle.ts`). It is deleted along with its tests and the two places that mount it.

## Measured (architect, 28 Nov 2026, origin/main at `855e013`, from the code, no browser)
- `src/render3d/daytoggle.ts` holds the key (`isFlipKey`), the button (`pageDayToggleHost`, `DAY_TOGGLE_LABEL`) and `createDayToggle`. It is imported only by:
  - `src/render3d/cityview.ts`: the import on line 26, `toggleHost?` in the options on line 748, the `if (import.meta.env.DEV)` block on lines 1079 to 1087, and `toggle?.dispose()` on lines 1621 and 1622;
  - `src/render3d/plan3d.ts`: the import on line 30, `toggleHost?` in `PlanRendererOptions` on lines 1338 and 1339, the block on lines 1464 to 1472, `toggle?.dispose()` on lines 1613 and 1614, and the doc comment on line 1352 ("the L key and the button flip it").
- `toggleHost` is passed only by `src/render3d/daytoggle.test.ts`. No other test names the toggle.
- **Other runtime light switches, which this ticket leaves alone** (see Open questions):
  - the `light=` address parameter, read once at open by `lightModeFor` (`src/render3d/lighting.ts:78`). It works in dev builds only, and a production build is always night;
  - the pipeline city (`city=tiles`, `city=plan`, dev routes) opens in **day** unless `light=night` (060's "so it's easy to see");
  - `applyLightMode` on model load (`cityview.ts:903`, `plan3d.ts:1432`). This keeps late-loaded materials in the mode the view opened in, and it stays.

## Acceptance criteria
All in one PR. **It removes 12 test cases and adds none.**

- [ ] `src/render3d/daytoggle.ts` and `src/render3d/daytoggle.test.ts` are deleted. No file under `src/` imports `./daytoggle`. `toggleHost` is gone from the city view's options and from `PlanRendererOptions`, and so are both `if (import.meta.env.DEV)` toggle blocks and both `toggle?.dispose()` lines. **no test**: CI's typecheck fails on a dangling import or option, and a deleted feature needs no test that it is absent.
- [ ] Every test in `daytoggle.test.ts` is removed: 12 cases (`isFlipKey` ×2, `createDayToggle` ×3, the tile view's toggle ×5, dev only ×2). The behaviour that stays is already covered, so nothing is moved or added. `lightModeFor`, including "a production build is always night" and the tile view's day default, is tested in `src/render3d/lighting.test.ts`. The plan view opening in day is tested in `src/render3d/plan3d.test.ts`'s renderer case ("draws the plan into a scene, in day, ...").
- [ ] In `npm run dev`, a city puzzle (`?puzzle=s01-first-light`) and the pipeline city (`?city=tiles`) show no "Day / Night" button at the bottom left. Pressing L changes nothing. The puzzle is at night, and the pipeline city opens as it did before, in day (unless Open question 1 says otherwise). **browser**
- [ ] The text that describes the toggle no longer does: the plan3d doc comment on line 1352, and the sentence about the L key and the button in `docs/city-style/testing-daylight.md` line 18. The `light=` sentence there stays. **no test**

## Files
- `src/render3d/daytoggle.ts`, `src/render3d/daytoggle.test.ts` (deleted)
- `src/render3d/cityview.ts`, `src/render3d/plan3d.ts`
- `docs/city-style/testing-daylight.md`

Nothing else. `tickets/060-daylight-mode.md` is not edited, since this ticket supersedes its section B.

## Interfaces
None new. This ticket removes `DayToggleHost` and the `toggleHost` option. It adds no dependency.

## Open questions
1. **The `light=` address parameter and the pipeline city's day default.** These are also a way to switch between day and night, but at load time, from the address, and in dev only (`light=day` on a puzzle, `light=night` on `city=tiles`). They are not a toggle in the game, and the style docs and checks rely on them: `docs/style-loop.md`, the 16.8 R13 row's `cam=street&run=0&light=day` (pinned in `src/render3d/styleguide.test.ts:638`) and `docs/city-style/*.md`. **Default: keep both.** This ticket removes only the button and the L key. If Josh wants every view at night with no way to change it, that is a follow-up ticket. It would touch `lighting.ts`, its tests, the styleguide row and the style loop's instructions to the judge. Answer options: "Keep the light= parameter (Recommended)" / "Remove it too, in a follow-up ticket".
   **Answered** (Josh, 28 Nov 2026, on a card: "Keep it (Recommended)"): the `light=` parameter and the pipeline city's day default stay.
