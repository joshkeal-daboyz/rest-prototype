/**
 * Whose wire is it (ticket 088 A). Pure: answers, for one stretch of a drawn wire, what carries it, from `GridState.feedOf` alone. It never works out a carrier of its own.
 */
import { BATTERY_ONLY_COLOUR, SOURCE_COLOURS, type SourceColour, type WireSource } from "../core";

/** The part of a grid state the helper reads. */
export interface SourceState {
  readonly powered: ReadonlySet<string>;
  readonly feedOf: ReadonlyMap<string, string>;
}

/** A converted line's three segments (081 S1), by id. */
export interface SplitIds {
  readonly a: string;
  readonly b: string;
}

const DEAD: WireSource = { kind: "dead" };
const BATTERY: WireSource = { kind: "battery" };
const feedCache: WireSource[] = [];
const feedSource = (slot: number): WireSource => feedCache[slot] ?? (feedCache[slot] = { kind: "feed", slot });

/** Each feed's slot: its place in file order (`puzzleFeeds`). */
export function feedSlots(feedIds: readonly string[]): Map<string, number> {
  return new Map(feedIds.map((id, i) => [id, i] as const));
}

/** The colours of a slot; a fifth source and beyond reuse them in turn (088 Q9). */
export function slotColour(slot: number): SourceColour {
  return SOURCE_COLOURS[slot % SOURCE_COLOURS.length]!;
}

/**
 * What carries the stretch of file line `lineId` at `t` (0..1 along the line from its `from` end). A split line's first third takes `L~a`'s carrier, the middle `L`'s, the last `L~b`'s
 * (Q4); a segment the grid does not power falls back to the line's own answer. A line not split takes `lineId`'s along its whole run.
 */
export function wireSource(state: SourceState, slots: ReadonlyMap<string, number>, lineId: string, t: number, split?: SplitIds): WireSource {
  const of = (id: string): WireSource | null => {
    if (!state.powered.has(id)) return null;
    const f = state.feedOf.get(id);
    if (f === undefined) return BATTERY;
    const slot = slots.get(f);
    return slot === undefined ? BATTERY : feedSource(slot);
  };
  const whole = of(lineId);
  if (!whole) return DEAD;
  if (!split) return whole;
  return of(t < 1 / 3 ? split.a : t > 2 / 3 ? split.b : lineId) ?? whole;
}

/** Where a point `s` (0..1 from the wire's own from end) sits along its line, 0..1 from the line's `from` end; a `flip`ped wire runs against the line. */
export function linePosition(a0: number, a1: number, flip: boolean, s: number): number {
  return a0 + (a1 - a0) * (flip ? 1 - s : s);
}

/** The colours a stretch draws in, or null for none (dead). `multi`: the map has two or more feeds; a battery-only stretch is pale white there and slot 0 on a one-feed map. */
export function sourceColour(src: WireSource, multi: boolean): SourceColour | null {
  if (src.kind === "dead") return null;
  if (src.kind === "battery") return multi ? BATTERY_ONLY_COLOUR : SOURCE_COLOURS[0];
  return slotColour(src.slot);
}
