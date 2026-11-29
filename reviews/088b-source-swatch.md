ticket: 088b-source-swatch
assessment: meets
must-fix: 0

## What the ticket asked for, as I understood it
Section B of 088: on a map with two or more power sources, each HUD capacity row carries its feed's source colour (`SOURCE_COLOURS[slot % 4].css`, slot = the feed's place in file order) as a small dot before the unchanged text; a one-feed map's row has no swatch and draws as today. One test case in `src/ui/logic.test.ts`.

## Does the branch do it?
The branch's own change is commit f6c84bb (4 files under `src/ui/`); the two-dot diff against origin/main also shows 088 A and C as removals only because the branch was cut before they merged. `git merge-tree` against origin/main is clean.

- **Swatch per row, by file-order slot.** `src/ui/logic.ts` `capacityRows` now iterates `feeds.forEach((feed, slot) => ...)` and sets `swatch: SOURCE_COLOURS[slot % SOURCE_COLOURS.length]!.css`. `feeds` is `deps.feeds`, which `src/main.ts:197` builds with `puzzleFeeds(puzzle)`, the same file order section A's `src/render3d/sourcecolour.ts` uses for its slots, so the HUD dot and the wire colour agree. The slot is the feed's index in `feeds`, not its index among drawn rows, so a feed missing a readout does not shift the others' colours. The `% 4` wrap matches Q9.
- **Drawn as a dot before the text; words unchanged.** `src/ui/index.ts` makes a `span.swatch` with `background = row.swatch`, `aria-hidden`, appended before `row.text`; CSS rule `.readout .swatch` (8 px round, inline-block). The row text is untouched, so the source is still named in words.
- **One-feed map unchanged.** The `feeds.length < 2` early return is untouched and sets no swatch; `index.ts` draws the dot only `if (row.swatch)`.
- **`capacityRowsKey`.** `src/ui/frame.ts` is unchanged. That is right: a feed's slot is fixed for a stage, so the swatch is a function of the row's position, and the ticket allows frame.ts only if the key must change.
- **Test.** `src/ui/logic.test.ts` "capacityRows swatches (088 B)": two feeds give slot 0's and slot 1's `css` in order, and one feed gives `undefined`. It fails if the swatch is dropped, if the order is swapped, or if a one-feed map gets a dot. `src/ui/feeds.test.ts` has one existing `toEqual` updated to expect the new field. That is a needed adjustment, adds no `it(`, and removes no test. Ran both files: 60 passed, 1.3 s.

## Rule conflicts and risks
- none found. Only files listed for B are touched (`src/ui/logic.ts`, `logic.test.ts`, `index.ts`, plus the `feeds.test.ts` assertion that must follow `CapacityRow`'s new field). No `src/core/`, `src/render3d/`, `src/grid/`, `src/night/`, `src/play/` or `src/main.ts` change. No new dependency. No GDD rule touched: the swatch only shows the feed order the HUD already lists.
- Test count: 1 new case, within B's 1.

## Must fix
none

## Could improve
1. `src/ui/index.ts`: the `.readout .swatch` rule sits in the middle of `INVENTORY_CSS` between two `.inventory` rules. Moving it next to the other `.readout` / capacity styles would make it easier to find. Cosmetic only.
2. `src/ui/feeds.test.ts`: the rewritten expectation hard-codes the swatch in the brownout case. That is fine, but it ties a brownout test to colours. `expect.objectContaining` on text and alarm would keep that test about the brownout alone. Optional.
