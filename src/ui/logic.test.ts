import { describe, expect, it } from "vitest";
import {
  batteryCountdown,
  bannerText,
  capacityReadout,
  capacityRows,
  liveNotices,
  menuStep,
  mapLabel,
  stagesGated,
  noticeFor,
  noticeOpacity,
  partsSummary,
  promptPosition,
  promptToShow,
  isHighlighted,
  isShowKey,
  MANY_TARGETS,
  placeHighlight,
  startScreen,
  targetRows,
  targetsAreMany,
  WIN_TEXT,
} from "./logic";
import { SOURCE_COLOURS, type FeedInfo } from "../core";
import type { LogEntry } from "../play";

describe("batteryCountdown", () => {
  const battery = (charge: number, released: boolean) => ({ charge, capacity: 10, released, charging: false });

  it("is null when no battery is released", () => {
    expect(batteryCountdown({ batteries: new Map([["b1", battery(7, false)]]) })).toBeNull();
    expect(batteryCountdown({ batteries: new Map() })).toBeNull();
  });

  it("rounds a released charge up to whole seconds", () => {
    expect(batteryCountdown({ batteries: new Map([["b1", battery(3.2, true)]]) })).toBe("Battery: 4 s");
  });

  it("shows the lowest charge when several batteries are released", () => {
    const batteries = new Map([
      ["b1", battery(6.5, true)],
      ["b2", battery(2.1, true)],
      ["b3", battery(1, false)],
    ]);
    expect(batteryCountdown({ batteries })).toBe("Battery: 3 s");
  });
});

describe("promptPosition", () => {
  const bounds = { width: 800, height: 600 };
  const box = { width: 200, height: 40 };

  it("sits a small offset right and below the pointer", () => {
    expect(promptPosition({ x: 100, y: 100 }, bounds, box)).toEqual({ left: 116, top: 116 });
  });

  it("is pulled back inside the right and bottom edges", () => {
    expect(promptPosition({ x: 790, y: 590 }, bounds, box)).toEqual({ left: 592, top: 552 });
  });

  it("never goes past the left and top margin", () => {
    expect(promptPosition({ x: -50, y: -50 }, bounds, box)).toEqual({ left: 8, top: 8 });
  });
});

describe("promptToShow", () => {
  it("shows the play prompt while the map is idle", () => {
    expect(promptToShow({ prompt: "Throw breaker", relightT: null })).toBe("Throw breaker");
    expect(promptToShow({ prompt: "Needs: wire × 2", relightT: null })).toBe("Needs: wire × 2");
  });

  it("shows nothing when play has no prompt for the pointer", () => {
    expect(promptToShow({ prompt: null, relightT: null })).toBeNull();
  });

  it("shows nothing once the Relight has started, even if a prompt is still set", () => {
    expect(promptToShow({ prompt: "Throw switch", relightT: 0 })).toBeNull();
    expect(promptToShow({ prompt: "Throw switch", relightT: 1.5 })).toBeNull();
  });
});

describe("bannerText", () => {
  it("shows the win banner exactly when the grid reports complete", () => {
    expect(bannerText({ complete: true })).toBe(WIN_TEXT);
    expect(bannerText({ complete: false })).toBeNull();
  });
});

describe("partsSummary", () => {
  it("lists all three kinds, with zero counts and plural forms", () => {
    expect(partsSummary([])).toBe("On hand: 0 bulbs, 0 fuses, 0 wires");
    expect(partsSummary(["wire"])).toBe("On hand: 0 bulbs, 0 fuses, 1 wire");
    expect(partsSummary(["wire", "wire", "bulb"])).toBe("On hand: 1 bulb, 0 fuses, 2 wires");
    expect(partsSummary(["fuse"])).toBe("On hand: 0 bulbs, 1 fuse, 0 wires");
  });
});

describe("capacityReadout", () => {
  it("shows the powersource level and the live total against it", () => {
    expect(capacityReadout(3, 4, false)).toBe("Lv4 Power source — using 3 of 4");
  });

  it("names the brownout in words, not only by colour", () => {
    expect(capacityReadout(6, 4, true)).toBe("Lv4 Power source — using 6 of 4 · Brownout");
  });

  it("drops the Brownout word once the section recovers", () => {
    expect(capacityReadout(4, 4, false)).toBe("Lv4 Power source — using 4 of 4");
  });

  it("reads unlimited capacity as Powersource with no level and no limit", () => {
    expect(capacityReadout(2, null, false)).toBe("Power source — using 2 (no limit)");
  });

  it("adds the Brownout word to an unlimited powersource too, and still shows no level", () => {
    expect(capacityReadout(2, null, true)).toBe("Power source — using 2 (no limit) · Brownout");
  });

  it("prints a non-integer total as the simulator gives it", () => {
    expect(capacityReadout(2.5, 4, false)).toBe("Lv4 Power source — using 2.5 of 4");
  });
});

describe("targetRows", () => {
  it("marks a target lit only when it is lit and there is no brownout", () => {
    const lit = new Set(["shrine", "street_1"]);
    expect(targetRows(["shrine"], lit, false)).toEqual([{ id: "shrine", lit: true, text: "shrine: lit" }]);
    expect(targetRows(["shrine"], lit, true)).toEqual([{ id: "shrine", lit: false, text: "shrine: dark" }]);
  });

  it("marks a target dark when its lamp is not lit", () => {
    expect(targetRows(["far_lamp"], new Set(), false)).toEqual([
      { id: "far_lamp", lit: false, text: "far lamp: dark" },
    ]);
  });

  it("reads each target as its generic building name when one is given (084 A2)", () => {
    const names = new Map([["home_1", "Building 1"], ["shrine", "Building 2"]]);
    const rows = targetRows(["home_1", "shrine"], new Set(["shrine"]), false, names);
    expect(rows.map((r) => r.text)).toEqual(["Building 1: dark", "Building 2: lit"]);
    expect(rows.map((r) => r.id)).toEqual(["home_1", "shrine"]);
  });
});

describe("isHighlighted", () => {
  it("picks out only the row whose lamp id is highlighted", () => {
    expect(isHighlighted("shrine", "shrine")).toBe(true);
    expect(isHighlighted("well", "shrine")).toBe(false);
  });

  it("picks out no row when nothing is highlighted", () => {
    expect(isHighlighted("shrine", null)).toBe(false);
  });
});

describe("placeHighlight", () => {
  const lamps = new Set(["shrine", "lantern", "lamp_07", "home_1"]);
  const circuit = ["sw_1", "breaker_1", "fuse_box", "junction_a", "feed_north", "battery_1", "line_3"];

  it("picks out the place under the pointer when nothing is hit", () => {
    expect(placeHighlight(null, lamps, "shrine")).toBe("shrine");
  });

  it("picks out nothing on empty ground", () => {
    expect(placeHighlight(null, lamps, null)).toBeNull();
  });

  it("picks out a street light by its own id, so a lantern highlights itself", () => {
    expect(placeHighlight("lantern", lamps, null)).toBe("lantern");
  });

  it("picks out a lamp that is hit even when the place under the pointer names another lamp", () => {
    expect(placeHighlight("lamp_07", lamps, "shrine")).toBe("lamp_07");
    expect(placeHighlight("shrine", lamps, "home_1")).toBe("shrine");
  });

  it("picks out nothing over a switch, breaker, fusebox, junction, feed, battery or wire, even on a place", () => {
    for (const id of circuit) {
      expect(placeHighlight(id, lamps, "shrine")).toBeNull();
      expect(placeHighlight(id, lamps, null)).toBeNull();
    }
  });

  it("judges by the lamp set it is given, not a fixed list", () => {
    expect(placeHighlight("sw_1", new Set(["sw_1"]), null)).toBe("sw_1");
    expect(placeHighlight("shrine", new Set(), "shrine")).toBeNull();
  });
});

describe("mapLabel", () => {
  it("marks locked maps in the picker text", () => {
    expect(mapLabel({ name: "The shrine circuit", locked: false })).toBe("The shrine circuit");
    expect(mapLabel({ name: "The shrine circuit", locked: true })).toBe("The shrine circuit (locked)");
  });

  it("adds · locked to a stage the gate has not reached (ticket 086)", () => {
    expect(mapLabel({ name: "03 · Not enough for all", locked: false }, false)).toBe("03 · Not enough for all · locked");
    expect(mapLabel({ name: "03 · Not enough for all", locked: false }, true)).toBe("03 · Not enough for all");
  });
});

describe("stagesGated", () => {
  it("gates every non-dev build unless stages=all, and dev only with stages=locked (ticket 086)", () => {
    expect(stagesGated("", true)).toBe(false);
    expect(stagesGated("?stages=locked", true)).toBe(true);
    expect(stagesGated("", false)).toBe(true);
    expect(stagesGated("?stages=all", false)).toBe(false);
  });
});

describe("noticeFor", () => {
  const log = (over: Partial<LogEntry>): LogEntry => ({ step: 1, time: 0, kind: "throw-switch", ok: false, ...over });
  const relays = new Set(["relay_a"]);

  it("says what a fuse carried against its rating when it blows", () => {
    expect(noticeFor({ kind: "fuse:blown", load: 4, rating: 3 })).toBe("Too much load for that fuse: 4 of 3");
  });

  it("says too much load with the load and the limit when the section goes over, and nothing when it recovers", () => {
    expect(noticeFor({ kind: "grid:brownout", brownout: true, load: 9, capacity: 6 })).toBe("Too much load: 9 of 6");
    expect(noticeFor({ kind: "grid:brownout", brownout: false, load: 4, capacity: 4 })).toBeNull();
  });

  it("says what a repair needs and what the player has when it is refused for parts", () => {
    const needs = { part: "wire", count: 2, have: 1 };
    expect(noticeFor({ kind: "repair-refused", entry: log({ kind: "repair-refused", reason: "needs-parts", needs }) })).toBe(
      "Needs 2 wires; you have 1.",
    );
  });

  it("says the battery is flat when it ran out, not when the player stopped it", () => {
    expect(noticeFor({ kind: "battery:flat", stopped: false })).toBe("Battery flat");
    expect(noticeFor({ kind: "battery:flat", stopped: true })).toBeNull();
  });

  it("says no power at a relay whose throw was refused", () => {
    expect(noticeFor({ kind: "relay-refused", entry: log({ target: "relay_a" }), relays })).toBe(
      "No power at that relay",
    );
  });

  it("stays quiet for a relay throw that worked, a refused non-relay switch, or other refused actions", () => {
    expect(noticeFor({ kind: "relay-refused", entry: log({ target: "relay_a", ok: true }), relays })).toBeNull();
    expect(noticeFor({ kind: "relay-refused", entry: log({ target: "plain_switch" }), relays })).toBeNull();
    expect(noticeFor({ kind: "relay-refused", entry: log({ kind: "repair-refused", target: "relay_a" }), relays })).toBeNull();
    expect(noticeFor({ kind: "relay-refused", entry: log({ kind: "throw-breaker", target: "relay_a" }), relays })).toBeNull();
  });
});

describe("noticeOpacity", () => {
  it("is fully opaque until the last second, then fades to nothing at four seconds", () => {
    expect(noticeOpacity(0)).toBe(1);
    expect(noticeOpacity(3000)).toBe(1);
    expect(noticeOpacity(3500)).toBeCloseTo(0.5);
    expect(noticeOpacity(4000)).toBe(0);
    expect(noticeOpacity(9000)).toBe(0);
  });
});

describe("liveNotices", () => {
  it("drops notices past their lifetime", () => {
    const notices = [{ born: 0, text: "old" }, { born: 2500, text: "new" }];
    expect(liveNotices(notices, 4000).map((n) => n.text)).toEqual(["new"]);
  });

  it("keeps the newest few when several stack up, in arrival order", () => {
    const notices = [1, 2, 3, 4, 5, 6].map((i) => ({ born: 1000 + i, text: `n${i}` }));
    expect(liveNotices(notices, 1100, 4).map((n) => n.text)).toEqual(["n3", "n4", "n5", "n6"]);
  });

  it("returns an empty list when nothing is live", () => {
    expect(liveNotices([{ born: 0 }], 10000)).toEqual([]);
  });
});

// ---- the list on a large map (ticket 027 C) ----
describe("targetsAreMany", () => {
  it("is false for six or fewer entries, true from seven", () => {
    expect(targetsAreMany(0)).toBe(false);
    expect(targetsAreMany(1)).toBe(false);
    expect(targetsAreMany(MANY_TARGETS)).toBe(false);
    expect(targetsAreMany(MANY_TARGETS + 1)).toBe(true);
    expect(targetsAreMany(12)).toBe(true);
  });

  it("uses a threshold of six", () => {
    expect(MANY_TARGETS).toBe(6);
  });
});

describe("isShowKey", () => {
  it("is Enter only", () => {
    expect(isShowKey("Enter")).toBe(true);
    expect(isShowKey(" ")).toBe(false);
    expect(isShowKey("Escape")).toBe(false);
    expect(isShowKey("enter")).toBe(false);
  });
});

describe("targetRows keeps its text for the centring list", () => {
  it("names each lamp's place and its lit or dark state", () => {
    const rows = targetRows(["home_1", "shrine"], new Set(["shrine"]), false);
    expect(rows.map((r) => r.id)).toEqual(["home_1", "shrine"]);
    expect(rows.map((r) => r.text)).toEqual(["home 1: dark", "shrine: lit"]);
  });
});

describe("menuStep", () => {
  it("moves up and down with wrap, and Enter chooses the index", () => {
    expect(menuStep(0, 2, "ArrowDown")).toEqual({ index: 1, choose: false });
    expect(menuStep(1, 2, "ArrowDown")).toEqual({ index: 0, choose: false });
    expect(menuStep(0, 2, "ArrowUp")).toEqual({ index: 1, choose: false });
    expect(menuStep(1, 2, "Enter")).toEqual({ index: 1, choose: true });
    expect(menuStep(1, 2, "a")).toEqual({ index: 1, choose: false });
  });
});

describe("startScreen (ticket 081 T3)", () => {
  it("opens on the splash for a plain address, and plays straight away for a dev address", () => {
    expect(startScreen("", true)).toBe("splash");
    expect(startScreen("?perf=1", true)).toBe("splash");
    for (const search of ["?puzzle=01-first-light", "?city=tiles", "?title=splash", "?assets=props"]) {
      expect(startScreen(search, true)).toBe("play");
    }
  });
});

describe("capacityRows swatches (088 B)", () => {
  it("gives each feed its source colour in file order, and no swatch on a one-feed map", () => {
    const feeds: FeedInfo[] = [
      { id: "west", name: "West", capacity: 4 },
      { id: "east", name: "East", capacity: 4 },
    ];
    const readouts = new Map([
      ["west", { load: 1, capacity: 4, over: false }],
      ["east", { load: 2, capacity: 4, over: false }],
    ]);
    const state = { load: 3, capacity: null, brownout: false, feeds: readouts };
    expect(capacityRows(state, feeds).map((row) => row.swatch)).toEqual([SOURCE_COLOURS[0].css, SOURCE_COLOURS[1].css]);
    expect(capacityRows(state, [feeds[0]!])[0]!.swatch).toBeUndefined();
  });
});
