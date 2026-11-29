import { describe, expect, it } from "vitest";
import {
  ACTION_ICON_SVG,
  CONTROL_ACTIONS,
  CONTROL_ICON_VIEWBOX,
  escapeTarget,
  SETTINGS_ICON_SVG,
  soundPopover,
  splashCeiling,
} from "./controls";
import { promptPosition, type Rect } from "./logic";

describe("control icons", () => {
  it("has the settings gear and the three action icons, and nothing else", () => {
    expect(SETTINGS_ICON_SVG).toContain('<path d="M18.53 9.76');
    expect(Object.keys(ACTION_ICON_SVG).sort()).toEqual(["log", "reset", "undo"]);
  });

  it("uses a 24 by 24 viewBox", () => {
    expect(CONTROL_ICON_VIEWBOX).toBe("0 0 24 24");
  });

  const every = (): { name: string; markup: string }[] => [
    { name: "settings gear", markup: SETTINGS_ICON_SVG },
    ...Object.entries(ACTION_ICON_SVG).map(([name, markup]) => ({ name: `action ${name}`, markup })),
  ];

  it("paints only with currentColor or none", () => {
    for (const { name, markup } of every()) {
      const paints = [...markup.matchAll(/(?:fill|stroke)="([^"]*)"/g)].map((m) => m[1]);
      expect(paints.length, name).toBeGreaterThan(0);
      for (const paint of paints) {
        expect(["currentColor", "none"], name).toContain(paint);
      }
    }
  });

  it("no control icon uses amber", () => {
    for (const { name, markup } of every()) {
      expect(markup.includes("#f2b84b"), name).toBe(false);
    }
  });

  it("has no script, no event attribute, no href and no url()", () => {
    for (const { name, markup } of every()) {
      expect(markup, name).not.toMatch(/<script/i);
      expect(markup, name).not.toMatch(/\son[a-z]+\s*=/i);
      expect(markup, name).not.toMatch(/href/i);
      expect(markup, name).not.toMatch(/url\(/i);
    }
  });
});

describe("CONTROL_ACTIONS", () => {
  it("lists Undo, Reset and Download log, in that order", () => {
    expect(CONTROL_ACTIONS).toEqual([
      { id: "undo", label: "Undo" },
      { id: "reset", label: "Reset" },
      { id: "log", label: "Download log" },
    ]);
  });
});

describe("soundPopover", () => {
  it("opens from closed on the toggle, with focus on the mute toggle", () => {
    expect(soundPopover(false, { type: "toggle" })).toEqual({ open: true, focus: "toggle" });
  });

  it("closes from open on the speaker, with focus back on the speaker", () => {
    expect(soundPopover(true, { type: "toggle" })).toEqual({ open: false, focus: "speaker" });
  });

  it("closes on Esc while open, and returns focus to the speaker", () => {
    expect(soundPopover(true, { type: "escape" })).toEqual({ open: false, focus: "speaker" });
  });

  it("ignores Esc while closed", () => {
    expect(soundPopover(false, { type: "escape" })).toEqual({ open: false, focus: null });
  });

  it("closes on a press outside, without moving focus", () => {
    expect(soundPopover(true, { type: "pointerdown", inside: false })).toEqual({ open: false, focus: null });
  });

  it("leaves the popover as it is on a press inside", () => {
    expect(soundPopover(true, { type: "pointerdown", inside: true })).toEqual({ open: true, focus: null });
    expect(soundPopover(false, { type: "pointerdown", inside: true })).toEqual({ open: false, focus: null });
  });

  it("closes when focus leaves the dock, without moving focus", () => {
    expect(soundPopover(true, { type: "focusout", inside: false })).toEqual({ open: false, focus: null });
  });

  it("leaves the popover as it is when focus moves within the dock", () => {
    expect(soundPopover(true, { type: "focusout", inside: true })).toEqual({ open: true, focus: null });
  });
});

describe("escapeTarget", () => {
  it("gives the popover first, then the splash", () => {
    expect(escapeTarget(true, true)).toBe("popover");
    expect(escapeTarget(false, true)).toBe("splash");
    expect(escapeTarget(true, false)).toBe("popover");
    expect(escapeTarget(false, false)).toBeNull();
  });
});

describe("promptPosition with a list of obstacles", () => {
  const bounds = { width: 400, height: 700 };
  const box = { width: 220, height: 40 };
  const inventory: Rect = { left: 14, top: 566, width: 76, height: 120 };
  const dock: Rect = { left: 346, top: 646, width: 40, height: 40 };

  const overlaps = (at: { left: number; top: number }, r: Rect): boolean =>
    at.left < r.left + r.width && at.left + box.width > r.left && at.top < r.top + r.height && at.top + box.height > r.top;

  it("never overlaps the inventory or the dock when a free spot exists", () => {
    for (let x = 0; x <= bounds.width; x += 20) {
      for (let y = 0; y <= bounds.height; y += 20) {
        const at = promptPosition({ x, y }, bounds, box, undefined, undefined, [inventory, dock]);
        expect(overlaps(at, inventory), `pointer ${x},${y}`).toBe(false);
        expect(overlaps(at, dock), `pointer ${x},${y}`).toBe(false);
      }
    }
  });

  it("keeps the prompt inside the bounds", () => {
    for (let x = 0; x <= bounds.width; x += 40) {
      for (let y = 0; y <= bounds.height; y += 40) {
        const at = promptPosition({ x, y }, bounds, box, undefined, undefined, [inventory, dock]);
        expect(at.left).toBeGreaterThanOrEqual(0);
        expect(at.top).toBeGreaterThanOrEqual(0);
        expect(at.left + box.width).toBeLessThanOrEqual(bounds.width);
        expect(at.top + box.height).toBeLessThanOrEqual(bounds.height);
      }
    }
  });

  it("keeps the below-right spot when no obstacle is in the way", () => {
    expect(promptPosition({ x: 100, y: 100 }, bounds, box, undefined, undefined, [])).toEqual({ left: 116, top: 116 });
  });

  it("finds a free spot when the box must dodge both corners and the beside spot is blocked", () => {
    // A wall across the middle of the room: below and above the pointer both hit it, and so does the spot beside it.
    const wall: Rect = { left: 0, top: 300, width: 400, height: 120 };
    const at = promptPosition({ x: 200, y: 330 }, bounds, box, undefined, undefined, [wall, inventory, dock]);
    expect(overlaps(at, wall)).toBe(false);
    expect(overlaps(at, inventory)).toBe(false);
    expect(overlaps(at, dock)).toBe(false);
  });
});

describe("splashCeiling", () => {
  const inventory: Rect = { left: 14, top: 566, width: 76, height: 120 };
  const dock: Rect = { left: 346, top: 646, width: 40, height: 40 };

  it("is the root height on a wide root, where the corners are not in the splash's columns", () => {
    const splash: Rect = { left: 780, top: 100, width: 360, height: 200 };
    expect(splashCeiling(1080, splash, [inventory, dock], 8)).toBe(1080);
  });

  it("ends above the taller corner panel on a narrow root", () => {
    const splash: Rect = { left: 16, top: 100, width: 368, height: 200 };
    expect(splashCeiling(800, splash, [inventory, dock], 8)).toBe(Math.min(inventory.top, dock.top) - 8);
    expect(splashCeiling(800, splash, [inventory, dock], 8)).toBe(558);
  });

  it("is the root height with no obstacles", () => {
    const splash: Rect = { left: 16, top: 100, width: 368, height: 200 };
    expect(splashCeiling(800, splash, [])).toBe(800);
  });
});
