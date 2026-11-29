ticket: 084-d2-guided-start
assessment: meets
must-fix: 0

## What the ticket asked for, as I understood it
On s01 to s03, until the stage is won once, the file's guide shows one step at a time in C's bubble, pointing at its control and waiting for its `until` (Josh: explain and wait for Next until the last step, which waits for the job), with Skip, restarted by the puzzle's Reset and not by Undo. While it runs C's callouts are blocked, and when it ends every kind its steps point at counts as seen. Nothing shows during the Relight or on the win splash. A step pointing off screen centres its point.

## Does the branch do it?
**Criterion 1, `guideStep`.** Met. `src/ui/onboarding.ts` `untilMet` / `guideStep`: `next` by the Next event; `throw` by a matching id with `!automatic`; `repair` by `repair:completed`'s `at`; `lit` and `complete` read from the state, so a step already true when reached is passed at once (the loop's second branch). A browned-out lamp does not count: `lit` needs `!state.brownout`, which matters because `GridState.lit` holds lamps "even in brownout" (`src/grid/types.ts:8`). The last step ends on `state.complete`. Test: `guideStep` "meets each kind of step by the player's act..." covers the five kinds, the automatic throw refused, the brownout lamp refused and an already-true step passing. One case, as asked. (The test uses one `automatic: true` throw for both the timer flip and the spring return; the translation is in `main.ts`, below, so that is enough.)

**Event wiring in `main.ts`, against `src/core/events.ts`.** Correct. `breaker:thrown { nodeId, timer?: true }` gives `automatic: e.timer === true`; `switch:thrown { nodeId, spring?: true }` gives `automatic: e.spring === true`; `repair:completed { at }` gives `{ kind: "repair", at }`; `play:click { kind: "reset" }` (emitted by `play.reset`, `src/play/play.ts:120`) restarts the guide when `guideEligible()`. Undo emits `play:click { kind: "undo" }` and the grid's undo and reset emit only `grid:changed`, so neither feeds a throw to the guide, and Undo does not move the guide back. `progress.has(id)` uses the same key `recordWin` writes (`key: id`). The run starts at session open only when the stage has a guide and no win.

**Criterion 2, when it runs.**
- Unwon only, Skip, restart on Reset, Undo leaves it: met (above; `skip()` calls `end()`).
- Never during the Relight or on the win splash: met for showing (`guideShown = relighting ? null : guideView`).
- Callouts blocked while it runs: met, twice over: `blocked: relighting || guideView !== null`, and `mountCallout` takes the guide branch whenever `frame.guide` is set.
- `mayRun`: a hook for T3, defaulting to `() => true` in `createGuideRun`; `main.ts` passes `() => true` explicitly. While held, `update` returns null and the callouts are not blocked by the guide; that is right for T3, whose box blocks them itself.
- `at: null`: the bubble is placed beside the ui layer's centre (`bounds.width / 2, bounds.height / 2`) and focus is null. Met.
- A skipped guide marks its pointed kinds seen: yes, `skip()` → `end()` → `markSeen`. But the kinds come only from `lastAnchors`, the last frame's symbols; see Must fix 3.
- The guide ends when the stage is won: not when the win comes on a step that waits for Next. See Must fix 1.
- A step whose `at` is off screen is centred: only for goal markers. See Must fix 2.
- Test: "the guide run" checks that it is inactive until `restart`, shows one step at a time, and marks `["breaker", "switch"]` seen once at the end. It does not check that C's `nextCallout` is blocked while it runs (Could improve 1).

**Criterion 3, a first play.** Browser, Josh's; not judged.

**Count.** 2 cases added (`it(` in the diff's added lines), as the ticket says. `npx vitest run --maxWorkers=2 src/ui/onboarding.test.ts`: 5 passed, 609 ms.

**Files.** `src/ui/onboarding.ts`, its test, `src/main.ts`: in the ticket's list (`src/ui/index.ts` is listed but not needed, since the bubble lives in `onboarding.ts`). Nothing in `src/render3d/`, `src/core/`, `src/play/`, `src/grid/`, `src/night/` or `puzzles/`. No new dependency.

## Rule conflicts and risks
- *The Relight can't be interrupted*: held. The guide's bubble never shows during the Relight or on the splash, and its Next/Skip buttons are hidden with it.
- No hard rule broken; `src/grid/` and `src/night/` untouched.
- The guide still runs `update` during the Relight (events applied, steps advanced). That is harmless, and it is what lets a last `complete` step end the guide on the winning frame.

## Must fix
1. **A guide that is not on its last step when the stage is won never ends, and it comes back on the won stage after Replay.** `createGuideRun` (`src/ui/onboarding.ts`) ends only when the index passes the last step, and a `next` step is never passed by the state. On s01, every step before the last waits for Next (the file, checked: five `next` steps, then `complete` at `shrine`), and clicking `br_shrine` during step 1 wins the stage. The guide stays active at step 1: hidden during the Relight and on the splash, `markSeen` never called, the callouts still blocked (`guideView !== null`). Replay on the splash calls `deps.play.reset()` (`src/ui/index.ts:559`) → `play:click reset` → `guideEligible()` is now false, so no restart, but the run is still active, and once `relightT` is null the old step shows again on a stage that has a win, holding the callouts until the player Nexts through it and wins again. That breaks Josh's "runs until the stage is won once". Expected: when the job completes (`state.complete`, or the Relight's start in `main.ts`), the guide ends as by Skip, whatever its step, marking its kinds seen; and a Reset on a won stage leaves no guide running. This can go in the existing "guide run" case (one more `update` with `complete: true` on a `next` step gives null and marks the kinds), not a new case.
2. **A step pointing at an off-screen control is not centred unless it is a goal marker.** `main.ts` calls `centreOn(at)` only when `anchors.find((x) => x.id === at)` is found with `onScreen` false. Only goal markers are reported off screen (`overlaySymbols`, `src/render3d/overlay.ts:483`); icons are culled to the viewport (`overlayIcons`, `overlay.ts:188`), so an off-screen feed, breaker or switch has no anchor at all and nothing is centred. The bubble then sits at the map's centre pointing at nothing, with focus on an id that is not drawn. Criterion 2: "A step whose `at` is off screen calls `centreOn(at)` when it starts." `centreOn` takes any node id (`cityview.ts:1734`). Expected: centre when no anchor with that id is on screen (`!anchors.some((x) => x.id === at && x.onScreen)`). Whether a player pans a s01 to s03 control off screen before its step: may occur, not checked.
3. **The kinds marked seen at the end are only those on the last frame's screen.** `end()` reads `kindsAt(lastAnchors, step.at)` for each step, and `lastAnchors` is the last frame's symbols, which hold only what is drawn on screen (as above). A step's point that has been panned off by the end, or a label that has gone by then, is not marked, so C then calls out a kind the guide already showed. Criterion 2: "every kind a step points at counts as seen when the guide ends", Skip included. Expected: gather the kinds at each step's `at` from every frame's anchors while the guide runs (or at least while that step shows), and mark the union when it ends. The existing case can carry this by passing a different anchor list on the last `update`.

## Could improve
1. The criterion 2 case does not show C's callouts blocked while the guide runs. The block is `main.ts`'s `blocked: ... || guideView !== null` and `mountCallout`'s guide branch, so asserting `nextCallout(anchors, seen, true)` would only repeat C's case (b). If a check is wanted, it is `run.update(...) !== null` while a step shows, which the case already asserts. Left as is, it is acceptable; say so in the PR.
2. s02's step 3 waits for `throw: sw_corner`. A player who throws `sw_corner` during steps 1 or 2 has that event dropped (`guideStep` uses an event only on the step it meets), so at step 3 they must throw it again, sending the power back, and the step after it ("Building 2 went dark...") is then wrong on screen. That is the puzzle's choice of `until` rather than D2's, and it fits Josh's "Explain only" ruling for T2a or a D1 follow-up to make every step but the last `next`. Worth a line in the ticket.
3. `main.ts` passes `mayRun: () => true` explicitly, the same as the default. It is harmless, but T3 then edits a line that already says what the default says; dropping it leaves one place where the hook's default lives.

## Round 2 (commit b5c778b)
must-fix: 0

Round 1 was `assessment: partly`, `must-fix: 3`; the header above is now round 2's. Diffed against the merge base `5909a36`, since the branch has not merged the latest main.

**Must fix 1, a win before the last step.** Fixed. `createGuideRun.update` (`src/ui/onboarding.ts`) now ends the run, as Skip does, as soon as `state.complete` is true, on whatever step it is on, and returns null; `end()` calls `markSeen`. `main.ts` feeds `complete: state.complete` every frame, including during the Relight (`s.guide.update(...)` runs before `relighting` hides the view), so the winning frame ends it. After the win the run is inactive, so `guideView` is null and the callouts are no longer held; Replay's `play:click reset` finds `guideEligible()` false and does not restart it. Test: the second half of "the guide run" case wins on step 1 (a `next` step), expects null, the kinds marked, and null again on a later frame. On the round 1 code this would have returned step 1's frame, so it fails on the broken rule.

**Must fix 2, off-screen non-goal steps.** Fixed as asked: `main.ts` now calls `s.renderer.centreOn(at)` when `!anchors.some((x) => x.id === at && x.onScreen)`, on the step's start only (`at !== s.guideAt`). `centreOn` (`src/render3d/cityview.ts:1734`) looks the id up in lamp places and node pieces and returns the current pan for an unknown id, so an id with no piece is harmless. Not unit-tested (it is wiring in `main.ts`); acceptable.

**Must fix 3, kinds from the last frame only.** Fixed. The run gathers, on every live frame, the kind of every anchor whose id is any step's `at` (`pointAt`, `pointed`), resets it on `restart` and after `end`, and marks the union. `kindsAt` and `lastAnchors` are gone; nothing else used `kindsAt` (grep of `src/`). Test: breaker on frame 1, switch on frame 2, empty anchors on the winning frame, marked `["breaker", "switch"]`; the round 1 code would have marked `[]`. A step whose point is never on screen while the guide runs is still not marked; that is what round 1 asked for and is the limit of reading kinds from drawn symbols, not a new blocker.

**Could improve 3** (the explicit `mayRun`) was taken: `main.ts` leaves the default to `createGuideRun` with a comment for T3.

**Count.** Still 2 cases added against the merge base (`it(` in the diff's added lines; none removed); the new checks went into the existing case. `npx vitest run --maxWorkers=2 src/ui/onboarding.test.ts`: 5 passed, 601 ms.

**Files.** The fix touches only `src/main.ts`, `src/ui/onboarding.ts` and its test. No new rule conflicts; `src/grid/` and `src/night/` untouched.

Round 1's Could improve 1 and 2 stand as optional.
