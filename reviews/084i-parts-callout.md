ticket: 084i-parts-callout
assessment: meets
must-fix: 0

## What the ticket asked for, as I understood it
Section I of ticket 084: the first time a player carries a part (s04 in the series, which has one wire), C's first-time callout system shows one more bubble, `parts`, beside the bottom-left parts panel. The panel's border brightens while it shows and nothing on the map is ringed. It is seen once and saved with the other callouts. All of it stays in the ui's own files, with no core, renderer, play or puzzle change.

## Does the branch do it?
I diffed against `origin/main` (`3cfd1cd`). The local `main` is behind it. Three commits: the architect's cut and G1 record in `tickets/084-first-play.md`, and the build commit `c4a6e11`, which touches only `src/ui/onboarding.ts`, `src/ui/onboarding.test.ts`, `src/ui/index.ts` and `src/main.ts`. Those are the four files section I lists.

1. **The kind and its anchor: met.** `partsAnchor(panel, parts)` in `src/ui/onboarding.ts` returns null with no parts, with a null panel, or with a panel of no width or height. Otherwise it returns `{ kind: "parts", id: PARTS_ANCHOR_ID, x: panel.right, y: mid-height, onScreen: true }`. `"parts"` sits in `CALLOUT_ORDER` after `building` and before `fusebox`, ahead of every fault kind. The test "the parts callout (084 I) › anchors at the panel's right edge, halfway up, only with a part and a panel of size; it is due before a break and after it is seen" checks all four anchor cases. It also checks that `nextCallout([break, parts], {})` picks `parts`, and that with `parts` seen it picks `break`. The test fails if the order or the guard is broken, so it is real coverage.
2. **Seen, saved: met.** The test "keeps the parts kind across a save and a load…" round-trips `["parts", "break"]` through `saveSeen` and `loadSeen`. `loadSeen`'s `KNOWN` set is built from `CALLOUT_ORDER`, so leaving `parts` out of the order would fail this case. Clearing progress is C3's code and is unchanged.
3. **The line: met.** `CALLOUT_TEXT.parts` is the ticket's string word for word: "Your parts: bulbs, fuses and wires, and how many of each. Mending something uses them up." The order matches the panel's rows (`["bulb", "fuse", "wire"]`, `src/ui/index.ts:598`), and there is no "feed".
4. **When it shows and goes: met in code; the browser part is partly checked.**
   - **When it is due.** `UI.partsAnchor()` gives an anchor only while `grid.state().parts` is not empty. `startingParts` is `[]` for s01 to s03 and `["wire"]` for s04, which I checked in the city files.
   - **When it is held.** It goes through the same `callout.update` call as every C kind, with `blocked: relighting || tipsOpen || guideView !== null`. So the tips box, a guide, the Relight and the win splash all hold it.
   - **How it goes.** "Got it" goes through the same path. The throw and repair hooks (`main.ts:276-284`) call `callout.dismiss()` whatever the kind.
   - **The ring.** `partsShown = focus === PARTS_ANCHOR_ID` sets `overlay.focus` to null and calls `ui.focusParts(partsShown)`. That toggles `.inventory.focus-parts`, an outline in `var(--focus)` defined in `index.html`. So the panel is ringed exactly while the bubble shows, and no map node is ringed.
   - **In the browser.** Your check on s04 at 1024 x 768 confirms the order (after the tips box and the earlier kinds), where the bubble sits, the ring, and that "Got it" removes the ring and saves `parts`. Enter on "Got it" and dismissal by a throw were not tried in the browser. Both use C's existing path.
5. **A first play: partly checked by the main session; the rest is Josh's.** The 1024 px run covers the core of it. Not yet seen in a browser: a replay of s04 with no callout, the callout showing again after clearing progress, and the about-800 px window. These are left for Josh's play.

**Count:** 2 test cases added, 0 rewritten. That matches the ticket and is well under 15. `npx vitest run --maxWorkers=2 src/ui/onboarding.test.ts` passed: 10 tests in 1.04 s.

## Rule conflicts and risks
- No change to `src/grid/` or `src/night/`. No file outside the ticket's list. No new dependency. No GDD Decided rule touched.
- `SymbolKind` and `TIP_ICONS` in core are unchanged, as the ticket asks. The guide's `markSeen(kinds: readonly SymbolKind[])` still writes into the widened `Set<CalloutKind>`, which type-checks because `SymbolKind` is a subset of `CalloutKind`.
- The bubble's anchor is `x = panel.right`, so the anchor's 44 px avoid circle overlaps the panel's edge. The panel is already in `measureBlockers`, so the bubble is placed clear of both, as seen at 1024 px. At narrow widths `place` may run out of room. That is the about-800 px check in criterion 5; it may occur, not checked.

## Must fix
none

## Could improve
1. `src/main.ts`: `s.ui.partsAnchor()` measures the panel with two `getBoundingClientRect` calls on every frame while the player carries a part, even after `parts` is seen. It could return early once `parts` is in the seen set, or `partsAnchor` could skip the measurement. The cost is small, since `measureBlockers` reads layout each frame anyway. But section F is about a weak machine.
2. Josh's play should include the three unchecked parts of criterion 5: the s04 replay, clear progress then s04 again, and an about-800 px window.
