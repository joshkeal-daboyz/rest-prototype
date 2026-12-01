import { describe, expect, it } from "vitest";
import { MOON_BRIGHTNESS, MOON_STORAGE_KEY, QUALITY_STORAGE_KEY, type FrameDetails, type RenderStats } from "../core";
import {
  frameDetailsText,
  frameDue,
  frameRate,
  graphicsOptions,
  readMoonBrightness,
  readQuality,
  readTipsShown,
  sliderToMoon,
  TIPS_STORAGE_KEY,
  writeMoonBrightness,
  writeQuality,
  writeTipsShown,
  type QualityStorage,
} from "./quality";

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

describe("the saved graphics choice (084 F3, 090 L1c)", () => {
  it("reads lowest (Fastest), low and high, ignores anything else, and reads a refusing storage as Auto; the row lists Auto, Fastest, Fast, High", () => {
    const s = fakeStorage();
    expect(readQuality(s)).toBeNull();
    s.map.set(QUALITY_STORAGE_KEY, "lowest");
    expect(readQuality(s)).toBe("lowest");
    s.map.set(QUALITY_STORAGE_KEY, "low");
    expect(readQuality(s)).toBe("low");
    s.map.set(QUALITY_STORAGE_KEY, "medium");
    expect(readQuality(s)).toBeNull();
    s.map.set(QUALITY_STORAGE_KEY, "high");
    expect(readQuality(s)).toBe("high");

    expect(writeQuality(s, "lowest")).toBe(true);
    expect(s.map.get(QUALITY_STORAGE_KEY)).toBe("lowest");
    expect(writeQuality(s, null)).toBe(true);
    expect(s.map.has(QUALITY_STORAGE_KEY)).toBe(false);

    const broken = fakeStorage(true);
    expect(readQuality(broken)).toBeNull();
    expect(writeQuality(broken, "high")).toBe(false);
    expect(readQuality(null)).toBeNull();

    expect(graphicsOptions("low").map((o) => o.label)).toEqual(["Auto (Fast)", "Fastest", "Fast", "High"]);
    expect(graphicsOptions("lowest").map((o) => o.value)).toEqual([null, "lowest", "low", "high"]);
  });
});

describe("the frame cap (090 L1c)", () => {
  it("draws at 30 fps once 1000 / 30 - 2 ms have passed, and every frame when uncapped", () => {
    // 33.3 ms is the second vsync on a 60 Hz screen: due. One vsync (16.7 ms) is not.
    expect(frameDue(1033.3, 1000, 30)).toBe(true);
    expect(frameDue(1016.7, 1000, 30)).toBe(false);
    expect(frameDue(1016.7, 1000, Infinity)).toBe(true);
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

describe("the detailed readout's text (090 D2)", () => {
  it("gives two lines with wait at least 0, gpu - when unknown, and the tier alone with no render stats", () => {
    const render: RenderStats = { calls: 1104, triangles: 1_520_000, drawMs: 35, renderMs: 22, overlayMs: 9, gpuMs: 30, canvasWidth: 1536, canvasHeight: 864, pixelRatio: 1.25 };
    const d: FrameDetails = { fps: 6, frameMs: 170, scriptMs: 41, tier: "low", render };
    expect(frameDetailsText(d)).toBe(
      "6 fps · frame 170 ms · script 41 ms · wait 129 ms\ndraw 35 (render 22, overlay 9) · gpu 30 ms · 1,104 calls · 1.52 M tris · 1536 x 864 · Fast",
    );
    expect(frameDetailsText({ ...d, render: { ...render, gpuMs: null } })).toContain("· gpu - ·");
    expect(frameDetailsText({ ...d, scriptMs: 200 })).toContain("wait 0 ms");
    expect(frameDetailsText({ ...d, render: null })).toBe("6 fps · frame 170 ms · script 41 ms · wait 129 ms\nFast");
  });
});

describe("the night brightness setting (092 U1)", () => {
  it("reads the saved percent, or 125 when nothing usable is saved, clamps it to 100..250, stores whole numbers, and maps the slider", () => {
    const s = fakeStorage();
    expect(readMoonBrightness(s)).toBe(MOON_BRIGHTNESS.default);
    expect(readMoonBrightness(null)).toBe(125);
    s.map.set(MOON_STORAGE_KEY, "200");
    expect(readMoonBrightness(s)).toBe(200);
    s.map.set(MOON_STORAGE_KEY, "999");
    expect(readMoonBrightness(s)).toBe(250);
    s.map.set(MOON_STORAGE_KEY, "50");
    expect(readMoonBrightness(s)).toBe(100);
    for (const junk of ["x", "NaN", "", "  "]) {
      s.map.set(MOON_STORAGE_KEY, junk);
      expect(readMoonBrightness(s)).toBe(125);
    }

    expect(writeMoonBrightness(s, 180)).toBe(true);
    expect(s.map.get(MOON_STORAGE_KEY)).toBe("180");
    expect(writeMoonBrightness(s, Number.NaN)).toBe(false);
    expect(writeMoonBrightness(null, 180)).toBe(false);
    const broken = fakeStorage(true);
    expect(readMoonBrightness(broken)).toBe(125);
    expect(writeMoonBrightness(broken, 180)).toBe(false);

    expect(sliderToMoon("200")).toBe(200);
    expect(sliderToMoon("999")).toBe(250);
    expect(sliderToMoon("50")).toBe(100);
    expect(sliderToMoon("x")).toBeNull();
    expect(sliderToMoon("")).toBeNull();
  });
});

describe("the Show Tips/Tutorials setting (093 U3)", () => {
  it("reads on when absent, junk or refused, reads off only after a saved off, and saves on and off", () => {
    const s = fakeStorage();
    expect(readTipsShown(s)).toBe(true);
    s.map.set(TIPS_STORAGE_KEY, "maybe");
    expect(readTipsShown(s)).toBe(true);
    expect(readTipsShown(fakeStorage(true))).toBe(true);
    expect(writeTipsShown(s, false)).toBe(true);
    expect(readTipsShown(s)).toBe(false);
    expect(writeTipsShown(s, true)).toBe(true);
    expect(readTipsShown(s)).toBe(true);
    expect(writeTipsShown(fakeStorage(true), false)).toBe(false);
  });
});
