ticket: 097-button-clicks
assessment: meets
must-fix: 0

## What the ticket asked for, as I understood it
A small dry tick on every page button, dropdown choice and checkbox: a new `SoundEngine.uiClick()` that plays `playClick()`'s voices as cue `ui:click` through the mixer into the master, and a pure, audio-free watcher in `src/ui/buttonclicks.ts` (capture-phase listeners on the document) wired once in `src/main.ts`. Undo and Reset are marked `data-click="own"` so they keep their single `play:click` tick.

## Does the branch do it?
Diff read against `origin/main` (55c619a, after #194); 9 files, all in the ticket's list.

1. **`uiClick()`** (`src/audio/engine.ts`): guarded; returns when there is no `player` or `ctx`; otherwise `mixer.take([uiClickCue()], ctx.currentTime)` and `playAll`. It does not go through `run()`, so it is not gated on `"running"`, which is what "even mid-resume" asks for. Cues go to the master (shell.ts: "cues -> master; hum/whine -> duck"). The mixer's per-name 30 ms limit applies because the cue has its own name and no group. Test: `engine.test.ts` "uiClick (ticket 097)". Before the gesture only the fake's destination node exists (count 1). After an unlock with `resumeResult = "stay"` the state is `"suspended"` and one call makes a buffer source wired to the master. A second call at the same time makes no nodes. This matches the criterion's three parts.
2. **No new recipe or number**: `uiClickCue()` in `cues.ts` reuses `R.playClick()`. `notSoftened` and its snapshot are not in the diff. Met.
3. **`clicksFor`** (`src/ui/buttonclicks.ts`): pure, typed on `ClickShape` (tagName and getAttribute only). The `buttonclicks.test.ts` case covers an enabled button (click), a disabled one, a range input, a link, a `data-click="own"` button (all null), and a select and a checkbox (change). Using the `disabled` attribute is sound, because the property reflects to it. Met.
4. **One tick per push**: `watchButtonClicks` adds `click` and `change` listeners with `capture: true`. It resolves the control with `closest("button, select, input")`, so a click on a button's icon or span still ticks, and it ticks only when the event type matches `clicksFor`. A checkbox's own `click` therefore doesn't tick, and only its `change` does: once. `src/ui/index.ts` sets `data-click="own"` on the `CONTROL_ACTIONS` buttons only, and `src/play/play.ts` still emits `play:click` for undo and reset (lines 111, 120). Test: the second case checks that every listener is capture, that a button click ticks once, that a range change doesn't, and that `stop()` removes both listeners. Met.
5. **Wired**: `src/main.ts` calls `watchButtonClicks(document, () => audio.uiClick())` once, at module start, after `createAudio`/`setMusic` and before the splash. Met.
6. **Browser**: Josh's to play. Every control named in the ticket is a real `<button>` (speaker, sound toggle, graphics options, Stage Select, Quit, splash Next and Replay, onboarding Got it, Next and Skip, the menu's Play, Clear and Quit), and the stage picker is a native `<select>` (`screens.ts:72`), so none should be missed.

Tests: 3 new cases (S: 1, U: 2), none rewritten, within the ticket's 3 and the policy's 15. I ran `npx vitest run --maxWorkers=2 src/audio/engine.test.ts src/ui/buttonclicks.test.ts`: 2 files, 28 tests passed, 1.35 s. Each new case is named for its rule and would fail if that rule broke (gating, routing, rate limit, filter, capture).

## Rule conflicts and risks
- None found. `src/grid/` and `src/night/` are untouched. No ui file imports `src/audio` (the callback is passed in from `main.ts`). No new dependency, no GDD rule touched, and no puzzles touched.
- Small risk, not a finding: `uiClick` calls `mixer.take` while the context may be suspended. `take` also releases a pending spark burst once it is due. That burst would be released a frame early, before the context runs, rather than on the next game cue. It is only possible mid-stage with a burst pending, and the burst would play at its due time anyway.

## Must fix
none

## Could improve
1. `src/ui/buttonclicks.ts`: the doc comment on `ClickDocument` could say that a `<label>` wrapping a checkbox ticks through the input's `change`, not its own click. That is the behaviour now and it is correct; the comment would just keep someone from "fixing" it into a double tick.
