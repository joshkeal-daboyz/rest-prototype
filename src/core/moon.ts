/**
 * The moon brightness setting (ticket 092). Types and constants only: the ui reads and writes the saved value (U1), main.ts hands it to
 * the views (U2), and the light rig in `src/render3d/` scales the night's light by it (R1).
 *
 * Josh, 29 Nov 2026: "I want to increate the brightness of the moon. Im getting complaints that the game is too dark. Can we add a moon
 * brightness slider?"
 *
 * The setting is a whole-number percentage of today's night light (081 SK's `NIGHT_SKY.moon` and `LIGHT_MODES.night.ambient`), so 100 is
 * the game as it looked before this ticket. The numbers below are the architect's recommendation, pending Josh's cards (092 Q1 and Q3); his
 * answer changes them here, in one edit.
 */

/** A whole-number percentage of today's night light: 100 is today's look. */
export type MoonPercent = number;

/** The slider's range and step, and the value used when nothing is saved. */
export const MOON_BRIGHTNESS = {
  /** The darkest the slider goes (half of today's light). */
  min: 50,
  /** The brightest the slider goes. */
  max: 250,
  /** The slider's step. A saved value off the step is kept as it is (clamped to the range), not rounded. */
  step: 5,
  /** Used when nothing is saved, or what is saved is not a number. */
  default: 150,
} as const;

/**
 * Where the ui keeps the player's choice: the percentage as a decimal string, for example `"150"`. Absent means the default. A value out of
 * range is read as the nearest end; anything that is not a finite number is read as the default.
 */
export const MOON_STORAGE_KEY = "rest-circuits.moon.v1" as const;
