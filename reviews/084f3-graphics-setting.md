ticket: 084f3-graphics-setting
assessment: meets
must-fix: 0

## What the ticket asked for, as I understood it
A Graphics row (Auto naming the chosen tier, Fast, Sharp) and an off-by-default "Show frame rate" option in the sound popover. The choice is saved under `QUALITY_STORAGE_KEY` and read by `main.ts` into `initPageQuality` before any view or title is made, and a change reloads the page. The readout shows 1000 over the median of the last 60 frame intervals, updated twice a second, in a corner where it covers nothing. 2 tests added.

## Does the branch do it?
Diff against `origin/main`: `src/main.ts`, `src/ui/index.ts`, `src/ui/blockers.ts`, `src/ui/blockers.test.ts`, new `src/ui/quality.ts` and `src/ui/quality.test.ts`. All are inside the ticket's files.

1. **The saved choice: met.** `readQuality` / `writeQuality` in `src/ui/quality.ts` use `isQualityTier` and `QUALITY_STORAGE_KEY` from core. A storage that throws, or a missing one, reads as null, and a write to it returns false. Test: `quality.test.ts` "reads low and high, ignores anything else, and reads a refusing storage as Auto". It covers low, high, the foreign value "medium", removal for Auto, a throwing storage and null storage. 1 case.
2. **The readout's number: met.** `frameRate` returns 1000 over the median, and 0 for an empty list. Non-finite and non-positive intervals are dropped. Test: "is 1000 over the median interval, and 0 for no intervals", with odd and even counts and an outlier. 1 case. Both tests name the rule and would fail if it broke.
3. **Before any view: met.** `main.ts` calls `m.initPageQuality(readQuality(browserStorage()))` as the first line after `import("./render3d")` resolves. That is before `startScreens` (which makes `createTitleView`) and before any `open()`/`createMapRenderer3d`, since `r3d` is null until then. The dev-only asset gallery path (`?assets=`) imports render3d without it. That path is no part of the game, so it falls back to `pageQuality()`'s own choice, which the ticket allows.
4. **Seen, in the itch build: partly verified, by the main session on the dev server rather than `vite preview` of the itch build.** Its checks were: Fast saved "low" and reloaded, with the canvas at ratio 1 and antialias off. Auto read "Auto (Fast)" and then went back to 1536 px. The frame-rate box saved and cleared its key. The readout sat bottom right, clear of the HUD and goal list. From the code, nothing differs between the itch build and the dev server on this path: the storage, the reload and the CSS are the same. The readout is also added to `BLOCKER_SELECTORS`, so markers and clicks avoid it while it shows. When it is hidden it is `display:none` and measures 0x0, so it drops out. Whether it covers a marker, and how it behaves inside the itch iframe and from the keyboard, are still Josh's to check in the browser.

Test count: 2 added, 1 rewritten (the pinned `BLOCKER_SELECTORS` list). That is 3, well under 15. Both test files pass locally (`npx vitest run --maxWorkers=2 src/ui/quality.test.ts src/ui/blockers.test.ts`: 14 passed, 580 ms).

## Rule conflicts and risks
- No hard-rule break: `src/grid/` and `src/night/` are untouched, `src/ui/` does not import `src/render3d/` (the tier comes in through `UIDeps.graphics` from `main.ts`), `src/core/` and `src/render3d/` are untouched, and there is no new dependency.
- No GDD Decided rule touched.
- `browserStorage()` now returns `Storage | null` instead of `StorageLike | null` in both `main.ts` and `ui/index.ts`. The reason is that `QualityStorage` needs `removeItem`. It is harmless, but it is a change beyond the new code.
- The Graphics row and the frame-rate box live inside `mountSound`, so they show only when there is an audio engine. Today there always is one.
- `frameIntervals` is kept across stage changes, so the first readout after a new stage still holds the last stage's intervals for up to a second. Harmless.

## Must fix
none

## Could improve
1. `src/ui/index.ts`: mount the Graphics row and the frame-rate box even when `deps.audio` is missing, or note in `UIDeps.graphics`' comment that they depend on the sound dock. That way a session without sound does not silently lose the setting.
2. `src/main.ts`: clear `frameIntervals` when a new session opens, so the first readout on a stage is that stage's own.
3. For criterion 4, run the planned `npx vite preview` check of the itch build once in the iframe before Alice gets it. That confirms localStorage is allowed inside itch's frame. If it is refused, `writeQuality` returns false and the reload would bring back Auto with no message.
