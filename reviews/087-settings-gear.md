ticket: 087-settings-gear
assessment: meets
must-fix: 0

## What the ticket asked for, as I understood it
Replace the bottom-right speaker icon with one fixed gear (24 x 24, stroke 1.7, `currentColor`, no amber), name the button and the popover "Settings", show mute only on the toggle inside the popover, and leave the popover's contents, open/close rules and Esc order alone. Only `src/ui/controls.ts`, `controls.test.ts` and `index.ts` may change.

## Does the branch do it?
- **Gear icon.** `src/ui/controls.ts` adds `SETTINGS_ICON_SVG`: a 16-tooth outline path within 3.13 to 20.87 and a hub circle r 2.8, both `fill="none" stroke="currentColor" stroke-width="1.7"`. `SPEAKER_ICON_SVG`, `SpeakerIcon` and `speakerIcon` are deleted, and grep finds no references left in `src/` or `tools/`. Tests: "has the settings gear and the three action icons, and nothing else", "paints only with currentColor or none", "no control icon uses amber", and the unchanged "no script ..." case now reads the gear through `every()`. Met.
- **The gear doesn't change with the sound.** `render()` in `src/ui/index.ts` no longer touches the button's SVG. The icon is appended once in `mountSound`. Met (no test, as the ticket says).
- **Mute only on the toggle.** The `.speaker.muted` CSS rule and `setClass(speaker, "muted", ...)` are removed. The toggle keeps `soundToggleLabel`, `aria-pressed` and its own `muted` class (line 482). Met in code; the browser check is Josh's.
- **"Settings" names.** The button's `aria-label` and `title` are set once to "Settings", and the popover's `aria-label` is "Settings". `speakerLabel` and its two tests are deleted. Met.
- **Popover rules and Esc order unchanged.** `soundPopover` and `escapeTarget` and their tests are untouched. Focus still returns to the button (`next.focus === "speaker"`, index.ts line 438). The `speaker` class and variable names are kept, which the ticket allows. Met.
- **Prompt clearance and frame-rate placement.** The dock's size and position CSS is unchanged, so nothing here should move. Browser check for Josh.
- **itch build.** No build files are touched. A grep for "speaker" in `tools/` and `index.html` finds no itch page text to report. The build and preview are Josh's browser check.

Tests: `npx vitest run --maxWorkers=2 src/ui/controls.test.ts` gives 22 passed in 0.9 s. The pull request rewrites 3 cases (3 added `it(` lines), adds no new ones and removes 7, as the ticket lists. That is within the policy.

## Rule conflicts and risks
- None found. No changes to `src/grid/` or `src/night/`, no files outside the listed three plus the ticket, no new dependency, no GDD rule touched.

## Must fix
none

## Could improve
1. `src/ui/controls.test.ts`, "has the settings gear ...": the gear's check is only `toContain('<path d="M18.53 9.76')`, which pins the first path command rather than the icon's shape. That is fine for a fixed constant. A check that the hub circle is present would add little, so I'm leaving it as an option only.
