/**
 * The power sources' colours (ticket 088). Typed data only: no logic. On a map with two or more power sources (feeds), each source's live wires
 * glow and pulse in its own colour, so the player can see which source reaches which building. A source's slot is its place among the map's feeds
 * in file order (`puzzleFeeds`, src/core/load.ts): the first feed listed is slot 0, the second slot 1, the third slot 2, the fourth slot 3.
 *
 * Josh, 29 Nov 2026, in chat: "Lets update the color of cables when you have more than one power source to give a clear indication of which
 * power sources are reaching which items. Add purple for the second and green for the third."
 *
 * Slot 0 is the live look every map has today (the city view's `GLOW_COLOUR` and pulse colour, src/render3d/cityview.ts, and the overlay's
 * `LINE_LIVE`, src/render3d/glyphs.ts), so a one-feed map looks exactly as before. Slots 1 and 2: Josh, 29 Nov 2026, on a card (088 Q3):
 * "Violet and leaf green (Recommended)". Slot 3: Josh, the same day, on cards (088 Q9): "Pick one now", then "Orange #ff8a3d (Recommended)".
 * A builder changes none of these values without a re-cut.
 */

/** One source's colours. */
export interface SourceColour {
  /** The live wire's glow (0xRRGGBB), before the city view's glow strength and brownout flicker scale it. */
  readonly glow: number;
  /** The pulses that run along its live wires (0xRRGGBB): the glow's hue, near white. */
  readonly pulse: number;
  /** The same hue for HTML and the 2D overlay: the HUD row's swatch and the power-source icon's ring (`#rrggbb`). */
  readonly css: string;
}

/**
 * By slot. 0: today's cyan-blue. 1: violet, bluer than the tribe's ribbon (`RIBBON` #ff3df0, glyphs.ts) so a ribbon never reads as a second-source
 * mark. 2: leaf green, a hue nothing else in the job uses (red is a fault or an over number, amber the control cue, the warm lit windows and the
 * sound-on waves, the goal markers warm white). 3: orange, redder than the amber control cue (`CUE_ON` 0xffd27a) and the lit windows, and
 * less red than a fault (`ALARM` #ff5a4d); no stage has a fourth source yet.
 */
export const SOURCE_COLOURS: readonly [SourceColour, SourceColour, SourceColour, SourceColour] = [
  { glow: 0x4fd1ff, pulse: 0xe8fbff, css: "#4fd1ff" },
  { glow: 0xa07cff, pulse: 0xefe6ff, css: "#a07cff" },
  { glow: 0x63e06b, pulse: 0xe6ffe8, css: "#63e06b" },
  { glow: 0xff8a3d, pulse: 0xfff0e6, css: "#ff8a3d" },
];

/**
 * A wire lit only by a released battery (not in `GridState.feedOf`) on a map with two or more feeds: pale white, no source's colour
 * (Josh, 29 Nov 2026, on a card, 088 Q5: "Pale white (Recommended)"). On a one-feed map a battery's wires keep slot 0, as today.
 */
export const BATTERY_ONLY_COLOUR: SourceColour = { glow: 0xdfe6f2, pulse: 0xffffff, css: "#dfe6f2" };

/**
 * What carries one stretch of a drawn wire this frame, as the renderer's helper (088 A) reports it.
 * - `feed`: a feed's flow carries it; `slot` is that feed's place in file order (0, 1, 2, ...). A fifth source and beyond
 *   (slot 4 on) reuse the colours in turn, `SOURCE_COLOURS[slot % SOURCE_COLOURS.length]`, and such a stage's design note must say so (088 Q9).
 * - `battery`: powered only by a released battery.
 * - `dead`: not powered; it draws no glow and no pulse, exactly as today.
 */
export type WireSource = { readonly kind: "feed"; readonly slot: number } | { readonly kind: "battery" } | { readonly kind: "dead" };
