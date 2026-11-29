ticket: 088c-s12-colour-tip
assessment: meets
must-fix: 0

## What the ticket asked for, as I understood it
Section C of 088: s12's tips box gains a fourth line, after the existing three, saying each power source lights its wires in its own colour. It must stay within `TIPS_LINE_MAX` with at most two icon tokens and say "power source", never "feed". The design note's *Tips* section gets the line and the reason for it. `npm run check` passes, and no test is added.

## Does the branch do it?
Criterion C1:
- **The line.** `puzzles/city/s12-draw-the-line.city.json` `tips.lines[3]` is "Each power source {feed} lights its own wires in its own colour, so you can see which one reaches each building {building}." It is the fourth of four (`TIPS_MAX_LINES` = 4) and comes after the three that were there. It is about 105 characters with the tokens taken out, against `TIPS_LINE_MAX` 160. It has two icon tokens, and its words are "power source", not "feed". In the JSON diff only `tips` changes.
- **The note.** `puzzles/city/s12-draw-the-line.md` *Tips* adds item 4 to the list and item 4 to "Why each line is there". The reason quotes Josh's card answer ("Tip + keep colours (Recommended)"). It names the colours West cyan-blue and East violet; West is listed first, so this matches A3. It keeps the section's habit of naming no breaker and no meeting place, and it records the brownout ruling (Q8). The "What it keeps back" paragraph is still true.
- **Check.** I ran `npm run check puzzles/city/` in the foreground: `PASS s12-draw-the-line`, and nothing in the output says FAIL or error. The loader's tips validation (`src/core/load.ts`, from 084 TI1) holds the line's rules.
- **Tests.** None added, as the section asks.

Hard rules:
- C touches no file under `src/`, `tools/` or `puzzles/city/locked/`, and no other stage.
- No GDD Decided rule changes. The tip describes the display only and says nothing new about who carries what. Line 3 already states the nearest-feed rule.

## Rule conflicts and risks
- **The pull request carries more than C.** Against `origin/main`, the branch also holds the architect's cut commits c7d600d and b42865a: `src/core/sources.ts`, its export in `src/core/index.ts`, `tickets/088-source-colours.md` and one row of `tickets/rules-coverage.md`. These are exactly the files the ticket lists for "This cut", and they are not C's work. PR #179 would merge them into `main`. If A or B merges first with the same commits, git sees the same changes and there is no conflict. This is in keeping with the ticket ("merged with this cut"), not a scope break by the builder, but whoever merges should know that #179 lands `src/core/` too.
- **Merge order.** The new line describes colours that section A draws. If C merges before A, s12 tells the player about colours they cannot see. I did not check the browser.

## Must fix
none

## Could improve
1. Merge C only after (or together with) section A (`ticket/088a-source-colours-3d`), so the tip never describes colours that are not there yet. This is a merge-order note for the main session, not a change to the branch.
