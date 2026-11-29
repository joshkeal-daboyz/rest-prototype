# 091 · Auto's label names what Auto would choose

owner: ui (src/ui/ and src/main.ts)
status: approved. G1: Josh, 29 Nov 2026, on a card. He was asked "Fix it so Auto's label shows what Auto would choose?" and answered **"Fix it (Recommended)"**. The option read: "A small ui ticket: Auto (Fast) on the Surface whatever you picked; one test rewritten."
branch: ticket/091-auto-label

## Goal

On the Graphics row in the sound popover (084 F3, 090 L1), the Auto button says which tier Auto would pick on this device, and that stays the same whichever button is pressed. Today main.ts passes `graphics: { chosen: r3d.pageQuality().tier }`. `pageQuality()` takes a saved hand choice into account, so on Josh's Surface (Intel UHD 615) with Fastest picked by hand the button reads "Auto (Fastest)", even though Auto alone would pick Fast there. When this ticket is done the Surface reads "Auto (Fast)" whatever is saved, and the pressed button still shows the saved choice (Fastest pressed when Fastest is saved, Auto pressed when nothing is saved). The tier the page actually uses does not change.

## Acceptance criteria

One PR. It adds no test cases and rewrites at most one.

- [ ] **Auto's tier ignores the saved setting.** main.ts works out Auto's tier once per page, right after `initPageQuality`, as `chooseQuality(qualitySignals(location.search, null)).tier`, using render3d's existing exports from `./render3d`. It passes that tier to the ui in place of `pageQuality().tier`. The tier then follows the address (`?quality=`) and the device signals (GPU string, device memory) and never the saved setting. Only one extra throwaway 1 x 1 context is made per page, and it is released at once (as `qualitySignals` already does). **browser**: on the Surface, with Fastest saved, the row reads "Auto (Fast)", Fastest, Fast, High, and Fastest is pressed. After Auto is pressed (and the page reloads), it still reads "Auto (Fast)" and Auto is pressed. The main session checks this in the dev pane or on the device. No headless browser is used.
- [ ] **The ui's field says what it holds.** In `src/ui/index.ts`, the `graphics` option's `chosen` is renamed `auto`, with its doc comment changed to say "the tier Auto would choose with no saved setting". `graphicsOptions` takes that tier, and its comment and `TIER_WORD`'s comments say the same. No label wording changes: "Auto (<tier word>)", Fastest, Fast, High. **no test**: the label function's output does not change, so typecheck covers the rename.
- [ ] **The pressed button is unchanged.** The pressed state still comes from `readQuality(browserStorage())` (src/ui/index.ts, the refresh around line 590). This ticket does not touch it. **no test**: existing behaviour, covered by the browser check above.
- [ ] **One test rewritten at most.** If the builder renames the parameter, it may rewrite the label assertion in `src/ui/quality.test.ts` (today `graphicsOptions("lowest")` giving "Auto (Fastest)", ...) to the Surface case: `graphicsOptions("low")` gives `["Auto (Fast)", "Fastest", "Fast", "High"]`. No new `it(` / `test(`. No test is removed.

## Files

- `src/ui/` (index.ts, quality.ts, quality.test.ts)
- `src/main.ts` (the `initPageQuality` block around line 520, and the `graphics:` line around line 258)

Out of scope: `src/render3d/`. The existing exports `chooseQuality`, `qualitySignals` and `pageQuality` from `src/render3d/index.ts` are enough, so no helper is added there. If the builder finds it needs one, it stops and the ticket is re-cut with a renderer line.

## Interfaces

None new in `src/core/`. The only interface change is the rename inside the ui: `UIDeps.graphics` becomes `{ auto: QualityTier; onChange(): void }`, made by the ui owner in this ticket. No new dependencies.

## Open questions

None. Josh answered the only question, the G1 above.
