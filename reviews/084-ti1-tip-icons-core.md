ticket: 084-ti1-tip-icons-core
assessment: meets
must-fix: 0

## What the ticket asked for, as I understood it
TI1: `checkTips` in `src/core/load.ts` reads `{<kind>}` icon tokens in a tips line (known kind, closed on the same line, at most 2 a line, length counted without tokens), and `tipLineParts(line)` is exported to split a line into `{ text }` / `{ icon }` parts. It has one test case. The PR also carries the TI cut (types in `src/core/onboarding.ts`) and ticket edits recording Josh's G1 on TI, his two answers on B, and the "Power source" ruling.

## Does the branch do it?
**Criterion 1, the token checks** (`src/core/load.ts`, `checkTips` and the new `scanTipLine`):
- Each `{` is scanned. A `{` with no `}` on the line, or with another `{` before its `}`, is reported as bad, from the `{` to the next `{` or the end of the line. A `{...}` whose kind is not in `TIP_ICONS` is also bad. Each bad token gives `tips: line N: "{...}" is not an icon`, which matches the criterion's wording.
- More than `TIPS_ICONS_PER_LINE` icons gives `tips: line N: at most 2 icons`.
- The length check now adds up only the text parts, so known tokens are left out. A bad token stays in the words and counts toward the length, which is a reasonable reading, and the doc comment says so.
- A non-string or empty line still gets T1's message, so T1's existing case is unchanged.
- `{}` gives kind `""`, which is not in the list, so it is bad. That is correct.

**`tipLineParts`** is exported from `load.ts`. It returns the same parts the validator uses, and only pushes text when it is non-empty, so no empty text parts come out, and the loader and the box read a token the same way.

**The test** is `load.test.ts`, "tips icons (084 TI1): ...". It is 1 case, exactly as specified:
- the two-token line splits into five parts in order;
- a fixture with lines holding `{lamp}` (not a `SymbolKind`), three tokens, and 158 characters plus `{feed}` gives exactly the first two messages.

The third line is 164 characters raw, so it would fail the old raw-length check. The case therefore really tests "tokens do not count toward the length", and it would fail if any of the three rules broke. The rule is in the name.

`npx vitest run --maxWorkers=2 src/core`: 6 files, 154 tests, all passed (3.4 s).

**Files.** Commit 4a6c72e (TI1's build) touches only `src/core/load.ts` and `src/core/load.test.ts`, which is what the criterion allows. `onboarding.ts` changed only in the cut commit 982e1d9, so TI1's "Must not: the types in onboarding.ts" holds.

**Core types against TI's Interfaces.** The Interfaces section lists four things:
- `TipIcon = SymbolKind`: present.
- `TIP_ICONS`: 18 entries. I checked them one by one against `SymbolKind`'s 18 members, and they are the same set in the same order.
- `TipLinePart = { readonly text } | { readonly icon: TipIcon }`: present.
- `TIPS_ICONS_PER_LINE = 2`: present.

`tipLineParts` is in `load.ts`, as the section says.

**Ticket edits against Josh's words.**
- **TI's G1:** "Approve (Recommended)" is recorded at the top of section TI and in the status line.
- **B:** "Never under the HUD (Recommended)" and "Measure when I'm back (Recommended)" are recorded verbatim at the top of section B. The rest of B's text is consistent with them: criterion 5 is not met until Josh measures.
- **"Power source (Recommended)"** (fixup 659eb80):
  - It is recorded under *Josh's answers*, scoped to player-facing text. Ids, node types, the `{feed}` and `{feed-load}` tokens and the `SymbolKind` names stay, since they are code.
  - C's draft lines, D1's criterion 1, E1's words, E2's criterion 3 and 5, T's table, T2a and T2b, and TI3's `TIP_ICON_WORDS` example are reworded to match.
  - T2a gains criterion 3, which rewords D1's merged guide steps, with "Must not" and the count (0) adjusted to fit. That is a fair widening for a ruling about words already shipped.
  - The open question about the HUD's "Powersource" (one word) is left to Josh, not cut. That is right: the ruling did not cover it.

## Rule conflicts and risks
- None found. `src/core/` is not one of the pure folders, but the change is pure anyway: no DOM, no timers, and no imports beyond `./onboarding`.
- No new dependency, and no GDD Decided rule touched.
- Test count against main: 1 added.

## Must fix
none

## Could improve
1. `src/core/onboarding.ts`: `TIP_ICONS` is typed `readonly TipIcon[]`. A kind added to `SymbolKind` later would not be caught until TI3's "every kind has a word" test. A compile-time completeness check, such as a `Record<TipIcon, true>`-derived list or a `satisfies` with an exhaustiveness helper, would catch it at typecheck. These are the cut's types, so this is the architect's to change, not TI1's.
2. Section B's "Josh did not choose label dodging" is an inference from the card's options, written as a fact. It could read "the card's other option, label dodging, was not chosen" so the record keeps only what he picked.
3. An unclosed `{` (for example `"{feed"`) is handled, but no test case covers it. That is acceptable under the test cap: the criterion's fixture did not ask for it.
