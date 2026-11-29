import { describe, expect, it } from "vitest";
import { BATTERY_ONLY_COLOUR, SOURCE_COLOURS } from "../core";
import { feedSlots, linePosition, slotColour, sourceColour, wireSource, type SourceState } from "./sourcecolour";

// Five feeds listed in an order unlike their ids, so a sort by id would give other slots.
const slots = feedSlots(["zeta", "alpha", "mid", "beta", "omega"]);
const state = (carried: Record<string, string>, powered: string[]): SourceState => ({ powered: new Set(powered), feedOf: new Map(Object.entries(carried)) });

describe("whose wire (088 A)", () => {
  it("a line takes its carrier's slot in file order; the fifth reuses the first; a battery-only line is pale white; an unpowered line is dead", () => {
    const s = state({ l0: "zeta", l1: "alpha", l2: "mid", l3: "beta", l4: "omega" }, ["l0", "l1", "l2", "l3", "l4", "lb"]);
    const got = ["l0", "l1", "l2", "l3", "l4"].map((l) => wireSource(s, slots, l, 0.5));
    expect(got).toEqual([0, 1, 2, 3, 4].map((slot) => ({ kind: "feed", slot })));
    expect(sourceColour(got[3]!, true)).toBe(SOURCE_COLOURS[3]);
    expect(sourceColour(got[4]!, true)).toBe(slotColour(0));
    const battery = wireSource(s, slots, "lb", 0.5);
    expect(battery).toEqual({ kind: "battery" });
    expect(sourceColour(battery, true)).toBe(BATTERY_ONLY_COLOUR);
    expect(sourceColour(battery, false)).toBe(SOURCE_COLOURS[0]);
    expect(wireSource(s, slots, "lx", 0.5)).toEqual({ kind: "dead" });
    expect(sourceColour({ kind: "dead" }, true)).toBeNull();
  });

  it("a split line's thirds take their own segment's carrier, counted from the line's from end even on a flipped wire", () => {
    const s = state({ "L~a": "zeta", L: "alpha", "L~b": "alpha" }, ["L~a", "L", "L~b"]);
    const split = { a: "L~a", b: "L~b" };
    const slotAt = (t: number) => (wireSource(s, slots, "L", t, split) as { slot: number }).slot;
    expect([slotAt(0.1), slotAt(0.5), slotAt(0.9)]).toEqual([0, 1, 1]);
    // A flipped wire covering the line's first half: its own start (s = 0) is at line position 0.5, its end at 0.
    expect(linePosition(0, 0.5, true, 0.9)).toBeCloseTo(0.05);
    expect(slotAt(linePosition(0, 0.5, true, 0.9))).toBe(0);
    expect(slotAt(linePosition(0, 0.5, true, 0.1))).toBe(1);
  });
});
