/**
 * First-time callouts (ticket 084 C). The first time the player meets each symbol, a small bubble beside it says what it is in one plain line, with a
 * "Got it" button. Each kind shows once per player, saved in this browser. The pure parts (which callout is due, the words, the saved set) are here
 * with the bubble's DOM; the renderer reports where each symbol stands (`MapSymbols.symbols()`), and main.ts passes that in.
 *
 * Josh, 28 Nov 2026, on cards: "First-time labels (Recommended)"; "Power source (Recommended)": every line says "power source", never "feed".
 */

import type { SymbolAnchor, SymbolKind } from "../core";
import type { Rect as BlockRect } from "./blockers";
import { promptPosition, type Rect } from "./logic";
import type { StorageLike } from "./logic";

/** The key the seen kinds are stored under in this browser (084 C3). Cleared with the progress on the stage select. */
export const ONBOARDING_KEY = "rest-circuits.onboarding.v1";

/** The order the callouts are due in: the first kind here with an on-screen anchor that has not been seen goes next (084 C1). */
export const CALLOUT_ORDER: readonly SymbolKind[] = [
  "goal",
  "feed",
  "feed-load",
  "breaker",
  "switch",
  "load-delta",
  "building",
  "fusebox",
  "fuse-load",
  "blown-fuse",
  "break",
  "dead-lamp",
  "junction",
  "dead-junction",
  "battery",
  "relay",
  "spring",
  "timer",
];

/** One plain line per kind (084 C's draft lines; Josh tunes the words). `goal` is built by `calloutLine`, since it names its building. */
export const CALLOUT_TEXT: Readonly<Record<Exclude<SymbolKind, "goal">, string>> = {
  feed: "The power source. All the power starts here.",
  "feed-load": "Load now, of the most the power source can carry. Go over and everything goes dark.",
  breaker: "A breaker. Click it to turn its line on or off.",
  switch: "A switch. Click it to send the power down its other line.",
  "load-delta": "What clicking this would add to the load, or take off it.",
  building: "A building on the line. Lit, it adds its load.",
  fusebox: "A fuse box. Too much load through it and the fuse blows.",
  "fuse-load": "Load through this fuse, of the most it can take.",
  "blown-fuse": "A blown fuse. Nothing gets past it until you fit a fuse.",
  break: "A broken cable. Click it to mend it with a wire.",
  "dead-lamp": "A dead bulb. Click it to fit a bulb.",
  junction: "A junction. The power splits here.",
  "dead-junction": "A dead junction. It takes two wires to mend.",
  battery: "A battery. It charges while power reaches it; click to let it out.",
  relay: "A relay. It only moves while power reaches it.",
  spring: "A spring switch. It falls back when its power goes.",
  timer: "A timed breaker. Its clock opens and closes it, not you.",
};

/** The callout's line for a kind. A goal names its building by its generic name (084 A), or "This building" with no name. */
export function calloutLine(kind: SymbolKind, id: string, names: ReadonlyMap<string, string>): string {
  if (kind === "goal") return `${names.get(id) ?? "This building"} is the one to light.`;
  return CALLOUT_TEXT[kind];
}

/** A callout due now: its kind and the anchor it points at (the first on screen of that kind). */
export interface CalloutPick {
  readonly kind: SymbolKind;
  readonly anchor: SymbolAnchor;
}

/**
 * The first kind in `CALLOUT_ORDER` with an on-screen anchor and not in `seen`, with its first anchor. Null when `blocked` (the Relight, the win
 * splash, the splash and select screens, a running guide) or when nothing is due. Off-screen anchors never count: an edge arrow is not a callout.
 */
export function nextCallout(anchors: readonly SymbolAnchor[], seen: ReadonlySet<SymbolKind>, blocked: boolean): CalloutPick | null {
  if (blocked) return null;
  for (const kind of CALLOUT_ORDER) {
    if (seen.has(kind)) continue;
    const anchor = anchors.find((a) => a.kind === kind && a.onScreen);
    if (anchor) return { kind, anchor };
  }
  return null;
}

const KNOWN: ReadonlySet<string> = new Set(CALLOUT_ORDER);

/** The seen kinds saved in this browser. Missing, unreadable or wrongly shaped data reads as none; an unknown kind is dropped. Never throws. */
export function loadSeen(storage: StorageLike | null | undefined): Set<SymbolKind> {
  const empty = new Set<SymbolKind>();
  if (!storage) return empty;
  let raw: string | null;
  try {
    raw = storage.getItem(ONBOARDING_KEY);
  } catch {
    return empty;
  }
  if (typeof raw !== "string") return empty;
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return empty;
  }
  const { version, seen } = (typeof data === "object" && data !== null ? data : {}) as { version?: unknown; seen?: unknown };
  if (version !== 1 || !Array.isArray(seen)) return empty;
  const out = new Set<SymbolKind>();
  for (const kind of seen) {
    if (typeof kind === "string" && KNOWN.has(kind)) out.add(kind as SymbolKind);
  }
  return out;
}

/** Writes the seen kinds. Returns false (and does not throw) when storage is missing or refuses the write. An empty set clears them. */
export function saveSeen(storage: StorageLike | null | undefined, seen: ReadonlySet<SymbolKind>): boolean {
  if (!storage) return false;
  try {
    storage.setItem(ONBOARDING_KEY, JSON.stringify({ version: 1, seen: [...seen] }));
    return true;
  } catch {
    return false;
  }
}

/** What the page passes each frame: the anchors of the last frame drawn, whether a callout may show now, and the places it must keep off. */
export interface CalloutFrame {
  readonly anchors: readonly SymbolAnchor[];
  readonly blocked: boolean;
  /** The HUD's and parts panel's rects (blockers.ts format, canvas CSS px). The bubble is placed clear of them and of its anchor's hit circle. */
  readonly avoid: readonly BlockRect[];
}

/** The callout bubble for one open map. `update` returns the id the overlay should focus (`MapOverlay.focus`), or null. */
export interface CalloutHost {
  update(frame: CalloutFrame): string | null;
  /** Dismisses the shown callout (its kind is marked seen). The player's next throw or repair calls this. */
  dismiss(): void;
  /** The bubble's rect in canvas CSS px while it shows, else nothing: a click on it is not a click on the map. */
  blockers(): BlockRect[];
  dispose(): void;
}

/** The hit circle a callout keeps clear of: the renderer's 44 px hit target, as a square around the anchor (CSS px). */
const ANCHOR_CLEAR_PX = 22;
/** How far the bubble sits from its anchor, clear of the hit circle. */
const BUBBLE_OFFSET_PX = 26;

/**
 * Mounts the bubble in `root` (the ui layer, which covers the canvas exactly). `seen` is the session's set, mutated in place and saved with `save`
 * whenever a kind is marked seen. Its text is in the DOM so a screen reader reads it; "Got it" is a button, so Tab and Enter work.
 */
export function mountCallout(root: HTMLElement, names: ReadonlyMap<string, string>, seen: Set<SymbolKind>, save: (seen: ReadonlySet<SymbolKind>) => void): CalloutHost {
  const node = document.createElement("div");
  node.className = "callout";
  node.setAttribute("role", "note");
  node.style.cssText = "position:absolute;left:0;top:0;max-width:min(300px,calc(100% - 16px));background:var(--panel);border:1px solid var(--edge);border-radius:8px;padding:8px 12px;pointer-events:auto;";
  node.hidden = true;
  const text = document.createElement("p");
  text.style.cssText = "margin:0 0 6px;";
  const gotIt = document.createElement("button");
  gotIt.type = "button";
  gotIt.textContent = "Got it";
  node.append(text, gotIt);
  root.append(node);

  let shown: CalloutPick | null = null;
  const markSeen = (): void => {
    if (!shown) return;
    seen.add(shown.kind);
    save(seen);
    shown = null;
    node.hidden = true;
  };
  gotIt.addEventListener("click", markSeen);

  const localOf = (r: DOMRect): BlockRect => {
    const bounds = root.getBoundingClientRect();
    return { left: r.left - bounds.left, top: r.top - bounds.top, right: r.right - bounds.left, bottom: r.bottom - bounds.top };
  };

  return {
    update(frame) {
      // A callout that is still due stays put while its anchor is on screen; otherwise the next due one takes its place.
      const current = shown && !frame.blocked && !seen.has(shown.kind) ? frame.anchors.find((a) => a.kind === shown?.kind && a.onScreen) : undefined;
      const pick: CalloutPick | null = current && shown ? { kind: shown.kind, anchor: current } : nextCallout(frame.anchors, seen, frame.blocked);
      if (!pick) {
        shown = null;
        node.hidden = true;
        return null;
      }
      if (!shown || shown.kind !== pick.kind || shown.anchor.id !== pick.anchor.id) {
        shown = pick;
        text.textContent = calloutLine(pick.kind, pick.anchor.id, names);
      }
      node.hidden = false;
      const bounds = root.getBoundingClientRect();
      const a = pick.anchor;
      const clear: Rect = { left: a.x - ANCHOR_CLEAR_PX, top: a.y - ANCHOR_CLEAR_PX, width: ANCHOR_CLEAR_PX * 2, height: ANCHOR_CLEAR_PX * 2 };
      const avoid: Rect[] = [clear, ...frame.avoid.map((r) => ({ left: r.left, top: r.top, width: r.right - r.left, height: r.bottom - r.top }))];
      const spot = promptPosition({ x: a.x, y: a.y }, { width: bounds.width, height: bounds.height }, { width: node.offsetWidth, height: node.offsetHeight }, BUBBLE_OFFSET_PX, 8, avoid);
      node.style.left = `${spot.left}px`;
      node.style.top = `${spot.top}px`;
      return a.id;
    },
    dismiss() {
      markSeen();
    },
    blockers() {
      if (node.hidden) return [];
      return [localOf(node.getBoundingClientRect())];
    },
    dispose() {
      node.remove();
    },
  };
}
