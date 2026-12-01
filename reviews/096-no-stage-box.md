ticket: 096-no-stage-box
assessment: meets
must-fix: 0

## What the ticket asked for, as I understood it
Take the bordered, shaded box off the main menu's stage select so the Stage label, dropdown and Play / Clear progress / Quit sit as plain controls under the game's name, readable on the sky, clear of the moon at 1024x768. Josh's Q1 answer removes the "Stages" heading while the section keeps `aria-label="Stages"`. Since the first review, Josh asked for the controls to line up with the title ("Align the controls with the title on the title screen.", card answer "Left edge exact"), so the panel's left edge now sits under the R's stroke rather than on the R's glyph box.

## Does the branch do it?
- **No border, background or padding; left on the title's margin.** `index.html` `.screen-select` still has no `background`, `border`, `border-radius` or `padding`. Commits da0ea3b and 59dabf7 add `margin-left: calc(var(--title-size) * 0.081)`, about 5.4 px at the 66.56 px title of a 1024-wide window, and 3.2 px at the 40 px minimum on a phone. That moves the panel off the bare 6vw margin onto the R's visible stroke, which is what Josh's later word asked for. The offset scales with the title because both read the same `--title-size` custom property, now defined on `.screen-menu` (`clamp(40px, 6.5vw, 96px)`, the value `.title-name` had before), so the alignment holds at every width. Browser check is Josh's.
- **Readable on the sky; buttons keep their look.** Unchanged since round 1: `.select-label` has `.title-name`'s text shadow, and buttons and the dropdown keep their look from the `.screens button, .screens select` rule.
- **Clear of the moon at 1024x768.** `.screen-select` keeps `align-self: flex-start`, so it is still only as wide as its controls. The new margin moves it about 5 px right, which is too little to change whether it reaches the moon. `src/render3d/` is untouched. Browser check is Josh's.
- **Heading per Q1.** Unchanged: `h2.select-head` is gone and `aria-label="Stages"` stays (`src/ui/screens.ts`).
- **Nothing else changes.** The two new commits touch only `index.html` CSS. The `.title-name` font size is the same clamp as before, now read through the variable.
- **Typecheck.** CI is green on 59dabf7.
- **No tests added or removed**, as the ticket says. The branch has no test files to run.

## Rule conflicts and risks
- The `.title-name` rule is edited, and the ticket's Files list names only `.screen-select`, `.select-*` and `.screen-menu`. The edit only replaces the literal clamp with `var(--title-size)`, which gives the same value. It is in the file the ticket allows and is what lets the offset follow the title, so I don't count it as a scope break.
- The 0.081em side bearing was measured on one font. Both rules use `font-family: system-ui, sans-serif` (index.html lines 19 and 103), so on macOS (SF), Android (Roboto) or Linux the R's bearing will differ a little, and "exact" will be off by a pixel or two there. It is exact on the machine it was measured on.
- No change to `src/grid/` or `src/night/`, no new dependency, no GDD rule touched.

## Must fix
none

## Could improve
1. The ticket's first criterion still says "on the title's margin (6vw)". The main session or architect could add Josh's alignment words and "Left edge exact" to `tickets/096-no-stage-box.md`, so the criterion matches what was built. That is outside this branch's code.
