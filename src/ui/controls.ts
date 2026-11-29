/**
 * Pure helpers for the controls layout (ticket 030): the settings gear and action icons, the sound popover's
 * open and close rules, the Esc order, and the win splash's ceiling. No DOM.
 * The icon strings are fixed constants, set as innerHTML by index.ts and never built from data.
 */

import type { Rect } from "./logic";

/** Every control icon is a 24 × 24 inline SVG, in the family of the parts icons (021). */
export const CONTROL_ICON_VIEWBOX = "0 0 24 24";

const GEAR_PATH =
  "M18.53 9.76L20.87 10.48V13.52L18.53 14.24L18.37 14.64L18.2 15.03L19.35 17.2L17.2 19.35L15.03 18.2L14.64 18.37L14.24 18.53L13.52 20.87H10.48L9.76 18.53L9.36 18.37L8.97 18.2L6.8 19.35L4.65 17.2L5.8 15.03L5.63 14.64L5.47 14.24L3.13 13.52V10.48L5.47 9.76L5.63 9.36L5.8 8.97L4.65 6.8L6.8 4.65L8.97 5.8L9.36 5.63L9.76 5.47L10.48 3.13H13.52L14.24 5.47L14.64 5.63L15.03 5.8L17.2 4.65L19.35 6.8L18.2 8.97L18.37 9.36Z";

/** The settings gear on the bottom-right button (ticket 087): one fixed icon, the same muted or not, at any volume. */
export const SETTINGS_ICON_SVG =
  '<path d="' +
  GEAR_PATH +
  '" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>' +
  '<circle cx="12" cy="12" r="2.8" fill="none" stroke="currentColor" stroke-width="1.7"/>';

/** The three HUD actions' icons (undo, reset, download log), in the same family as the gear. */
export const ACTION_ICON_SVG: Record<"undo" | "reset" | "log", string> = {
  undo:
    '<path d="M8.5 5.5L4 10L8.5 14.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M4.5 10H14A5.5 5.5 0 0 1 14 21H9" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
  reset:
    '<path d="M19.5 12A7.5 7.5 0 1 1 16.8 6.2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M17.5 2.8V6.8H13.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
  log:
    '<path d="M12 3.5V14M7.5 9.8L12 14.3L16.5 9.8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M4.5 16.5V19.5H19.5V16.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
};

/** The HUD action buttons, in the order they sit on screen. The label is the button's accessible name. */
export const CONTROL_ACTIONS: readonly { id: "undo" | "reset" | "log"; label: string }[] = [
  { id: "undo", label: "Undo" },
  { id: "reset", label: "Reset" },
  { id: "log", label: "Download log" },
];

/** What can happen to the sound popover. `inside` says whether the pointer or focus is within the sound dock. */
export type PopoverEvent =
  | { type: "toggle" }
  | { type: "escape" }
  | { type: "pointerdown"; inside: boolean }
  | { type: "focusout"; inside: boolean };

/** The popover's next state, and where focus goes (null: stay where it is). */
export interface PopoverResult {
  open: boolean;
  focus: "toggle" | "speaker" | null;
}

/**
 * The sound popover's rules. Opening from the gear moves focus to the mute toggle. Closing by the gear,
 * or by Esc, returns focus to the gear. A press outside the dock, or focus leaving it, closes without moving focus.
 * A press or focus change inside the dock leaves the popover as it is.
 */
export function soundPopover(open: boolean, event: PopoverEvent): PopoverResult {
  switch (event.type) {
    case "toggle":
      return open ? { open: false, focus: "speaker" } : { open: true, focus: "toggle" };
    case "escape":
      return open ? { open: false, focus: "speaker" } : { open: false, focus: null };
    case "pointerdown":
      return event.inside ? { open, focus: null } : { open: false, focus: null };
    case "focusout":
      return event.inside ? { open, focus: null } : { open: false, focus: null };
  }
}

/**
 * Which overlay an Esc press belongs to. An open popover takes it first; the win splash takes the next one.
 * Null when neither is open.
 */
export function escapeTarget(popoverOpen: boolean, splashOpen: boolean): "popover" | "splash" | null {
  if (popoverOpen) return "popover";
  if (splashOpen) return "splash";
  return null;
}

/**
 * The lowest y the win splash may reach (its bottom edge must stay at or above it). `splash` is the splash's
 * box; `obstacles` are the panels in the bottom corners. Only obstacles that share a column with the splash
 * count: the ceiling is the top of the highest of them, less `gap`, or `rootHeight` when none shares a column.
 */
export function splashCeiling(rootHeight: number, splash: Rect, obstacles: readonly Rect[], gap = 8): number {
  let ceiling = rootHeight;
  for (const o of obstacles) {
    const sharesColumn = splash.left < o.left + o.width && splash.left + splash.width > o.left;
    if (sharesColumn) ceiling = Math.min(ceiling, o.top - gap);
  }
  return ceiling;
}
