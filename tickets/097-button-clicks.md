# 097 · Small clicks on the buttons

owner: sound (section S: `src/audio/`), ui (section U: `src/ui/`, the wiring in `src/main.ts`)
status: approved. G1: Josh, 1 Dec 2026, on a card: "Approve (Recommended)".
branch: ticket/097-button-clicks, cut from `main` **after PR #194 (095, the music) merges**: both touch `src/audio/engine.ts`, `src/core/audio.ts` and `src/main.ts`. One PR, sections in order S, U.

## Josh's words (1 Dec 2026, in chat)
> "there should be small audible clicks when you push buttons"

Read as the page's buttons and controls (HTML), not the city's switches and breakers, which already have their own sounds.

## What is there today (read 1 Dec 2026 on `origin/main`, after #190)
- **The buttons:** the main menu's Play, Clear progress and Quit, and the Stage dropdown (`src/ui/screens.ts`); the gear and its popover (sound toggle, Graphics options, Stage Select, Quit, the checkboxes: `src/ui/index.ts`); Undo and Reset (`index.ts`, `CONTROL_ACTIONS`); the win splash's Next and Replay (`index.ts`); the tips and guide's Got it, Next and Skip (`src/ui/onboarding.ts`).
- **A click sound already exists:** `play:click` (`src/core/events.ts`), emitted by `src/play` for a refused move, Undo and Reset, played as `playClick()` in `recipes.ts`: one quiet dry tick (6 to 10 ms of high-passed noise at -24 dB), "no tonal blip". So **Undo and Reset already click**, through the stage's bus.
- **No bus on the menu.** `SoundEngine.attach(bus)` listens to one stage's bus; the main menu and the splash have none. So a button click can't be a bus event; it needs its own call on the engine.

## Decided here
- **Reuse the recipe, add a call, not an event.** The button click is `playClick()`'s voices, played as a cue named `ui:click` through the mixer into the master, so mute and Volume apply and the mixer's rate limit (one `ui:click` per 30 ms) stops a burst of clicks stacking. It is a new method `SoundEngine.uiClick()`, not a bus event, because the menu has no bus. The tick is unpitched noise, so the 432 Hz rule does not apply (as for `playClick` today). Level: the same -24 dB as Undo's tick ("small"); Josh can ask for quieter after hearing it.
- **`src/ui` imports no audio.** One small module, `src/ui/buttonclicks.ts`, adds a single delegated listener on the document and calls a callback it is given; `src/main.ts` passes `() => audio.uiClick()`. No ui file imports `src/audio`.
- **What clicks:** an enabled `<button>` on `click` (mouse, touch, Enter or Space), a `<select>` on `change` (an option chosen), and a checkbox on `change`. **What doesn't:** range sliders (Volume, Brightness: a drag would rattle), links (the music credit), the canvas (the city's own sounds), disabled buttons, and anything marked `data-click="own"`. Undo and Reset get `data-click="own"`, since `play:click` already ticks for them; without it they would tick twice.
- **When it can sound.** A click on a button is itself a user gesture: its `pointerdown` (or `keydown` for Enter/Space) comes first and unlocks the audio, and the `click` follows. So the tick sounds **on the very click that unlocks audio**, and on every click after. The engine plays it as soon as a context exists, even while the context's `resume()` is still settling (scheduled at the context's current time, so it sounds as the context starts). Nothing can sound before any gesture, and no button can be pushed without one. After 095 S2, when the context starts at launch, the very first tick is immediate.

## Goal
Every button, dropdown choice and checkbox on the page gives a small dry tick when pushed: the main menu's Play, Clear progress and Quit, choosing a stage, the gear and everything in it, the win splash's buttons, and the tips' buttons, from the very first click. Undo and Reset keep the tick they already have, once. Sliders, links and the city itself make no extra sound. Mute and the Volume slider apply to the ticks.

## Acceptance criteria
One PR. Adds at most 3 test cases (S: 1, U: 2) and rewrites none.

### Section S (sound)
1. [ ] **`uiClick()`.** Plays one cue named `ui:click` with `playClick()`'s voices through the mixer into the master (not the duck). Before any context exists it does nothing and throws nothing; once the context exists it plays, even if the context is still `"suspended"` from a `resume()` in flight. Two calls within the mixer's 30 ms play once. **test** (engine with `fakeContext.ts`: before the gesture no node is made; after it one call makes the tick's nodes into the master; a second call at the same time makes none)
2. [ ] No new recipe and no new number: `ui:click` reuses `playClick()`. The `notSoftened` snapshot does not change. **no test**

### Section U (ui)
3. [ ] **The watcher.** `src/ui/buttonclicks.ts` exports `watchButtonClicks(doc, onClick): () => void` (the return removes the listeners) and a pure `clicksFor(el)` that says whether an element ticks, from its tag, `type`, `disabled` and `data-click` alone (typed against a minimal element shape, so the test needs no DOM). **test** (one case on `clicksFor`: an enabled button ticks; a disabled one, a range input, a link, and a button with `data-click="own"` don't; a select and a checkbox tick on change)
4. [ ] **One tick per push.** The listener is on the document in the capture phase, so a handler that stops propagation can't silence it, and so each push ticks once whatever the button does next (a screen change, a confirm dialog). Undo and Reset carry `data-click="own"` and tick once, from `play:click`. **test** (one case: `watchButtonClicks` with a fake document and fake events: a button click calls `onClick` once; a `change` on a range input doesn't)
5. [ ] **Wired.** `src/main.ts` calls `watchButtonClicks(document, () => audio.uiClick())` once at start, before the splash. **no test**
6. [ ] **Josh plays it** (`npm run dev`): the first click on Play ticks; Clear progress, Quit, the Stage dropdown, the gear, its options and checkboxes, Stage Select, the win splash and the tips' buttons each tick once; Undo and Reset tick once, as before; dragging Volume or Brightness makes no ticks; with Mute on, nothing ticks. **browser**

## Files
- **S (sound):** `src/audio/engine.ts`, `src/audio/cues.ts` if the cue is built there, `src/audio/engine.test.ts`.
- **U (ui):** `src/ui/buttonclicks.ts` and `src/ui/buttonclicks.test.ts` (new), `src/ui/index.ts` (`data-click="own"` on the Undo and Reset buttons only), `src/main.ts` (the one `watchButtonClicks` call).
- Nothing else.

## Interfaces
- **`src/core/audio.ts`, on `SoundEngine`**, written by the architect on this ticket's branch once 095 has merged (095 adds `setMusic` to the same interface, so writing it now would conflict):
  ```ts
  /** A button, dropdown choice or checkbox on the page was pushed (ticket 097): one small dry tick (`playClick`'s voices, cue `ui:click`). Plays as soon as a context exists, even mid-resume; before that, nothing. Safe without audio. */
  uiClick(): void;
  ```
- No new event: the menu has no bus. No new dependency.

## Open questions
None. G1 was answered on a card, 1 Dec 2026: "Approve (Recommended)".
