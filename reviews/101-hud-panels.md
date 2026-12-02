ticket: 101-hud-panels
assessment: meets
must-fix: 0

## What the ticket asked for, as I understood it
Take the boxes off the HUD's non-controls (Power Sources rows, battery, inventory), give every power source row a bolt in its wire colour in place of the dot and drop "LvX Power source —" from the HUD only, and make the Goal rows and the gear box and hover like Undo and Reset, with no blue highlight box. CSS plus a small `src/ui/logic.ts` text change; 0 tests added, at most 12 rewritten.

Reviewed `git diff ticket/100-stage-title...923bdc7` in D:\rest-t101, since the branch is stacked on 100. CI was not available (Actions outage), so I ran both checks myself in the foreground: `npx vitest run --maxWorkers=2 src/ui/` passed (19 files, 222 tests, 5.7 s), and `npx tsc --noEmit` exited 0. Nothing was left running.

## Does the branch do it?
1. **A bolt, always, in the source's colour.** Met.
   - `BOLT_ICON_SVG` (a `currentColor` path) and `BOLT_ICON_VIEWBOX` sit in `src/ui/logic.ts`.
   - `boltIcon()` in `src/ui/index.ts` draws it at 15 px with `aria-hidden` and `focusable="false"`. It sets the colour inline on the svg, so a browned-out row's red text does not recolour the bolt.
   - `CapacityRow.swatch` is now required. `capacityRows` gives the one-feed row `SOURCE_COLOURS[0].css` and gives each multi-feed row its slot colour, as before. The bolt is drawn on every row with no condition, so it also shows in a brownout and on the win.
   - The `.swatch` span and its CSS are gone.
   - Tests: `feeds.test.ts` (one-feed and brownout cases now expect `swatch: SOURCE_COLOURS[0].css`) and the 088 B case in `logic.test.ts`, which now expects slot 0 on a one-feed map.
2. **No "LvX Power source —".** Met.
   - `capacityReadout` is now just `usingText` plus ` · Brownout`, and multi-feed rows are `${feed.name} · ${usingText}`.
   - `powersourceLabel` and `namedPowersourceLabel` are no longer imported by `logic.ts`. `src/core/words.ts` is untouched, so the map's hover prompt keeps its text, as Q3 answered.
   - `capacityRowsKey` (`src/ui/frame.ts`) now includes `swatch`, and the `frame.test.ts` helper got only its `swatch` field.
   - Tests: the six `capacityReadout` cases in `logic.test.ts` cover the one-feed text, the no-limit text and Brownout in words. The `feeds.test.ts` cases cover `North · using 3 of 4` and `South · using 3 of 2 · Brownout`.
   - The rewrite count is within the ticket's allowance:
     - `feeds.test.ts`: 5 cases changed. Two were removed by merging them into neighbours ("keeps the no-limit form" went into the first one-feed case, "skips a feed with no readout" into "gives one row per feed").
     - `logic.test.ts`: 7 cases changed.
     - That is 12 rewritten and 0 added.
3. **No box on Power Sources.** Met.
   - In `index.html`, `.readout` keeps only a text shadow, the same one as the stage title.
   - `.label` (the "Power Sources" and "Goal" headings) gets the same shadow.
   - `.capacity.brownout` keeps `color: var(--alarm)` and loses `border-color`.
   - The rows are not given `pointer-events`, so they stay pass-through under `#ui`.
4. **Goal rows press like Undo and Reset.** Met.
   - In `TARGETS_CSS`, each `.target` has the `#ui button` look: panel background, 1 px `var(--edge)` border, 6 px radius, `6px 10px` padding, and `pointer-events: auto`. The whole padded box is the `li`, so it is the hit area.
   - `:hover` and `.highlight` share the `var(--ink-dim)` border. The blue `.highlight` outline is removed, and `:focus-visible` keeps its 3 px blue outline.
   - The outer `.targets` box is gone (`padding: 0` was added in 923bdc7 so the rows line up). The 4 px gap and the `.many` two-column grid stay.
   - The rows are still `li` with their handlers unchanged.
5. **The gear presses like Undo and Reset.** Met.
   - `.sound-dock` loses its background and border.
   - `.speaker` gets panel background, a 1 px `var(--edge)` border and 6 px radius, still fills the 40 × 40 dock, and its `:hover` turns the border `var(--ink-dim)`.
   - The popover rules are unchanged.
6. **No box on the inventory.** Met.
   - `.inventory` loses its background, border and radius and gets the text shadow. The icons get a `drop-shadow` filter.
   - The padding is kept, so `bottomInset()` measures about the same: it differs only by the 0.5 px border that was removed.
   - `.focus-parts` keeps its blue outline and only loses the `border-color`, which now has nothing to colour.
7. **Nothing else moves.** Met as far as code shows.
   - No change to the 600 px media rule, the title, the banner, the splash, `hudTopInset`, `bottomInset` or `BLOCKER_SELECTORS`.
   - The top-left column is shorter, because the readouts lost their 8 px padding. `hudTopInset` measures the column, so the map fit follows it.
8. **Josh sees it.** Browser check; not run by me, as the brief says.

## Rule conflicts and risks
- No problems found under any of these checks:
  - Every file changed is in the ticket's list.
  - `src/core/`, `src/play/`, `src/grid/` and `src/night/` are not touched.
  - No new dependency is added, and no GDD Decided rule is changed.
  - Brownout is still said in words as well as colour.
- Not tested:
  - Readability over a lit building now depends only on the text shadow. Josh's 375 px check in criterion 8 is where that is judged.
  - The Goal rows' panel background is translucent or opaque depending on `--panel`. Whether they look like the buttons is a browser check.

## Must fix
none

## Could improve
1. `src/ui/logic.test.ts`: two `capacityReadout` case names no longer match what they test. "shows the powersource level and the live total against it" now checks `using 3 of 4`, which has no level name. "reads unlimited capacity as Powersource with no level and no limit" now checks text that has no "Powersource" in it. Renaming them, e.g. "reads the load against the capacity" and "reads unlimited capacity as no limit", would keep the rule in each name. This is a name change only, not a new rewrite, since the cases are already in the diff.
2. `src/ui/index.ts` line 756: the comment "One readout box per feed ... one box, as in 014" is out of date now that the readouts have no box. Changing it to "row" would fix it.
