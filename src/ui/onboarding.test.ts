import { describe, expect, it } from "vitest";
import type { SymbolAnchor, SymbolKind } from "../core";
import { calloutLine, loadSeen, nextCallout, ONBOARDING_KEY, saveSeen } from "./onboarding";
import type { StorageLike } from "./logic";

function anchor(kind: SymbolKind, id: string, onScreen = true): SymbolAnchor {
  return { kind, id, x: 10, y: 20, onScreen };
}

function memoryStorage(): StorageLike & { map: Map<string, string> } {
  const map = new Map<string, string>();
  return {
    map,
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => void map.set(key, value),
  };
}

describe("nextCallout", () => {
  it("takes the first kind in order that is on screen and not seen, and nothing while blocked", () => {
    const anchors = [anchor("breaker", "b1"), anchor("feed", "f", false), anchor("goal", "lamp"), anchor("switch", "s1")];
    // Goal is seen and feed is off screen, so the breaker comes first; then the switch once the breaker is seen.
    expect(nextCallout(anchors, new Set<SymbolKind>(["goal"]), false)).toEqual({ kind: "breaker", anchor: anchors[0] });
    expect(nextCallout(anchors, new Set<SymbolKind>(["goal", "breaker"]), false)).toEqual({ kind: "switch", anchor: anchors[3] });
    // Blocked (the Relight, a splash, a screen): nothing, whatever is due.
    expect(nextCallout(anchors, new Set<SymbolKind>(), true)).toBeNull();
  });
});

describe("the seen kinds, saved", () => {
  it("saves, loads, and reads bad data as none", () => {
    const storage = memoryStorage();
    expect(saveSeen(storage, new Set<SymbolKind>(["goal", "switch"]))).toBe(true);
    expect(storage.map.get(ONBOARDING_KEY)).toBeDefined();
    expect(loadSeen(storage)).toEqual(new Set(["goal", "switch"]));
    // A corrupt value, or an unknown kind alone, reads as nothing seen.
    storage.map.set(ONBOARDING_KEY, "{not json");
    expect(loadSeen(storage)).toEqual(new Set());
    storage.map.set(ONBOARDING_KEY, JSON.stringify({ version: 1, seen: ["feed-ish"] }));
    expect(loadSeen(storage)).toEqual(new Set());
    expect(loadSeen(null)).toEqual(new Set());
  });
});

describe("calloutLine", () => {
  it("names the goal's building and says power source, never feed, on the feed callouts", () => {
    const names = new Map([["lamp_a", "Building 1"]]);
    expect(calloutLine("goal", "lamp_a", names)).toBe("Building 1 is the one to light.");
    expect(calloutLine("feed", "f", names)).toBe("The power source. All the power starts here.");
    expect(calloutLine("feed-load", "f", names)).not.toMatch(/feed/i);
  });
});
