ticket: 084-ti3-tip-icons-box
assessment: meets
must-fix: 0

## What the ticket asked for, as I understood it
TI3 (ticket 084, section TI): the tips box builds each line from `tipLineParts`. Each `{kind}` token becomes a small canvas of `TIP_ICON_PX` CSS px, drawn once at the device pixel ratio (capped at 2) by the renderer's `drawTipIcon`, which `main.ts` passes in, and read aloud through `TIP_ICON_WORDS`. With no drawer passed, the icon shows as its word. Callouts and guide steps stay unchanged.

## Does the branch do it?
The diff against `origin/main` (354031c, PR #153 merged) touches three files: `src/main.ts`, `src/ui/onboarding.ts` and `src/ui/onboarding.test.ts`.

- **Criterion 1, icons drawn inline (browser).** `tipIconNode` in `src/ui/onboarding.ts` makes a `canvas.tip-icon` sized `TIP_ICON_PX * dpr`, with `dpr = clamp(devicePixelRatio, 1, 2)`. It styles the canvas at `TIP_ICON_PX` px, sets the transform to the ratio, and calls the drawer once when the box mounts. With no drawer it returns a `<span>` holding the word. `TIP_ICON_PX = 22` is exported. `mountTipsBox` now builds lines from `tipLineView`, which is built on core's `tipLineParts`. `src/main.ts:247` passes the renderer's `drawTipIcon`. A CSS rule (`vertical-align: -6px`) sets the icon against the text line. Whether it really sits on the baseline is for the browser check, which the main session has done. The code does what the criterion asks. There is one difference in how it is wired: the drawer is an optional third parameter of `mountTipsBox`, not `UIDeps.drawTipIcon`. The tips box is mounted by `mountTipsBox`, not by `mountUI`, so `UIDeps` never reaches it. A parameter gives what the criterion wants: it is optional, it is filled from `main.ts`, and the ui does not import `src/render3d/`. See Could improve 1.
- **Criterion 2, read aloud (test).** Each icon canvas has `role="img"` and `aria-label` set to its word. The old `aria-hidden` empty span is gone, so a screen reader reads the line whole. `TIP_ICON_WORDS` is a `Record<TipIcon, string>`, so the type check alone already forces a word for every kind. No word uses "feed": `feed` reads "power source" and `feed-load` reads "power source reading", as T's rule asks. `tipLineView` is pure and lives in `src/ui/onboarding.ts`. The test, in `src/ui/onboarding.test.ts` under `describe("tipLineView")`, checks two things. First, a line with two tokens gives five parts in order, each icon with its word, and `feed` reads "power source". Second, every kind in `TIP_ICONS` comes back as an icon with a string word. The first check would fail on wrong order, a lost text part, or "feed" leaking in, so it is a real test with the rule in its name.
- **Criterion 3, seen (browser).** Left to the main session, as asked. Callouts (`mountCallout`) and the guide bubble are not in the diff, so they show no icons.

**Test count.** 1 case added, matching the ticket's count. `src/ui/onboarding.test.ts` passes: 8 tests in 770 ms with `--maxWorkers=2`.

## Rule conflicts and risks
- No change to `src/grid/` or `src/night/`, no new dependency, no GDD rule touched. No file outside the ticket's listed files: `src/ui/index.ts` was allowed but turned out not to be needed.
- The ui does not import `src/render3d/`. `main.ts` imports `src/render3d/tipicon` statically, so that file and what it imports (`glyphs`, `overlay`, `look`, `motion`, `timerring`, `powerpoles`) now load with the first bundle rather than with the lazy `import("./render3d")`. I checked their imports: none pulls in Three.js. `relightplan` is already imported statically the same way, so this is a small, accepted cost.
- At a fractional ratio such as 1.25, `canvas.width = 27.5` is cut to 27 while the transform stays at 1.25, so the icon may be cropped by a fraction of a pixel at the edge. May occur, not checked.

## Must fix
none

## Could improve
1. In `tickets/084-first-play.md`, the ticket's *Interfaces* line still says "Added by TI3: `UIDeps.drawTipIcon?`". The branch adds `DrawTipIcon` and a `drawTipIcon?` parameter on `mountTipsBox` instead. The architect may want to update that line so later work does not look for a `UIDeps` field that does not exist. The branch can't make that edit, since the ticket is not in its files.
2. In `tipIconNode` (`src/ui/onboarding.ts`), round the backing size (`Math.round(TIP_ICON_PX * dpr)`) and set the transform to `width / TIP_ICON_PX`, so fractional ratios stay sharp and nothing is cropped.
3. The test's loop over `TIP_ICONS` repeats what the `Record<TipIcon, string>` type already forces. It could check instead that no word contains "feed", which is the half of T's rule the type cannot catch.
