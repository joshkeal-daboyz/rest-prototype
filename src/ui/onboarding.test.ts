import { describe, expect, it } from "vitest";
import { TIP_ICONS, type GuideStep, type SymbolAnchor, type SymbolKind } from "../core";
import { calloutLine, type CalloutAnchor, type CalloutKind, createGuideRun, firstPlayOrder, guideStep, loadSeen, nextCallout, ONBOARDING_KEY, PARTS_ANCHOR_ID, partsAnchor, saveSeen, tipLineView, tipsBox, type TipsBoxState } from "./onboarding";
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

  it("keeps the parts kind across a save and a load, so a seen parts callout stays seen", () => {
    const storage = memoryStorage();
    expect(saveSeen(storage, new Set<CalloutKind>(["parts", "break"]))).toBe(true);
    expect(loadSeen(storage)).toEqual(new Set(["parts", "break"]));
  });
});

describe("the parts callout (084 I)", () => {
  it("anchors at the panel's right edge, halfway up, only with a part and a panel of size; it is due before a break and after it is seen", () => {
    const panel = { left: 14, top: 400, right: 200, bottom: 500 };
    const parts: CalloutAnchor = { kind: "parts", id: PARTS_ANCHOR_ID, x: 200, y: 450, onScreen: true };
    expect(partsAnchor(panel, ["wire"])).toEqual(parts);
    expect(partsAnchor(panel, [])).toBeNull();
    expect(partsAnchor(null, ["wire"])).toBeNull();
    expect(partsAnchor({ left: 14, top: 400, right: 14, bottom: 500 }, ["wire"])).toBeNull();
    const brk = anchor("break", "b1");
    expect(nextCallout([brk, parts], new Set<CalloutKind>(), false)?.kind).toBe("parts");
    expect(nextCallout([brk, parts], new Set<CalloutKind>(["parts"]), false)?.kind).toBe("break");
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

describe("guideStep", () => {
  it("meets each kind of step by the player's act: Next, a throw (not a timer's flip or a spring's return), a repair, a lit lamp, the job", () => {
    const guide: GuideStep[] = [
      { at: "a", text: "Read it.", until: { next: true } },
      { at: "sw", text: "Throw it.", until: { throw: "sw" } },
      { at: "f", text: "Mend it.", until: { repair: "f" } },
      { at: "lamp", text: "Light it.", until: { lit: "lamp" } },
      { at: "lamp", text: "Finish.", until: { complete: true } },
    ];
    const none = { lit: new Set<string>(), brownout: false, complete: false };
    const lit = { lit: new Set(["lamp"]), brownout: false, complete: false };
    expect(guideStep(guide, 0, { kind: "throw", id: "sw", automatic: false }, none)).toBe(0);
    expect(guideStep(guide, 0, { kind: "next" }, none)).toBe(1);
    expect(guideStep(guide, 1, { kind: "throw", id: "sw", automatic: true }, none)).toBe(1);
    expect(guideStep(guide, 1, { kind: "throw", id: "sw", automatic: false }, none)).toBe(2);
    expect(guideStep(guide, 2, { kind: "repair", at: "f" }, none)).toBe(3);
    // A browned-out lamp does not count; a lamp already lit when its step is reached is passed at once.
    expect(guideStep(guide, 3, null, { ...lit, brownout: true })).toBe(3);
    expect(guideStep(guide, 3, null, lit)).toBe(4);
    expect(guideStep(guide, 4, null, { ...none, complete: true })).toBe(5);
  });
});

describe("the guide run", () => {
  it("shows one step at a time, and marks the kinds its steps point at seen once, when it ends", () => {
    const marked: SymbolKind[][] = [];
    const run = createGuideRun({
      steps: [
        { at: "b1", text: "Click it.", until: { next: true } },
        { at: "s1", text: "Throw it.", until: { throw: "s1" } },
      ],
      markSeen: (kinds) => marked.push([...kinds]),
    });
    const anchors = [anchor("breaker", "b1"), anchor("switch", "s1")];
    const state = { lit: new Set<string>(), brownout: false, complete: false };
    expect(run.update(state, anchors)).toBeNull();
    run.restart();
    expect(run.update(state, anchors)).toEqual({ text: "Click it.", at: "b1", next: true, step: 1, steps: 2 });
    run.next();
    expect(run.update(state, anchors)).toEqual({ text: "Throw it.", at: "s1", next: false, step: 2, steps: 2 });
    run.event({ kind: "throw", id: "s1", automatic: false });
    expect(run.update(state, anchors)).toBeNull();
    expect(marked).toEqual([["breaker", "switch"]]);
    // Kinds count from every frame the run is live, not only the last: the breaker seen on frame 1 and the switch on frame 2 both count. A win on
    // step 1 (the job completes) ends the guide at once, marking what it pointed at.
    const won = createGuideRun({
      steps: [
        { at: "b1", text: "Click it.", until: { next: true } },
        { at: "s1", text: "Throw it.", until: { throw: "s1" } },
      ],
      markSeen: (kinds) => marked.push([...kinds]),
    });
    won.restart();
    expect(won.update(state, [anchor("breaker", "b1")])).toEqual({ text: "Click it.", at: "b1", next: true, step: 1, steps: 2 });
    expect(won.update(state, [anchor("switch", "s1")])?.step).toBe(1);
    expect(won.update({ ...state, complete: true }, [])).toBeNull();
    expect(marked[1]).toEqual(["breaker", "switch"]);
    expect(won.update(state, anchors)).toBeNull();
  });
});

describe("firstPlayOrder", () => {
  it("runs the box, then the guide, then the callouts; a won stage runs the callouts only; a missing box or guide is skipped; unticked Show Tips/Tutorials runs nothing", () => {
    expect(firstPlayOrder(true, true, false, true)).toEqual(["tips", "guide", "callouts"]);
    expect(firstPlayOrder(true, true, true, true)).toEqual(["callouts"]);
    expect(firstPlayOrder(true, false, false, true)).toEqual(["tips", "callouts"]);
    expect(firstPlayOrder(false, false, false, true)).toEqual(["callouts"]);
    expect(firstPlayOrder(true, true, false, false)).toEqual([]);
  });
});

describe("tipsBox", () => {
  it("opens at the start unless won, closes on Got it, reopens from Tips, and is refused in the Relight and on the win splash until a reset", () => {
    const closed: TipsBoxState = { open: false, blocked: false };
    let state = tipsBox(closed, { kind: "start", won: false });
    expect(state.open).toBe(true);
    state = tipsBox(state, { kind: "got-it" });
    expect(state.open).toBe(false);
    state = tipsBox(state, { kind: "reopen" });
    expect(state.open).toBe(true);
    // The Relight closes it and refuses Tips; so does the win splash.
    state = tipsBox(state, { kind: "relight" });
    expect(state.open).toBe(false);
    expect(tipsBox(state, { kind: "reopen" }).open).toBe(false);
    state = tipsBox(state, { kind: "win-splash" });
    expect(tipsBox(state, { kind: "reopen" }).open).toBe(false);
    // A reset ends the Relight: the box stays as it was (closed), and Tips works again.
    state = tipsBox(state, { kind: "reset" });
    expect(state.open).toBe(false);
    expect(tipsBox(state, { kind: "reopen" }).open).toBe(true);
    // A stage already won starts closed, and Tips still opens it.
    expect(tipsBox(closed, { kind: "start", won: true }).open).toBe(false);
    expect(tipsBox(tipsBox(closed, { kind: "start", won: true }), { kind: "reopen" }).open).toBe(true);
  });
});

describe("tipLineView", () => {
  it("splits a tips line into its words and icons in order, each icon with its word in plain words (power source, never feed), and every kind has a word", () => {
    expect(tipLineView("Click a breaker {breaker} to close the feed {feed}.")).toEqual([
      { text: "Click a breaker " },
      { icon: "breaker", word: "breaker" },
      { text: " to close the feed " },
      { icon: "feed", word: "power source" },
      { text: "." },
    ]);
    for (const kind of TIP_ICONS) expect(tipLineView(`{${kind}}`)[0]).toEqual({ icon: kind, word: expect.any(String) });
  });
});
