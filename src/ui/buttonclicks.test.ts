import { describe, expect, it } from "vitest";
import { clicksFor, watchButtonClicks, type ClickShape, type ClickTarget } from "./buttonclicks";

/** A minimal element: its tag and attributes. `closest` finds itself, as a click on a bare control does. */
function node(tagName: string, attrs: Record<string, string> = {}): ClickTarget {
  const self: ClickTarget = {
    tagName,
    getAttribute: (name) => attrs[name] ?? null,
    closest: () => self,
  };
  return self;
}

describe("clicksFor (ticket 097)", () => {
  it("ticks an enabled button on click, a select and a checkbox on change, and nothing else", () => {
    const shape = (tagName: string, attrs: Record<string, string> = {}): ClickShape => node(tagName, attrs);
    expect(clicksFor(shape("BUTTON"))).toBe("click");
    expect(clicksFor(shape("BUTTON", { disabled: "" }))).toBeNull();
    expect(clicksFor(shape("INPUT", { type: "range" }))).toBeNull();
    expect(clicksFor(shape("A", { href: "#" }))).toBeNull();
    expect(clicksFor(shape("BUTTON", { "data-click": "own" }))).toBeNull();
    expect(clicksFor(shape("SELECT"))).toBe("change");
    expect(clicksFor(shape("INPUT", { type: "checkbox" }))).toBe("change");
  });
});

describe("watchButtonClicks (ticket 097)", () => {
  it("calls onClick once per button push, ignores a range change, and removes its listeners on request", () => {
    const listeners: { type: string; listener: (event: { type: string; target: unknown }) => void; capture: boolean }[] = [];
    const doc = {
      addEventListener(type: string, listener: (event: { type: string; target: unknown }) => void, capture: true) {
        listeners.push({ type, listener, capture });
      },
      removeEventListener(type: string, listener: (event: { type: string; target: unknown }) => void) {
        const at = listeners.findIndex((l) => l.type === type && l.listener === listener);
        if (at >= 0) listeners.splice(at, 1);
      },
    };
    let ticks = 0;
    const stop = watchButtonClicks(doc, () => ticks++);
    expect(listeners.every((l) => l.capture)).toBe(true);

    const fire = (type: string, target: ClickTarget) => {
      for (const l of [...listeners]) if (l.type === type) l.listener({ type, target });
    };
    fire("click", node("BUTTON"));
    expect(ticks).toBe(1);
    fire("change", node("INPUT", { type: "range" }));
    expect(ticks).toBe(1);

    stop();
    expect(listeners).toHaveLength(0);
    fire("click", node("BUTTON"));
    expect(ticks).toBe(1);
  });
});
