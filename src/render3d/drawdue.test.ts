import { describe, expect, it } from "vitest";
import { ANIMATION_HZ, copyDrawKey, createDrawKey, drawDue } from "./drawdue";

describe("drawDue (090 R)", () => {
  it("draws a change or the Relight at once, an animation at 15 a second, and nothing else never", () => {
    const state = {};
    const prev = createDrawKey();
    Object.assign(prev, { px: 1, py: 2, pz: 3, qx: 0, qy: 0, qz: 0, qw: 1, zoom: 1, fov: 50, proj0: 1, proj5: 1, width: 800, height: 600, state });
    const same = () => {
      const k = createDrawKey();
      copyDrawKey(k, prev);
      return k;
    };
    const t = 10;
    expect(drawDue(null, same(), false, t, t, ANIMATION_HZ)).toBe(true);
    // A moved camera, a new state reference and a Relight are due the instant after the last draw.
    expect(drawDue(prev, { ...same(), px: 2 }, false, t + 0.001, t, ANIMATION_HZ)).toBe(true);
    expect(drawDue(prev, { ...same(), state: {} }, false, t + 0.001, t, ANIMATION_HZ)).toBe(true);
    expect(drawDue(prev, { ...same(), relighting: true }, false, t + 0.001, t, ANIMATION_HZ)).toBe(true);
    // The frame after a Relight ends is due.
    expect(drawDue({ ...prev, relighting: true }, same(), false, t + 0.001, t, ANIMATION_HZ)).toBe(true);
    // An animation alone waits for 1 / rate (a 30 a second caller gets every second frame).
    expect(drawDue(prev, same(), true, t + 1 / 30, t, ANIMATION_HZ)).toBe(false);
    expect(drawDue(prev, same(), true, t + 2 / 30, t, ANIMATION_HZ)).toBe(true);
    // Nothing changed and nothing alive is never due.
    expect(drawDue(prev, same(), false, t + 100, t, ANIMATION_HZ)).toBe(false);
  });
});
