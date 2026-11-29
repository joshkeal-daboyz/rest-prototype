import { describe, expect, it } from "vitest";
import { QUALITY_STORAGE_KEY } from "../core";
import { frameRate, readQuality, writeQuality, type QualityStorage } from "./quality";

/** A plain Map-backed storage; `broken` makes every call throw, as a refused localStorage does. */
function fakeStorage(broken = false): QualityStorage & { map: Map<string, string> } {
  const map = new Map<string, string>();
  const fail = (): never => {
    throw new Error("storage refused");
  };
  return {
    map,
    getItem: (key) => (broken ? fail() : (map.get(key) ?? null)),
    setItem: (key, value) => (broken ? fail() : void map.set(key, value)),
    removeItem: (key) => (broken ? fail() : void map.delete(key)),
  };
}

describe("the saved graphics choice (084 F3)", () => {
  it("reads low and high, ignores anything else, and reads a refusing storage as Auto", () => {
    const s = fakeStorage();
    expect(readQuality(s)).toBeNull();
    s.map.set(QUALITY_STORAGE_KEY, "low");
    expect(readQuality(s)).toBe("low");
    s.map.set(QUALITY_STORAGE_KEY, "medium");
    expect(readQuality(s)).toBeNull();
    s.map.set(QUALITY_STORAGE_KEY, "high");
    expect(readQuality(s)).toBe("high");

    expect(writeQuality(s, "low")).toBe(true);
    expect(s.map.get(QUALITY_STORAGE_KEY)).toBe("low");
    expect(writeQuality(s, null)).toBe(true);
    expect(s.map.has(QUALITY_STORAGE_KEY)).toBe(false);

    const broken = fakeStorage(true);
    expect(readQuality(broken)).toBeNull();
    expect(writeQuality(broken, "high")).toBe(false);
    expect(readQuality(null)).toBeNull();
  });
});

describe("the frame-rate readout (084 F3)", () => {
  it("is 1000 over the median interval, and 0 for no intervals", () => {
    expect(frameRate([])).toBe(0);
    // Median of 16, 17, 100 is 17 (one slow frame does not drag the rate down).
    expect(frameRate([100, 16, 17])).toBeCloseTo(1000 / 17, 9);
    // Even count: the middle two average (16 and 20 give 18).
    expect(frameRate([20, 16, 16, 20])).toBeCloseTo(1000 / 18, 9);
  });
});
