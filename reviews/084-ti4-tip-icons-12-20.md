ticket: 084-ti4-tip-icons-12-20
assessment: meets
must-fix: 0

## What the ticket asked for, as I understood it
Add icon tokens (`{<kind>}` from `TIP_ICONS`) to the six tips boxes T2b wrote (s12, s15, s17, s18, s19, s20), beside the words each names, at most two a line, with no other word changes; any reworded line shown before and after in its note and read by Josh.

## Does the branch do it?
The diff against `origin/main` (354031c) is 10 changed lines across the six `puzzles/city/s1x-*.city.json` files, all inside `tips.lines`. Each change only inserts ` {kind}`; no word is added, removed or moved.

- **Criterion 1, the tokens.** Every example in the ticket is there: s12 `{feed}` after "two power sources" and `{feed-load}` after the "x of y" reading (plus `{building}` in line 3); s15 `{fusebox}` after "A fuse box", `{fuse-load}` after the reading, `{blown-fuse}` after "fuse blows"; s17 `{relay}`; s18 `{spring}` (line 1) and `{relay}`, `{spring}` (line 3); s19 `{battery}` and `{feed}` after "a power source"; s20 `{timer}` and, in line 3, `{relay}`, `{spring}`. Each token follows the word it names. I ran each file through `validateCityPuzzle` and `tipLineParts` from `src/core/load.ts` (a scratch tsx script, not added to the repo). All six are valid. Each line has 0 to 2 icons, all known kinds, and the longest line without its tokens is 144 characters (s20 line 3), under `TIPS_LINE_MAX` 160. The fit sweep in `tools/fit.test.ts:251` (existing, reached by CI, green) covers the same check. Player-facing words stay "power source"; `{feed}` and `{feed-load}` are tokens, which the ticket's "Power source" ruling exempts.
- **Criterion 2, Josh reads reworded lines.** No line was reworded, so there is nothing to show and no note needs a before/after. Nothing to do.

Tests: the branch adds or changes no test files, so I ran none. Count against main: 0, as the ticket says.

## Rule conflicts and risks
- None found. Only the six files the ticket lists were touched. No code, no `puzzles/SCHEMA.md`, no `puzzles/locked/`, no other puzzle, no dependency.
- The local `main` ref in the main checkout is stale (its `main...HEAD` diff shows hundreds of files). Against `origin/main` the branch is the six files above.

## Must fix
none

## Could improve
1. s20 line 3 and s18 line 3 spend both their icons on `{relay}` and `{spring}`, which are earlier lessons, not the box's new mechanic. That is allowed and probably helpful, but it is worth Josh's eye in TI3's browser check, in case a line with two icons wraps awkwardly at the box's width.
2. s15 line 3 ("A red number can be about either box") could carry `{fuse-load}` next to "red number". It is optional and not asked for.
