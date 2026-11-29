ticket: 090l1-fastest
assessment: meets
must-fix: 0

## What the ticket asked for, as I understood it
PR 3 of ticket 090 (L1a to L1c). Add a `lowest` tier (the player sees it as "Fastest") to core. Auto picks it for Mali, Adreno, PowerVR and software GPUs, and `quality=lowest` forces it. It uses Fast's per-pixel settings with a 60 m reach and `maxFps` 30. The Graphics row lists Auto, Fastest, Fast and the full tier. main.ts skips any frame that is not due under a pure `frameDue`, and the drawn frames keep real time. On top of that, Josh asked in chat (29 Nov 2026) for the player word "Sharp" to become "High" ("Shave the verbaige to \"High\""; "Don't worry about stored settings").

## Does the branch do it?
Diff read against `origin/main` (1a0c2eb). The local `main` ref is stale, at 77d45bd, and makes the diff look much bigger than it is.

**L1a (core).** `src/core/quality.ts` matches the ticket's exact change: `QualityTier = "lowest" | "low" | "high"`, `QUALITY_TIERS` has three entries, and `isQualityTier` accepts `"lowest"`. The storage key and the address param are unchanged. Met.

**L1b.1, the choice.** `src/render3d/quality.ts` takes the mobile and software names out of `LOW_GPU` and puts them in a new `LOWEST_GPU`. `chooseQuality` tests it before `LOW_GPU`, with reason `gpu`. Memory at most 4 GB still gives `low/memory`. The rewritten first case in `src/render3d/quality.test.ts` checks every point the criterion lists:
- the Mali-G52 string, an Adreno, a PowerVR and a SwiftShader string give `lowest/gpu`;
- UHD 615 and the Laptop Go stay `low/gpu`;
- Iris and RTX stay `high/default`;
- memory 4 gives `low/memory`;
- address `lowest` beats saved `high`.

Met.

**L1b.2, the address.** The address case adds `?quality=lowest` → `lowest`, and the old assertions stay. Met.

**L1b settings.** `QUALITY_SETTINGS.lowest` is `{ maxPixelRatio 1, antialias false, streetLightsMax 8, reachM 60, maxFps 30 }`, and `high` and `low` get `maxFps: Infinity`. That is what the ticket specifies. `cityview.ts` reads `reachM` through `QUALITY_SETTINGS[quality.tier]`, so the fog and the reach follow with no edit there. `title3d.ts` reads only `antialias` and `maxPixelRatio`, so it is untouched, as the ticket allows. No other code compares the tier to `"low"` or `"high"`, so nothing misses the new tier (grep of `src/`).

**L1b.3, seen.** Browser, for Josh.

**L1c.1, Fastest's word.** `TIER_WORD` is `{ lowest: "Fastest", low: "Fast", high: "High" }`, and `graphicsOptions` returns Auto, lowest, low, high. The rewritten case in `src/ui/quality.test.ts` reads a stored `"lowest"` back, writes it, and checks the labels `Auto (Fastest), Fastest, Fast, High` and the values `[null, "lowest", "low", "high"]`. Met, with "Sharp" read as "High" per Josh's chat words.

**L1c.2, the cap.** `frameDue` in `src/ui/quality.ts` is pure and matches the ticket's formula, `now - lastDrawn >= 1000 / maxFps - 2`, with Infinity always due. The added case checks three points: 33.3 ms is due at 30 fps, 16.7 ms is not, and Infinity is always due. The ticket's example, "31.3 ms after the last drawn is due", contradicts its own formula: 1000/30 - 2 = 31.33, so 31.3 is not due. The builder kept the formula and its stated purpose (draw on every second vsync of a 60 Hz screen), and tested at the real second vsync (33.3) instead. I count the criterion as met in intent; the 0.03 ms gap has no effect on play. See Could improve 1.

**L1c main.ts.**
- `frameCap` is read once from `QUALITY_SETTINGS[pageQuality().tier].maxFps` after `initPageQuality`. A tier change reloads the page, so reading it once is enough.
- `frame` asks for the next frame first, then returns at once when the frame is not due. Nothing runs on a skipped frame: no tick, no draw, no ui update.
- `last` is set only on a drawn frame. So `dt = min(0.1, (now - last)/1000)` is the time since the last drawn frame, and `frameIntervals`, the readout, counts only drawn frames.
- The Relight's clock comes from `play.tick(dt)` on drawn frames, so it keeps real time and is neither cut short nor skipped. The Decided rule that a Relight can't be interrupted holds.

Met.

**L1c.3 and L1c.4.** Browser, for Josh.

**Count.** 3 cases rewritten (two in `src/render3d/quality.test.ts`, one in `src/ui/quality.test.ts`) and 1 added. The ticket planned exactly that: 4, under 15. All on fixtures; no whole-city test, no report-only test. Both files pass locally (9 tests, 642 ms).

**Files.** `src/core/quality.ts` (L1a), `src/render3d/quality.ts` and its test (L1b), `src/ui/quality.ts`, its test, `src/ui/index.ts`, `src/main.ts` (L1c), and the main session's `docs/design/081-F-measurements.md` rows. All are listed in the ticket. `cityview.ts`, `merge.ts`, `plan3d.ts` and `windows.ts` are untouched, as G1a's parallel PR needs. The `index.ts` change is CSS only: a 2 x 2 grid for the four choices in the 200 px popover, which the ticket allows "only if the row's layout needs it", and four buttons in one row would need it.

## Rule conflicts and risks
- No change to `src/grid/` or `src/night/`, no new dependency, no GDD Decided rule touched.
- The builder's flag about a throw inside `frame()`. Because `requestAnimationFrame(frame)` now runs first, a throw no longer freezes the loop on that frame. The same throw comes back about 30 or 60 times a second, and each failed frame stops partway, after some of its work is done. The ticket asked for the next frame to be requested before the early return, so this follows from the ticket. It is a change in how a bug looks to Josh, though: a flood of console errors and a half-updating game, not a frozen screen. Not a blocker.
- The builder's flag about the splash and title screens. They are capped too, because `screens?.frame(now)` sits behind the cap. That fits the ticket ("the skipped frame does nothing"). Until the render3d import resolves, `frameCap` is Infinity, so the very first frames are uncapped, which is harmless.
- The "Sharp" to "High" rename. All player-facing text in `src/` now says High, and the stored value stays `"high"`, so saved settings carry over anyway. The ticket text (`tickets/090-mali-tier.md`) still says "Sharp" in several places. That is for the architect to tidy, not this branch.

## Must fix
none

## Could improve
1. `src/ui/quality.test.ts` / ticket: the ticket's example (31.3 ms due at 30 fps) and its formula (`- 2` ms slack) disagree. Either the architect corrects the example in the ticket, or the test gains the boundary point the formula really sets, for example `frameDue(1031.4, 1000, 30)` true and `frameDue(1031.3, 1000, 30)` false, so that a change to the slack is caught. As written, the test would still pass with a slack anywhere from 0 to 16.6 ms.
2. `src/main.ts`, `frame()`: if Josh would rather a bug froze the game than repeated every frame, the loop could ask for the next frame both before the early return and at the end of a drawn frame. Then a throw on a drawn frame stops the loop as it did before. This is a choice for Josh, not a defect.
3. `src/ui/index.ts`: in the grid, `.graphics-option`'s `flex: 1` no longer does anything and could go.
