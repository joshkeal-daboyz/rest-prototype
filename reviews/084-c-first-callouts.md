ticket: 084-c-first-callouts
assessment: meets
must-fix: 0

## What the ticket asked for, as I understood it
The first time each symbol is drawn, a small bubble beside it says what it is in one plain line, with a "Got it" button. Callouts come one at a time in a fixed order, are blocked during the Relight, the win splash and the screens, are saved once seen and cleared with progress, and clicking a goal's edge arrow centres its building (084 C, criteria 1 to 4; every line says "power source", not "feed").

## Does the branch do it?
- **C1, `nextCallout` and the words.** `src/ui/onboarding.ts`: `nextCallout(anchors, seen, blocked)` returns null when `blocked`, otherwise the first kind in `CALLOUT_ORDER` that has an on-screen anchor and is not in `seen`, with its first anchor. `CALLOUT_ORDER` matches the ticket's list exactly, and `CALLOUT_TEXT` matches the draft lines word for word. `goal` is built by `calloutLine` from A1's names ("Building 1 is the one to light."). Test: `onboarding.test.ts` "takes the first kind in order that is on screen and not seen, and nothing while blocked". It covers (a), skipping a seen kind and an off-screen anchor, and (b), blocked gives null. Both cases sit in one `it`, so this is one case where the ticket asked for two. Met.
- **C2, when it shows.**
  - Blocked: `main.ts` passes `blocked: view.relightT !== null || s.winShown`. The splash, title and select screens have no session, so nothing is updated there. On the first frame `symbols()` is still `[]`, so nothing is due before the first drawn frame. "While a guide runs" is left out. That is right: no guide exists before D2, and D2's criterion 2 is where it is added and tested.
  - Dismissal: "Got it" is a `<button>`, so it takes focus and Enter works, and `#ui button` already styles it. A player's throw also dismisses: `breaker:thrown` without `timer` and `switch:thrown` without `spring`, which matches the `events.ts` payloads. So does any `repair:completed`. Each of these marks the kind seen and saves.
  - An anchor that leaves the screen: `overlayIcons` drops icons outside the canvas and goal markers carry `onScreen: false`. `update` then drops `shown` without marking it seen, and it comes back when the anchor does. "Stays while its anchor is on screen" is the reading of the criterion's "hides until it is back". It is fine, but see Could improve 1.
  - Placement: `promptPosition` places the bubble with a 44 px square around the anchor plus the HUD rects as `avoid`, offset 26 px. With no tail it sits beside the symbol rather than pointing at it, which the criterion allows.
  - Blockers: the bubble's rect is added to `setBlockers` alongside the HUD's. Its class `callout` is not in `BLOCKER_SELECTORS`, so the HUD rects it avoids never include itself and it cannot jitter. Its own `pointer-events:auto` keeps clicks off the canvas.
  - The text is a DOM `<p>`, and `MapOverlay.focus` comes from `update()`'s return. Inline styling uses the page's own `--panel` and `--edge` variables, a reasonable choice with `index.html` outside C's files.
  - Met in code. The browser half is Josh's.
- **C3, saved.** `ONBOARDING_KEY = "rest-circuits.onboarding.v1"`. `loadSeen` and `saveSeen` read missing storage, a throwing `getItem`, bad JSON, a wrong version or an unknown kind as nothing seen, and never throw. The stage select's `onClear` in `main.ts` writes an empty set and clears the session's `seen` set in place, and `mountCallout` is handed that same set, so the next map opened starts fresh. This lives in `main.ts`, not `progress.ts`. Both files are in C's list and `clearProgress` has only that one caller, so the effect is the same. Test: "saves, loads, and reads bad data as none". Met.
- **C4, first play and the arrow click.** `onArrowClick` in `main.ts` calls `goalArrowAt`, then `renderer.centreOn`. It does nothing during the Relight or on the win splash, and is removed in `detach`. B already makes `hitTest` and `placeAt` return null over an arrow, so the same click cannot also throw anything. `symbolsOf()` is a runtime duck check, not a type check: `createMapRenderer3d` is typed `MapRenderer3d` and some routes (title, non-city) have no `symbols`, so a guard that falls back to "no callouts" is the right call. The playing is **browser**, Josh's.
- **Count and files.** 3 cases added, the ticket's 3. Of the third ("says power source, never feed"), the "never feed" half holds Josh's ruling directly. The goal-naming half is the only place C1's goal line is checked. No report-only test. The 3 pass locally (845 ms). The touched files are `src/main.ts`, `src/ui/onboarding.ts` and `src/ui/onboarding.test.ts`, all in C's list. Nothing changes in `src/render3d/`, `src/core/`, `src/play/` or `src/grid/`, and there is no new dependency.
- **The words, against the game.**
  - Repairs: `FAULT_RULES` (`src/core/schema.ts`) has a cable break take 1 wire, a dead junction 2 wires, a blown fuse a fuse and a dead lamp a bulb. A repair is one click (`play.ts` calls `repairAt` on the click), so "Click it to mend it" is accurate.
  - Timers: a click on a timed breaker is refused (`TEXT.timerRefused` in `play.ts`), which fits "not you".
  - Batteries: `grid.release` on a click fits "click to let it out".
  - Springs and relays: a spring switch returns on losing power (`grid.ts:368`) and a relay only moves while live, which fits both lines.
  - All four player-facing feed lines say "power source", and none says "feed".

## Rule conflicts and risks
- The Relight can't be interrupted: held. Nothing shows, and the arrow click does nothing, while `relightT` is set or on the win splash.
- Faults hide faults: held. C reads only B's `symbols()`, which reports only what was drawn.
- Off-screen means off the canvas only. A non-goal icon under the HUD panels is still reported as on screen (`overlayIcons` culls only at the canvas edge). A callout could therefore point at a symbol the HUD covers. That may occur, but I did not check it on any map.
- The feed-load line says "Go over and everything goes dark". On a puzzle with two power sources (s12), a brownout may darken only that source's buildings. I did not check this in the renderer. The line is the ticket's draft, for Josh to tune.

## Must fix
none

## Could improve
1. `src/ui/onboarding.ts` `update`: when the shown anchor's own id is still on screen, keep that id. At the moment the bubble re-picks the first on-screen anchor of the kind, so while panning it can hop from one breaker to another one drawn earlier.
2. `src/ui/onboarding.ts` `mountCallout`: add `aria-live="polite"` (or `role="status"`) so a screen reader announces the bubble when it appears. `role="note"` is read only when the reader reaches it.
3. Treat an anchor inside the HUD's `avoid` rects as not on screen, so a callout never points at a covered symbol (see the risk above).
