# 087 · The settings gear

owner: ui (src/ui/)
status: approved (G1, Josh, 29 Nov 2026, on a card: "Approve (Recommended)"). Q1: "Popover toggle only (Recommended)". Q2: ""Settings" for both (Recommended)". Q3: "Wait for perf fix (Recommended)".
branch: ticket/087-settings-gear

## Josh's words (29 Nov 2026, in chat)
> "Lets update the speaker icon to a gear to indicate settings."

## Goal
The bottom-right button that opens the popover shows a gear, not a speaker, so a player can see that settings live there. Since 084 F3 the popover holds the Graphics setting (Auto, Fast, Sharp) and "Show frame rate" as well as the sound, and a speaker icon doesn't suggest them. The button and the popover are both named "Settings". The popover keeps its contents, order and behaviour: the mute toggle, the volume slider, Graphics, Show frame rate, the open and close rules (`soundPopover`), and the Esc order. The mute state shows only on the mute toggle inside the popover. Nothing changes in the game rules, the sound engine or the 3D view.

## What the code does today (read 29 Nov 2026, on `main` 77d45bd)
- `src/ui/controls.ts`: `SPEAKER_ICON_SVG` (four states: muted, silent, low, high; amber `#f2b84b` used only on the waves), `speakerIcon(muted, volume)` picks one, and `speakerLabel(muted, volume)` gives the button's accessible name and tooltip ("Sound: muted", "Sound: on, volume 50%").
- `src/ui/index.ts` `mountSound` (about line 333): the `button.speaker` gets the icon, and `render()` (about line 478) swaps the icon, sets `aria-label` and `title` from `speakerLabel`, and adds the class `muted` (CSS dims it, line 264). The popover is `role="group"` with `aria-label="Sound"` (line 355). The mute toggle's own label comes from `soundToggleLabel`.
- `src/ui/controls.test.ts`: the icon tests read `SPEAKER_ICON_SVG`; `speakerIcon` has 4 tests and `speakerLabel` 2.

## Rules this ticket holds
None of the brief's "Rules carried over" is touched; `tickets/rules-coverage.md` doesn't change.

## Acceptance criteria
One section, one pull request.

- [ ] The button shows a gear: one fixed 24 x 24 inline SVG (`CONTROL_ICON_VIEWBOX`) in the same line family as the action icons (stroke 1.7, `currentColor`, no amber, since amber in the controls means sound on). It replaces `SPEAKER_ICON_SVG`, `speakerIcon` and the `SpeakerIcon` type, which are deleted (suggested name `SETTINGS_ICON_SVG`; the builder may rename `mountSound` and the `speaker` class to match, or leave them). **test**: the existing control-icon tests are rewritten to read the gear in place of the speaker states (the "has the ... icons, and nothing else", "paints only with ...", "uses the amber accent only ..." and "no script ..." cases cover it; the amber case becomes "no control icon uses amber").
- [ ] The gear doesn't change with the sound: same icon muted or not, at any volume. **no test** (it is one constant).
- [ ] The mute state shows only on the mute toggle inside the popover (Q1), which is already labelled by `soundToggleLabel` and carries `aria-pressed`. The button loses its `muted` class and the CSS rule that dims it, since a dimmed gear would read as "settings off". **browser**: mute, close the popover; the gear looks the same; open it; the toggle says muted.
- [ ] The button's accessible name and tooltip, and the popover's `aria-label`, are all the fixed string "Settings" (Q2). `speakerLabel` is deleted with its two tests. **no test** (fixed strings).
- [ ] The popover's contents, the open and close rules and the Esc order are unchanged: opening from the gear moves focus to the mute toggle, Esc or the gear closes it and returns focus to the gear. **no test** (the `soundPopover` and `escapeTarget` tests stay as they are and still pass).
- [ ] The prompt still keeps clear of the button and the open popover (ticket 030), and the frame-rate readout still sits left of it (084 F3). **browser**: `npm run dev`, stage 01, open the gear, move the pointer near it.
- [ ] `npm run build:itch` still builds, and the gear shows in the built page. **browser** (`npm run preview` of the itch build). There is no itch upload when this ticket merges: the gear ships with the Chromebook performance fix in one upload (Q3).

**Tests:** about 3 cases rewritten in `src/ui/controls.test.ts`, none new. **Removed:** the 4 `speakerIcon` cases, the 2 `speakerLabel` cases, and "draws the cross only when muted, and the waves by volume". No new test file.

## Files
- `src/ui/controls.ts`, `src/ui/controls.test.ts`, `src/ui/index.ts`.
- Nothing else. `src/audio/` is untouched; the itch build script (`tools/`) is untouched. If the itch page text names the speaker anywhere, report it rather than edit it.

## Interfaces
None. No `src/core/` types, events or dependencies.

## Open questions
All answered by Josh on cards, 29 Nov 2026:
- G1: "Approve (Recommended)"
- Q1 (Mute shown: where a player sees that sound is muted): "Popover toggle only (Recommended)"
- Q2 (Gear name: the button's name and tooltip, and the popover's label): ""Settings" for both (Recommended)"
- Q3 (Itch zip, asked as "after 087 merges, build a new itch zip straight away?"): "Wait for perf fix (Recommended)". The gear ships with the Chromebook performance fix in one upload.
