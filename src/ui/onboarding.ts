/**
 * First-time callouts (ticket 084 C). The first time the player meets each symbol, a small bubble beside it says what it is in one plain line, with a
 * "Got it" button. Each kind shows once per player, saved in this browser. The pure parts (which callout is due, the words, the saved set) are here
 * with the bubble's DOM; the renderer reports where each symbol stands (`MapSymbols.symbols()`), and main.ts passes that in.
 *
 * Josh, 28 Nov 2026, on cards: "First-time labels (Recommended)"; "Power source (Recommended)": every line says "power source", never "feed".
 *
 * The guided start (084 D2) lives here too: a stage's guide steps show in this same bubble, one at a time, and hold the callouts until the guide ends.
 * Josh, 28 Nov 2026, on his answers: the guide only explains and waits for Next until its last step; it runs until the stage is won once, with Skip, and
 * restarts on Reset.
 */

import { tipLineParts, type GuideStep, type GuideUntil, type PuzzleTips, type SymbolAnchor, type SymbolKind, type TipIcon } from "../core";
import type { Rect as BlockRect } from "./blockers";
import { promptPosition, type Rect } from "./logic";
import type { StorageLike } from "./logic";

/** The key the seen kinds are stored under in this browser (084 C3). Cleared with the progress on the stage select. */
export const ONBOARDING_KEY = "rest-circuits.onboarding.v1";

/**
 * A callout's kind (084 I): a symbol the overlay draws, or `parts`, the parts panel, which is the ui's own element. The overlay never draws or reports
 * `parts`, and it is not a tips token; only the ui makes and reads it.
 */
export type CalloutKind = SymbolKind | "parts";

/** A callout's anchor (084 I): a symbol anchor, or the parts panel's (kind `parts`). */
export interface CalloutAnchor extends Omit<SymbolAnchor, "kind"> {
  readonly kind: CalloutKind;
}

/** The id of the parts panel's anchor. The overlay's focus is never set to it (the panel is not a canvas node); main.ts rings the panel instead. */
export const PARTS_ANCHOR_ID = "parts";

/**
 * The parts panel's callout anchor (084 I): its right edge, halfway up, when the player carries a part and the panel has a size. `panel` is the panel's rect in
 * the ui root's px, which is the canvas CSS px the renderer's anchors use. Null with no parts or a panel of no size.
 */
export function partsAnchor(panel: BlockRect | null, parts: readonly string[]): CalloutAnchor | null {
  if (parts.length === 0 || panel === null) return null;
  if (!(panel.right > panel.left && panel.bottom > panel.top)) return null;
  return { kind: "parts", id: PARTS_ANCHOR_ID, x: panel.right, y: (panel.top + panel.bottom) / 2, onScreen: true };
}

/** The order the callouts are due in: the first kind here with an on-screen anchor that has not been seen goes next (084 C1). `parts` (084 I) sits before every fault. */
export const CALLOUT_ORDER: readonly CalloutKind[] = [
  "goal",
  "feed",
  "feed-load",
  "breaker",
  "switch",
  "load-delta",
  "building",
  "parts",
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
export const CALLOUT_TEXT: Readonly<Record<Exclude<CalloutKind, "goal">, string>> = {
  parts: "Your parts: bulbs, fuses and wires, and how many of each. Mending something uses them up.",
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
export function calloutLine(kind: CalloutKind, id: string, names: ReadonlyMap<string, string>): string {
  if (kind === "goal") return `${names.get(id) ?? "This building"} is the one to light.`;
  return CALLOUT_TEXT[kind];
}

/** A callout due now: its kind and the anchor it points at (the first on screen of that kind). */
export interface CalloutPick {
  readonly kind: CalloutKind;
  readonly anchor: CalloutAnchor;
}

/**
 * The first kind in `CALLOUT_ORDER` with an on-screen anchor and not in `seen`, with its first anchor. Null when `blocked` (the Relight, the win
 * splash, the splash and select screens, a running guide) or when nothing is due. Off-screen anchors never count: an edge arrow is not a callout.
 */
export function nextCallout(anchors: readonly CalloutAnchor[], seen: ReadonlySet<CalloutKind>, blocked: boolean): CalloutPick | null {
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
export function loadSeen(storage: StorageLike | null | undefined): Set<CalloutKind> {
  const empty = new Set<CalloutKind>();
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
  const out = new Set<CalloutKind>();
  for (const kind of seen) {
    if (typeof kind === "string" && KNOWN.has(kind)) out.add(kind as CalloutKind);
  }
  return out;
}

/** Writes the seen kinds. Returns false (and does not throw) when storage is missing or refuses the write. An empty set clears them. */
export function saveSeen(storage: StorageLike | null | undefined, seen: ReadonlySet<CalloutKind>): boolean {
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
  /** The symbols of the last frame drawn, and the parts panel's anchor when it holds a part (084 I). */
  readonly anchors: readonly CalloutAnchor[];
  readonly blocked: boolean;
  /** The HUD's and parts panel's rects (blockers.ts format, canvas CSS px). The bubble is placed clear of them and of its anchor's hit circle. */
  readonly avoid: readonly BlockRect[];
  /** The guide's step to show in the bubble this frame (084 D2), or null. While set, the bubble shows the step, not a callout. */
  readonly guide?: GuideFrame | null;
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

/** The buttons a guide step's bubble passes back: Next (on a step that waits for it) and Skip guide. */
export interface GuideActions {
  next(): void;
  skip(): void;
}

// ---- The guided start (084 D2) ----

/** What the player did, as the guide reads it. main.ts translates the bus's events into these. `automatic` is a timer's flip or a spring's return: not the player. */
export type GuideEvent =
  | { readonly kind: "next" }
  | { readonly kind: "throw"; readonly id: string; readonly automatic: boolean }
  | { readonly kind: "repair"; readonly at: string };

/** The grid state a guide step may wait on. `lit` is the lit lamps; a brownout means none counts (084 D2's `lit`). */
export interface GuideState {
  readonly lit: ReadonlySet<string>;
  readonly brownout: boolean;
  readonly complete: boolean;
}

/** Whether a step's `until` is met by the event (the one just happened) or by the state (already true). */
function untilMet(until: GuideUntil, event: GuideEvent | null, state: GuideState): boolean {
  if ("next" in until) return event?.kind === "next";
  if ("throw" in until) return event?.kind === "throw" && event.id === until.throw && !event.automatic;
  if ("repair" in until) return event?.kind === "repair" && event.at === until.repair;
  if ("lit" in until) return !state.brownout && state.lit.has(until.lit);
  return state.complete;
}

/**
 * The index of the guide's current step after `event` and `state` (084 D2 criterion 1). The event is used once, by the first step it meets; a step whose
 * condition is already true when it is reached is passed at once. Returns `guide.length` when every step is done.
 */
export function guideStep(guide: readonly GuideStep[], index: number, event: GuideEvent | null, state: GuideState): number {
  let i = index;
  let pending = event;
  while (i < guide.length) {
    const until = guide[i]?.until;
    if (until === undefined) break;
    if (pending !== null && untilMet(until, pending, state)) {
      pending = null;
      i++;
    } else if (untilMet(until, null, state)) {
      i++;
    } else {
      break;
    }
  }
  return i;
}

/** The guide's step, as the bubble shows it: its text, the point it aims at, whether it waits for Next, and where it is in the guide (1-based). */
export interface GuideFrame {
  readonly text: string;
  readonly at: string | null;
  readonly next: boolean;
  readonly step: number;
  readonly steps: number;
}

export interface GuideRunOptions {
  readonly steps: readonly GuideStep[];
  /** Called once when the guide ends (its last step, or Skip) with the kinds its steps point at: they count as seen. */
  readonly markSeen: (kinds: readonly SymbolKind[]) => void;
  /**
   * Whether the guide may run now. Ticket 084 T3 holds it here until the tips box closes (the box goes first, then the guide). Default: always.
   * While false, `update` shows nothing and the queued events wait.
   */
  readonly mayRun?: () => boolean;
}

/** One stage's guide, run by the page: started by the stage's first open and by Reset, fed the bus's events and the grid state each frame. */
export interface GuideRun {
  /** Starts the guide again at step 1 (on a stage with no win yet). Undo does not call it. */
  restart(): void;
  /** The player pressed the shown step's Next button. */
  next(): void;
  /** The player pressed Skip guide: the guide ends and its kinds count as seen. */
  skip(): void;
  /** A bus event for the guide. Applied on the next `update`. */
  event(ev: GuideEvent): void;
  /** Once per frame: applies the queued events, and returns the step to show, or null (not running, held, or just ended). */
  update(state: GuideState, anchors: readonly SymbolAnchor[]): GuideFrame | null;
}

/**
 * A stage's guide run (084 D2). Inactive until `restart`. It ends after its last step, on Skip, or as soon as the job completes (a win on any step), and
 * then marks every kind its steps point at seen, once: the kinds seen on any frame while it ran, not only the last frame's.
 */
export function createGuideRun(opts: GuideRunOptions): GuideRun {
  const { steps, markSeen } = opts;
  const mayRun = opts.mayRun ?? (() => true);
  // The ids the steps point at; a frame's anchors on these ids add their kinds to `pointed`.
  const pointAt = new Set<string>();
  for (const step of steps) if (step.at !== null) pointAt.add(step.at);
  let active = false;
  let index = 0;
  let queued: GuideEvent[] = [];
  let pointed = new Set<SymbolKind>();

  const end = (): void => {
    active = false;
    queued = [];
    const kinds = [...pointed];
    pointed = new Set<SymbolKind>();
    markSeen(kinds);
  };

  return {
    restart() {
      active = true;
      index = 0;
      queued = [];
      pointed = new Set<SymbolKind>();
    },
    next() {
      if (active) queued.push({ kind: "next" });
    },
    skip() {
      if (active) end();
    },
    event(ev) {
      if (active) queued.push(ev);
    },
    update(state, anchors) {
      if (!active || !mayRun()) return null;
      for (const a of anchors) if (pointAt.has(a.id)) pointed.add(a.kind);
      // The job completing ends the guide on whatever step it is on: the stage is won, and the Relight and the splash take over.
      if (state.complete) {
        end();
        return null;
      }
      for (const ev of queued) index = guideStep(steps, index, ev, state);
      queued = [];
      index = guideStep(steps, index, null, state);
      if (index >= steps.length) {
        end();
        return null;
      }
      const step = steps[index];
      if (!step) return null;
      return { text: step.text, at: step.at, next: "next" in step.until, step: index + 1, steps: steps.length };
    },
  };
}

/** The hit circle a callout keeps clear of: the renderer's 44 px hit target, as a square around the anchor (CSS px). */
const ANCHOR_CLEAR_PX = 22;
/** How far the bubble sits from its anchor, clear of the hit circle. */
const BUBBLE_OFFSET_PX = 26;

/**
 * Mounts the bubble in `root` (the ui layer, which covers the canvas exactly). `seen` is the session's set, mutated in place and saved with `save`
 * whenever a kind is marked seen. Its text is in the DOM so a screen reader reads it; every button is a button, so Tab and Enter work.
 * `guide` gets the Next and Skip buttons of a guide step (084 D2); a callout shows "Got it" only.
 */
export function mountCallout(
  root: HTMLElement,
  names: ReadonlyMap<string, string>,
  seen: Set<CalloutKind>,
  save: (seen: ReadonlySet<CalloutKind>) => void,
  guide: GuideActions,
): CalloutHost {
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
  const nextButton = document.createElement("button");
  nextButton.type = "button";
  nextButton.textContent = "Next";
  nextButton.hidden = true;
  const skipButton = document.createElement("button");
  skipButton.type = "button";
  skipButton.textContent = "Skip guide";
  skipButton.hidden = true;
  node.append(text, gotIt, nextButton, skipButton);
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
  nextButton.addEventListener("click", () => guide.next());
  skipButton.addEventListener("click", () => guide.skip());

  const localOf = (r: DOMRect): BlockRect => {
    const bounds = root.getBoundingClientRect();
    return { left: r.left - bounds.left, top: r.top - bounds.top, right: r.right - bounds.left, bottom: r.bottom - bounds.top };
  };

  /** Places the bubble beside a point, clear of the HUD's rects and of the point's hit circle. */
  const place = (x: number, y: number, avoid: readonly BlockRect[]): void => {
    const bounds = root.getBoundingClientRect();
    const clear: Rect = { left: x - ANCHOR_CLEAR_PX, top: y - ANCHOR_CLEAR_PX, width: ANCHOR_CLEAR_PX * 2, height: ANCHOR_CLEAR_PX * 2 };
    const rects: Rect[] = [clear, ...avoid.map((r) => ({ left: r.left, top: r.top, width: r.right - r.left, height: r.bottom - r.top }))];
    const spot = promptPosition({ x, y }, { width: bounds.width, height: bounds.height }, { width: node.offsetWidth, height: node.offsetHeight }, BUBBLE_OFFSET_PX, 8, rects);
    node.style.left = `${spot.left}px`;
    node.style.top = `${spot.top}px`;
  };

  return {
    update(frame) {
      if (frame.guide) {
        // A guide step (084 D2) takes the bubble: no callout is shown while it runs, and the step's buttons are Next (when it waits for it) and Skip.
        const g = frame.guide;
        shown = null;
        text.textContent = g.text;
        gotIt.hidden = true;
        nextButton.hidden = !g.next;
        skipButton.hidden = false;
        node.hidden = false;
        const a = g.at === null ? undefined : frame.anchors.find((x) => x.id === g.at && x.onScreen);
        const bounds = root.getBoundingClientRect();
        place(a ? a.x : bounds.width / 2, a ? a.y : bounds.height / 2, frame.avoid);
        return g.at;
      }
      gotIt.hidden = false;
      nextButton.hidden = true;
      skipButton.hidden = true;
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
      place(pick.anchor.x, pick.anchor.y, frame.avoid);
      return pick.anchor.id;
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

// ---- The tips box (084 T3) ----

/** The steps a stage's first play runs through, in order (084 T3 criterion 1). Not yet won: the box, the guide (if any), then the callouts. Won: the callouts only. */
export type FirstPlayStep = "tips" | "guide" | "callouts";

/**
 * The order a stage's onboarding runs in (084 T3 criterion 1; Josh, 28 Nov 2026: "Until won (Recommended)"). A stage already won starts its box closed, and
 * ticking "Show Tips/Tutorials" reopens it; the guide does not run again. Pure: the page reads the same order from the box's and the guide's own state.
 * `shown` is the "Show Tips/Tutorials" setting (093 U3): unticked, nothing runs at all, and no callout is marked seen.
 */
export function firstPlayOrder(hasTips: boolean, hasGuide: boolean, won: boolean, shown: boolean): FirstPlayStep[] {
  if (!shown) return [];
  if (won) return ["callouts"];
  const order: FirstPlayStep[] = [];
  if (hasTips) order.push("tips");
  if (hasGuide) order.push("guide");
  order.push("callouts");
  return order;
}

/** The tips box's open state. `blocked` is set from the Relight's start until the Relight is gone (a reset), and on the win splash (084 T3 criterion 2). */
export interface TipsBoxState {
  readonly open: boolean;
  readonly blocked: boolean;
}

/** What happened to the box: `start` (the stage opened; `won` is whether it was won before), the player's "Got it" or Tips button, the Relight, the win splash, a reset. */
export type TipsBoxEvent =
  | { readonly kind: "start"; readonly won: boolean }
  | { readonly kind: "got-it" }
  | { readonly kind: "reopen" }
  | { readonly kind: "relight" }
  | { readonly kind: "win-splash" }
  | { readonly kind: "reset" };

/**
 * The tips box's state after `event` (084 T3 criterion 2). Opens at the start unless the stage was won; "Got it" closes it; the Tips button reopens it except
 * during the Relight and on the win splash; the Relight closes it; a reset (the puzzle's) leaves it as it is and lets the next Reopen work again.
 */
export function tipsBox(state: TipsBoxState, event: TipsBoxEvent): TipsBoxState {
  switch (event.kind) {
    case "start":
      return { open: !event.won, blocked: false };
    case "got-it":
      return { open: false, blocked: state.blocked };
    case "reopen":
      return state.blocked ? state : { open: true, blocked: false };
    case "relight":
    case "win-splash":
      return { open: false, blocked: true };
    case "reset":
      return { open: state.open, blocked: false };
  }
}

/** Draws a tips icon of `kind` centred in a `size` px square on `c` (the renderer's `drawTipIcon`, passed in by main.ts; 084 TI2). */
export type DrawTipIcon = (c: CanvasRenderingContext2D, kind: TipIcon, size: number) => void;

/** The width in CSS px of a tips icon of `kind` at `size` (the renderer's `tipIconWidth`, passed in by main.ts; 084 TI2b, criterion 4). */
export type TipIconWidth = (c: CanvasRenderingContext2D, kind: TipIcon, size: number) => number;

/** The side, in CSS px, of an icon in the tips box (084 TI3). */
export const TIP_ICON_PX = 22;

/** The word each tips icon reads as to a screen reader (084 TI3 criterion 2): plain words, "power source" and never "feed" (084 T's rule). */
export const TIP_ICON_WORDS: Readonly<Record<TipIcon, string>> = {
  feed: "power source",
  "feed-load": "power source reading",
  "fuse-load": "fuse reading",
  "load-delta": "load change",
  breaker: "breaker",
  timer: "timer breaker",
  switch: "switch",
  relay: "relay",
  spring: "spring switch",
  fusebox: "fuse box",
  "blown-fuse": "blown fuse",
  junction: "junction",
  "dead-junction": "dead junction",
  battery: "battery",
  building: "lit building",
  "dead-lamp": "building with a fault",
  goal: "goal",
  break: "broken cable",
};

/** A tips line as the box reads it (084 TI3 criterion 2): its text, or an icon with the word it reads as, in order. */
export type TipLineView = { readonly text: string } | { readonly icon: TipIcon; readonly word: string };

/** `line` split into its text and icon parts, each icon with its word (084 TI3). Pure: the box draws from this. */
export function tipLineView(line: string): TipLineView[] {
  return tipLineParts(line).map((part) => ("text" in part ? { text: part.text } : { icon: part.icon, word: TIP_ICON_WORDS[part.icon] }));
}

/** The node an icon of `kind` sits in: its drawn canvas (read as its word), or the word itself when no drawer is passed. */
function tipIconNode(kind: TipIcon, word: string, draw: DrawTipIcon | undefined, width: TipIconWidth | undefined): HTMLElement {
  if (!draw) {
    const span = document.createElement("span");
    span.textContent = word;
    return span;
  }
  const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
  const canvas = document.createElement("canvas");
  canvas.className = "tip-icon";
  canvas.dataset["kind"] = kind;
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", word);
  const c = canvas.getContext("2d");
  // The icon's width in CSS px (084 TI3 criterion 4): the reading's own width when a width function is passed, else square.
  const cssW = c && width ? width(c, kind, TIP_ICON_PX) : TIP_ICON_PX;
  // The backing store is whole device pixels; the transform maps it back onto the CSS box, so a fractional ratio does not crop the edge (review, could-improve 2).
  const deviceW = Math.round(cssW * dpr);
  const deviceH = Math.round(TIP_ICON_PX * dpr);
  canvas.width = deviceW;
  canvas.height = deviceH;
  canvas.style.width = `${cssW}px`;
  canvas.style.height = `${TIP_ICON_PX}px`;
  if (c) {
    c.setTransform(deviceW / cssW, 0, 0, deviceH / TIP_ICON_PX, 0, 0);
    draw(c, kind, TIP_ICON_PX);
  }
  return canvas;
}

/** The tips box as the page holds it: its state, the DOM sync, and the room it takes while open. */
export interface TipsHost {
  /** Whether the box is open now (the page holds the guide, the callouts and the clock while it is). */
  readonly open: boolean;
  dispatch(event: TipsBoxEvent): void;
  /** The whole room while the box is open (the map takes no hover, click or throw under it), else nothing. */
  blockers(): BlockRect[];
  dispose(): void;
}

const TIPS_STYLE_ID = "ui-tips-style";
const TIPS_CSS = `
#ui .tips-backdrop { position: absolute; inset: 0; z-index: 20; display: flex; align-items: center; justify-content: center; background: rgba(8, 12, 18, 0.45); pointer-events: auto; }
#ui .tips-backdrop[hidden] { display: none; }
#ui .tips-box { box-sizing: border-box; width: min(440px, calc(100% - 32px)); max-height: calc(100% - 32px); overflow: auto; padding: 16px 20px; color: var(--ink); background: var(--panel); border: 1px solid var(--edge); border-radius: 10px; }
#ui .tips-box h2 { margin: 0 0 8px; font-size: 18px; }
#ui .tips-box p { margin: 0 0 8px; font-size: 15px; line-height: 1.4; }
#ui .tips-box button { margin-top: 6px; }
#ui .tips-box canvas.tip-icon { display: inline-block; vertical-align: -6px; margin: 0 2px; }
`;

function ensureTipsStyle(): void {
  if (document.getElementById(TIPS_STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = TIPS_STYLE_ID;
  style.textContent = TIPS_CSS;
  document.head.append(style);
}

/**
 * Mounts a stage's tips box in `root` (the ui layer, after mountUI). Its text is in the DOM so a screen reader reads it. The box is modal: a backdrop covers the
 * room, "Got it" is focused when it opens, and Escape closes it. An icon token is drawn inline by `drawTipIcon` (084 TI3), a canvas that a screen reader reads as its
 * word; without `drawTipIcon` the icon shows as its word. `tipIconWidth` (084 TI3 criterion 4) makes each icon as wide as its reading; without it, square.
 */
export function mountTipsBox(root: HTMLElement, tips: PuzzleTips, drawTipIcon?: DrawTipIcon, tipIconWidth?: TipIconWidth): TipsHost {
  ensureTipsStyle();
  let state: TipsBoxState = { open: false, blocked: false };

  const backdrop = document.createElement("div");
  backdrop.className = "tips-backdrop";
  backdrop.hidden = true;
  const dialog = document.createElement("div");
  dialog.className = "tips-box";
  dialog.setAttribute("role", "dialog");
  dialog.setAttribute("aria-modal", "true");
  dialog.setAttribute("aria-labelledby", "tips-heading");

  const heading = document.createElement("h2");
  heading.id = "tips-heading";
  heading.textContent = tips.title;
  dialog.append(heading);
  for (const line of tips.lines) {
    const p = document.createElement("p");
    for (const part of tipLineView(line)) {
      if ("text" in part) p.append(part.text);
      else p.append(tipIconNode(part.icon, part.word, drawTipIcon, tipIconWidth));
    }
    dialog.append(p);
  }

  const gotIt = document.createElement("button");
  gotIt.type = "button";
  gotIt.textContent = "Got it";
  gotIt.addEventListener("click", () => host.dispatch({ kind: "got-it" }));
  dialog.append(gotIt);
  dialog.addEventListener("keydown", (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      event.preventDefault();
      host.dispatch({ kind: "got-it" });
    } else if (event.key === "Tab") {
      // The box has one control: Tab stays on it, so the keyboard cannot wander to the map under the box.
      event.preventDefault();
      gotIt.focus({ preventScroll: true });
    }
  });
  backdrop.append(dialog);
  root.append(backdrop);

  const sync = (wasOpen: boolean): void => {
    backdrop.hidden = !state.open;
    if (state.open && !wasOpen) gotIt.focus({ preventScroll: true });
  };

  const host: TipsHost = {
    get open() {
      return state.open;
    },
    dispatch(event) {
      const wasOpen = state.open;
      state = tipsBox(state, event);
      sync(wasOpen);
    },
    blockers() {
      if (!state.open) return [];
      const bounds = root.getBoundingClientRect();
      return [{ left: 0, top: 0, right: bounds.width, bottom: bounds.height }];
    },
    dispose() {
      backdrop.remove();
    },
  };
  return host;
}
