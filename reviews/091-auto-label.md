ticket: 091-auto-label
assessment: meets
must-fix: 0

## What the ticket asked for, as I understood it
The Graphics row's Auto button should name the tier Auto would pick with no saved setting (address and device signals only), so the Surface reads "Auto (Fast)" even with Fastest saved. The pressed button and the tier the page uses stay as they are. The ui field `chosen` is renamed `auto`. No new tests, at most one rewritten.

## Does the branch do it?
- **Auto's tier ignores the saved setting.** `src/main.ts` sets `autoTier = m.chooseQuality(m.qualitySignals(location.search, null)).tier` on the line right after `m.initPageQuality(...)`, once per page, using the existing exports from `src/render3d/index.ts` (`chooseQuality`, `qualitySignals`). Because `saved` is null, `chooseQuality` (src/render3d/quality.ts:67) goes address, then GPU, then memory, then default, and never the saved setting. `qualitySignals` makes one 1 x 1 context through `gpuRenderer()` and frees it with `WEBGL_lose_context`, so this adds exactly one throwaway context. The `graphics:` line now passes `{ auto: autoTier, ... }` in place of `pageQuality().tier`. `frameCap` and `initPageQuality` are not changed, so the tier the page uses is the same as before. The browser check on the Surface is the main session's job; I didn't run it.
- **The ui's field says what it holds.** `UIDeps.graphics` is now `{ auto: QualityTier; onChange(): void }`. Its doc comment says "the tier Auto would choose with no saved setting". `graphicsOptions(auto)` and the `GraphicsOption` and `TIER_WORD` comments are updated. The label wording ("Auto (<word>)", Fastest, Fast, High) is unchanged. Nothing named `chosen` is left on the graphics path.
- **The pressed button is unchanged.** The refresh at src/ui/index.ts:590 still reads `readQuality(browserStorage())`, and the diff doesn't touch it.
- **One test rewritten at most.** One assertion line in `src/ui/quality.test.ts` was rewritten to the Surface case: `graphicsOptions("low")` gives `["Auto (Fast)", "Fastest", "Fast", "High"]`. The diff adds no `it(` / `test(` and removes no test. `npx vitest run --maxWorkers=2 src/ui/quality.test.ts`: 4 passed, 0.6 s.

## Rule conflicts and risks
- None found. The branch touches only `src/main.ts` and `src/ui/` (plus the ticket). It doesn't touch `src/grid/`, `src/night/` or `src/render3d/`, and adds no dependency.
- The `graphics:` guard is now `r3d && autoTier`. `autoTier` is set synchronously right after `r3d = m`, so the row can't go missing once r3d has loaded.

## Must fix
none

## Could improve
1. `src/main.ts` line 523: the comment "chosen once, from the saved setting" is still true, but a few words saying that Auto's label is worked out separately, on the next line, would stop a reader from mixing the two tiers up. Optional.
