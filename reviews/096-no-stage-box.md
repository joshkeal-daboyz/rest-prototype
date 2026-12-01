ticket: 096-no-stage-box
assessment: meets
must-fix: 0

## What the ticket asked for, as I understood it
Take the bordered, shaded box off the main menu's stage select so the Stage label, dropdown and Play / Clear progress / Quit sit as plain controls under the game's name, readable on the sky, clear of the moon at 1024x768. Josh's Q1 answer removes the "Stages" heading while the section keeps `aria-label="Stages"`.

## Does the branch do it?
- **No border, background or padding; left on the title's margin.** `index.html` `.screen-select` loses `background`, `border`, `border-radius` and `padding`; it stays inside `.screen-menu` (left: 6vw), so it shares the name's margin. Browser check is Josh's.
- **Readable on the sky; buttons keep their look.** `.select-label` gains `text-shadow: 0 2px 18px rgba(0, 0, 0, 0.7)`, the same as `.title-name`. The buttons and dropdown still get their own background and border from the unchanged `.screens button, .screens select` rule (index.html line 105), so they stay readable without the panel. Browser check is Josh's.
- **Clear of the moon at 1024x768.** `.screen-select` gets `align-self: flex-start`, so in the column flex `.screen-menu` it shrinks to its controls' width instead of stretching to 560 px. That is the fix the criterion names, and `src/render3d/` is untouched. I can't see the overlap from code; Josh confirms it in the browser.
- **Heading per Q1.** `src/ui/screens.ts` no longer appends `h2.select-head`, the `.select-head` CSS rule is gone, and `panel.setAttribute("aria-label", "Stages")` (screens.ts line 69) is kept. Nothing else in `src/` or `tests/` referenced `select-head` (grep).
- **Nothing else changes.** The diff is three lines of CSS and one `append` call. The dropdown, buttons, handlers, Esc, splash, fade and goodbye line are untouched.
- **Typecheck.** CI is green; the change only drops an argument from `append`.
- **No tests added or removed**, as the ticket says. There are no branch test files to run.

## Rule conflicts and risks
- none found. Only `index.html` (`.screen-select` / `.select-*` rules) and `src/ui/screens.ts` changed, as the ticket allows. No change to `src/grid/` or `src/night/`, no new dependency, no GDD rule touched.

## Must fix
none

## Could improve
none
