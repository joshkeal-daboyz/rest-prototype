# 096 · The stage select on the main menu loses its box

owner: ui (includes `index.html`)
status: done. Merged by PR #193 on 1 Dec 2026 (Josh, on a card: "Merge"). G1: Josh, 1 Dec 2026, on a card: "Approve (Recommended)". Q1: "Remove heading (Recommended)" (the "Stages" heading goes). Later, on the merge card: "Align the controls with the title on the title screen."; asked how, on a card: "Left edge exact" (the controls keep their width; their left edge sits under the R's stroke, 0.081em of the title, measured in the browser pane).
branch: ticket/096-no-stage-box

## Josh's words (1 Dec 2026, in chat, after ticket 093 merged as PR #190)

> "Remove the box around the stage select. It's not needed."

## Goal
A player opens the game and, on the main menu, sees the game's name with the Stage dropdown, Play, Clear progress and Quit sitting straight under it as plain controls on the night sky, the way the old "start" and "exit" text menu sat, with no bordered, shaded box around them. At 1024x768 nothing on the menu covers the bottom of the moon.

## What is there today (read 1 Dec 2026 on `origin/main`, 7e23e97)
- `src/ui/screens.ts` builds the menu as `.screen-menu` holding the name (`h1.title-name`) and the panel `section.screen-select` (aria-label "Stages"), which holds the heading `h2.select-head` "Stages", the label "Stage", the dropdown `#stage-select` and the row of Play, Clear progress and Quit (093 U1, U2).
- `index.html` line ~113 styles `.screen-select` with `background: rgba(8, 12, 20, 0.85)`, `border: 1px solid rgba(255, 255, 255, 0.5)`, `border-radius: 8px` and `padding: 18px`. That is the box. `.screen-menu` is `width: min(560px, 88vw)` at `left: 6vw; top: 8vh`, so at 1024x768 the box reaches over the moon's lower edge.
- No test reads the panel, its heading or its styles (`src/ui/*.test.ts`, checked 1 Dec 2026).

## Acceptance criteria
One section, one PR. It adds no test cases (test policy rule 1: a style change has no test that would fail on it) and removes none.

- [ ] The stage panel on the main menu has no border, no background and no padding of its own: the dropdown and the three buttons sit left-aligned on the title's margin (6vw), under the name, with nothing drawn behind them. **browser** (`npm run dev`, 1024x768 and a phone width of 390 px)
- [ ] The label, dropdown and buttons stay readable on the night sky and on the building's lights, the way the name is: text keeps a shadow like `.title-name`'s, and the buttons keep their own button look. **browser**
- [ ] At 1024x768 nothing on the menu (name, label, dropdown, buttons, heading if kept) overlaps the moon. If the controls still reach it with the box gone, the panel narrows to its controls' width (not the 560 px of `.screen-menu`) rather than the moon moving; the moon's place is 093 R1's and is not touched. **browser**
- [ ] The "Stages" heading is kept or removed as Josh answers Q1 below. If it goes, the section keeps `aria-label="Stages"` so a screen reader still names it. **browser**
- [ ] Nothing else on the menu changes: the dropdown lists the same stages (086's gate), Play, Clear progress and Quit do what 093 made them do, Esc and keyboard focus work as before, and the splash, fade and goodbye line are unchanged. **browser**
- [ ] `npm run typecheck` passes. **no test**

## Files
- `src/ui/screens.ts` (only if the heading goes, or a class must change)
- `index.html` (the `.screen-select`, `.select-*` and `.screen-menu` rules only)

Out of scope: `src/render3d/` (the moon and camera), the in-play HUD, the settings gear.

## Interfaces
None. No new types, events or dependencies.

## Open questions

### Q1 (card)
- **Question:** On the main menu, once the box around the stage select is gone, should the "Stages" heading above the Stage dropdown stay?
- **Header:** 096 heading
- **Options:**
  - **Remove the heading (Recommended)**: the name is followed straight by the Stage dropdown and the buttons; the dropdown's own "Stage" label says what it is.
  - **Keep the heading**: "Stages" stays as a smaller line above the dropdown, now with no box around it.
  - **Drop label too**: both "Stages" and the "Stage" label go, leaving only the dropdown and the three buttons under the name.
