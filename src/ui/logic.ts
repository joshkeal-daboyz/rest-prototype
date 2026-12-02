/**
 * Pure presentation logic for the overlay: which prompt or banner to show for a state, and the
 * text for the parts, capacity and target readouts. No DOM, no game rules: every number and
 * boolean arrives from src/grid or src/play.
 */

import {
  AUDIO_PREFS_KEY,
  DEFAULT_AUDIO_PREFS,
  NO_LIMIT,
  placeName,
  usingText,
  type AudioPrefs,
  type FeedInfo,
  type FeedReadout,
  type MusicCredit,
  SOURCE_COLOURS,
  type Part,
} from "../core";
import type { LogEntry } from "../play";

export const WIN_TEXT = "Every target is lit, and the circuit holds.";

/** The prompt to show, or null. Nothing is offered once the Relight has started (it cannot be interrupted). */
export function promptToShow(view: { prompt: string | null; relightT: number | null }): string | null {
  if (view.relightT !== null) return null;
  return view.prompt;
}

/** The win banner shows whenever the grid reports the job complete; otherwise no banner. */
export function bannerText(state: { complete: boolean }): string | null {
  return state.complete ? WIN_TEXT : null;
}

const PART_ORDER: readonly Part[] = ["bulb", "fuse", "wire"];
/** The name each part's row announces (its aria-label is this plus the count). */
export const PART_LABEL: Record<Part, string> = { bulb: "Bulb", fuse: "Fuse", wire: "Wire" };
const PART_WORDS: Record<Part, { one: string; many: string }> = {
  bulb: { one: "bulb", many: "bulbs" },
  fuse: { one: "fuse", many: "fuses" },
  wire: { one: "wire", many: "wires" },
};

export function partCounts(parts: readonly Part[]): Record<Part, number> {
  const counts: Record<Part, number> = { bulb: 0, fuse: 0, wire: 0 };
  for (const p of parts) counts[p] += 1;
  return counts;
}

/** One inventory row: the icon and count are drawn; `text` is the row's aria-label. */
export interface InventoryRow {
  kind: Part;
  label: string;
  count: number;
  text: string;
  empty: boolean;
}

/** The inventory's three rows, always in the order bulb, fuse, wire. Counts come from partCounts. */
export function inventoryRows(parts: readonly Part[]): InventoryRow[] {
  const counts = partCounts(parts);
  return PART_ORDER.map((kind) => {
    const count = counts[kind];
    const label = PART_LABEL[kind];
    return { kind, label, count, text: `${label} ${count}`, empty: count === 0 };
  });
}

/** "On hand: 1 bulb, 0 fuses, 2 wires". All three kinds always appear, so an empty kind reads as 0. */
export function partsSummary(parts: readonly Part[]): string {
  const counts = partCounts(parts);
  const items = PART_ORDER.map((p) => {
    const n = counts[p];
    return `${n} ${n === 1 ? PART_WORDS[p].one : PART_WORDS[p].many}`;
  });
  return `On hand: ${items.join(", ")}`;
}

/**
 * "using 3 of 4", or "using 3 (no limit)" when capacity is null (ticket 101: no "Lv4 Power source" name in the HUD).
 * The capacity is a fixed level; the load is a live total, so it reads as a plain number.
 * "Brownout" is added as text (never colour alone) when the section is browned out.
 */
export function capacityReadout(load: number, capacity: number | null, brownout: boolean): string {
  const base = usingText(load, capacity);
  return brownout ? `${base} · Brownout` : base;
}

/** One HUD readout row: its text, whether it carries the alarm (red text, with the word Brownout), and its bolt's colour. */
export interface CapacityRow {
  text: string;
  alarm: boolean;
  /** The feed's source colour (088 B), `#rrggbb`: the colour of the lightning bolt beside the row, on every map. */
  swatch: string;
}

/** The lightning bolt beside each power source row (ticket 101): children of a 24×24 `<svg>`, filled with currentColor. */
export const BOLT_ICON_VIEWBOX = "0 0 24 24";
export const BOLT_ICON_SVG = '<path d="M13 2L4 14H11L10 22L20 10H13Z" fill="currentColor"/>';

/**
 * The capacity readout rows. A one-feed map (or no feed list) gets the single row from `capacityReadout`, with
 * the slot 0 colour for its bolt. A multi-feed map gets one row per feed in file order: `North · using 3 of 4`,
 * with ` · Brownout` on the rows that are over, and the feed's own colour. Each row's alarm is its own feed's `over`.
 */
export function capacityRows(
  state: { load: number; capacity: number | null; brownout: boolean; feeds: ReadonlyMap<string, FeedReadout> },
  feeds: readonly FeedInfo[],
): CapacityRow[] {
  if (feeds.length < 2) {
    return [{ text: capacityReadout(state.load, state.capacity, state.brownout), alarm: state.brownout, swatch: SOURCE_COLOURS[0].css }];
  }
  const rows: CapacityRow[] = [];
  feeds.forEach((feed, slot) => {
    const readout = state.feeds.get(feed.id);
    if (!readout) return;
    const base = `${feed.name} · ${usingText(readout.load, readout.capacity)}`;
    rows.push({
      text: readout.over ? `${base} · Brownout` : base,
      alarm: readout.over,
      swatch: SOURCE_COLOURS[slot % SOURCE_COLOURS.length]!.css,
    });
  });
  return rows;
}

/** The load against its limit, as the why lines say it: `9 of 6`, or `7 (no limit)` when capacity is null. */
export function loadOfText(load: number, capacity: number | null): string {
  return capacity === null ? `${load} ${NO_LIMIT}` : `${load} of ${capacity}`;
}

/**
 * The brownout notices on a multi-feed map: one per over feed, in file order, e.g.
 * `Too much load on North: 5 of 4`. Empty when the section is not browned out.
 */
export function brownoutNotices(
  brownout: boolean,
  over: readonly string[],
  feeds: readonly FeedInfo[],
  readouts: ReadonlyMap<string, FeedReadout>,
): string[] {
  if (!brownout) return [];
  const notices: string[] = [];
  for (const feed of feeds) {
    if (!over.includes(feed.id)) continue;
    const readout = readouts.get(feed.id);
    if (!readout) continue;
    notices.push(`Too much load on ${feed.name}: ${loadOfText(readout.load, readout.capacity)}`);
  }
  return notices;
}

export interface TargetRow {
  id: string;
  lit: boolean;
  text: string;
}

/**
 * One row per target lamp. A lamp counts as lit only when it is lit and the section is not browned out.
 * The name is the lamp's generic building name when `names` has it (084 A2, from buildingNames), else its place name.
 */
export function targetRows(
  targets: readonly string[],
  lit: ReadonlySet<string>,
  brownout: boolean,
  names?: ReadonlyMap<string, string>,
): TargetRow[] {
  return targets.map((id) => {
    const on = lit.has(id) && !brownout;
    return { id, lit: on, text: `${names?.get(id) ?? placeName(id)}: ${on ? "lit" : "dark"}` };
  });
}

/** A Goal list longer than this lays out in two columns (ticket 027 C). */
export const MANY_TARGETS = 6;

/** True when the list has more entries than fit one column (ticket 027 C): the `.targets` element gets class `many`. */
export function targetsAreMany(count: number): boolean {
  return count > MANY_TARGETS;
}

/** True for the key that shows a focused list entry's lamp on the map (ticket 027 C). Enter only. */
export function isShowKey(key: string): boolean {
  return key === "Enter";
}

/** True when the list entry for `rowId` is the one picked out (ticket 024 B). With nothing picked out, no row is. */
export function isHighlighted(rowId: string, highlight: string | null): boolean {
  return highlight !== null && rowId === highlight;
}

/**
 * The lamp the pointer picks out on the map (ticket 024 B, extended by 026 B). `hit` is what `hitTest` finds under
 * the pointer (a node or line id, or null); `lampIds` is the open puzzle's lamp node ids; `placeLamp` is the lamp
 * whose place is under the pointer (`placeAt`), or null.
 *
 * - Over a lamp (a street light or any other lamp, target or not): that lamp, even if `placeLamp` names another.
 * - Over any other circuit element (switch, breaker, fusebox, junction, feed, battery, wire): null.
 * - Over nothing: `placeLamp`, the place under the pointer, as before.
 */
export function placeHighlight(
  hit: string | null,
  lampIds: ReadonlySet<string>,
  placeLamp: string | null,
): string | null {
  if (hit !== null) return lampIds.has(hit) ? hit : null;
  return placeLamp;
}

/** A rectangle in the same space as the pointer and the box. */
export interface Rect {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** True when a box of `box` size at `at` shares any area with `r`. Touching edges do not count. */
function overlapsRect(at: { left: number; top: number }, box: { width: number; height: number }, r: Rect): boolean {
  return at.left < r.left + r.width && at.left + box.width > r.left && at.top < r.top + r.height && at.top + box.height > r.top;
}

/** Grid step, in px, for the search for a free spot when the box must dodge several rectangles (ticket 030). */
const FREE_SPOT_STEP = 4;

/** True when `avoid` is a list of rectangles rather than one (ticket 030). */
function isRectList(avoid: Rect | readonly Rect[]): avoid is readonly Rect[] {
  return Array.isArray(avoid);
}

/** The values from `from` to `to` in steps of `step`, always ending on `to`. */
function steps(from: number, to: number, step: number): number[] {
  const out: number[] = [];
  for (let v = from; v < to; v += step) out.push(v);
  out.push(to);
  return out;
}

/**
 * Where to put a box of `box` size beside the pointer, relative to the overlay `bounds`.
 * The box sits `offset` to the right and below the pointer, and is pulled back so it stays
 * `margin` inside the bounds. Coordinates are in the same space as `pointer` (both viewport or both local).
 *
 * With `avoid` (the inventory panel, ticket 021): if the below-right spot would overlap it, the box goes
 * above the pointer; if that overlaps too, it goes to the right of `avoid`. Without `avoid` the result is
 * the below-right spot, as before.
 *
 * `avoid` may also be a list (ticket 030: the inventory, the sound dock, the open popover). The order is the
 * same: below-right, then above, then beside the obstacle the above spot hit. If that overlaps too, the free
 * spot nearest the below-right spot wins, and if there is none, the beside spot.
 */
export function promptPosition(
  pointer: { x: number; y: number },
  bounds: { width: number; height: number },
  box: { width: number; height: number },
  offset = 16,
  margin = 8,
  avoid?: Rect | readonly Rect[],
): { left: number; top: number } {
  const maxLeft = Math.max(margin, bounds.width - box.width - margin);
  const maxTop = Math.max(margin, bounds.height - box.height - margin);
  const clampLeft = (x: number): number => Math.min(Math.max(margin, x), maxLeft);
  const clampTop = (y: number): number => Math.min(Math.max(margin, y), maxTop);
  const below = { left: clampLeft(pointer.x + offset), top: clampTop(pointer.y + offset) };
  if (avoid === undefined) return below;
  if (!isRectList(avoid)) {
    if (!overlapsRect(below, box, avoid)) return below;
    const above = { left: below.left, top: clampTop(pointer.y - offset - box.height) };
    if (!overlapsRect(above, box, avoid)) return above;
    return { left: clampLeft(avoid.left + avoid.width + margin), top: below.top };
  }

  const hits = (at: { left: number; top: number }): Rect[] => avoid.filter((r) => overlapsRect(at, box, r));
  if (hits(below).length === 0) return below;
  const above = { left: below.left, top: clampTop(pointer.y - offset - box.height) };
  const hitAbove = hits(above);
  if (hitAbove.length === 0) return above;
  const first = hitAbove[0] as Rect;
  const beside = { left: clampLeft(first.left + first.width + margin), top: below.top };
  if (hits(beside).length === 0) return beside;

  let best: { left: number; top: number } | null = null;
  let bestDistance = Infinity;
  for (const top of steps(margin, maxTop, FREE_SPOT_STEP)) {
    for (const left of steps(margin, maxLeft, FREE_SPOT_STEP)) {
      const at = { left, top };
      if (hits(at).length > 0) continue;
      const distance = (left - below.left) ** 2 + (top - below.top) ** 2;
      if (distance < bestDistance) {
        best = at;
        bestDistance = distance;
      }
    }
  }
  return best ?? beside;
}

/** The inventory's icon viewBox and size (ticket 021). The SVG is built from PART_ICON_SVG. */
export const PART_ICON_VIEWBOX = "0 0 24 24";
export const PART_ICON_SIZE = 26;

/** Josh's approved icon markup (children of a 24×24 <svg>), verbatim from ticket 021. */
export const PART_ICON_SVG: Record<Part, string> = {
  bulb:
    '<path d="M9 17.5h6M10 20.5h4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M8.6 14.6A6 6 0 1 1 15.4 14.6C14.6 15.3 14.4 16 14.4 17.5H9.6C9.6 16 9.4 15.3 8.6 14.6Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M10.5 17.5V12.2L12 10.8L13.5 12.2V17.5" fill="none" stroke="#f2b84b" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
  fuse:
    '<path d="M12 1.8V4.5M12 19.5V22.2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><rect x="8.2" y="4.5" width="7.6" height="15" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M8.2 7.6H15.8M8.2 16.4H15.8" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12 7.6V9.4L10.3 10.9L13.7 13.1L12 14.6V16.4" fill="none" stroke="#f2b84b" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
  wire:
    '<circle cx="12" cy="3.8" r="1.9" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="12" cy="20.2" r="1.9" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12 5.7V7.6C7.2 8.6 7.2 11.4 12 12C16.8 12.6 16.8 15.4 12 16.4V18.3" fill="none" stroke="#f2b84b" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
};

/**
 * "Battery: 4 s" for the lowest charge among released batteries, rounded up to whole seconds.
 * Null when no battery is released, so the countdown is hidden.
 */
export function batteryCountdown(state: {
  batteries: ReadonlyMap<string, { charge: number; released: boolean }>;
}): string | null {
  let lowest: number | null = null;
  for (const battery of state.batteries.values()) {
    if (!battery.released) continue;
    if (lowest === null || battery.charge < lowest) lowest = battery.charge;
  }
  return lowest === null ? null : `Battery: ${Math.ceil(lowest)} s`;
}

/**
 * Whether the player may leave the play for the screens (Stage Select and Quit, 093 U2). Not while the Relight runs: it cannot be
 * interrupted. Allowed before the Relight starts, on the win splash, and after a Reset (which takes the Relight back).
 */
export function canLeave(relightStarted: boolean, winShown: boolean): boolean {
  return !relightStarted || winShown;
}

/**
 * Whether the stage gate (ticket 086) applies. A non-dev build (the itch build) is gated unless the address has `stages=all` (Q2).
 * A dev build is open unless the address has `stages=locked`, so the locks can be seen in `npm run dev`. Pure.
 */
export function stagesGated(search: string, dev: boolean): boolean {
  const stages = new URLSearchParams(search).get("stages");
  return dev ? stages === "locked" : stages !== "all";
}

// ---- event notices: short text lines near the top of the map, each fading after a few seconds ----

/** How long a notice stays on screen, and how much of that is the fade out. */
export const NOTICE_LIFETIME_MS = 4000;
export const NOTICE_FADE_MS = 1000;
/** Most notices shown at once; the oldest is dropped first. */
export const NOTICE_MAX = 4;

/** The events the notice strip reacts to, as plain data. */
export type NoticeEvent =
  | { kind: "fuse:blown"; load: number; rating: number }
  | { kind: "grid:brownout"; brownout: boolean; load: number; capacity: number }
  | { kind: "battery:flat"; stopped: boolean }
  /** A click that the play log recorded as a refused throw of `entry`; `relays` are the relay switch ids of the map. */
  | { kind: "relay-refused"; entry: LogEntry; relays: ReadonlySet<string> }
  /** A click that the play log recorded as a repair refused for parts (`entry` carries `needs`). */
  | { kind: "repair-refused"; entry: LogEntry };

/** The notice text for an event, or null when it should not show one. Text, never colour alone. */
export function noticeFor(event: NoticeEvent): string | null {
  switch (event.kind) {
    case "fuse:blown":
      return `Too much load for that fuse: ${loadOfText(event.load, event.rating)}`;
    case "grid:brownout":
      return event.brownout ? `Too much load: ${loadOfText(event.load, event.capacity)}` : null;
    case "battery:flat":
      return event.stopped ? null : "Battery flat";
    case "relay-refused": {
      const { entry, relays } = event;
      const refused = entry.kind === "throw-switch" && !entry.ok && entry.target !== undefined && relays.has(entry.target);
      return refused ? "No power at that relay" : null;
    }
    case "repair-refused": {
      const { entry } = event;
      const needs = entry.kind === "repair-refused" && entry.reason === "needs-parts" ? entry.needs : undefined;
      if (!needs || !(PART_ORDER as readonly string[]).includes(needs.part)) return null;
      const words = PART_WORDS[needs.part as Part];
      return `Needs ${needs.count} ${needs.count === 1 ? words.one : words.many}; you have ${needs.have}.`;
    }
  }
}

/** Opacity of a notice `ageMs` old: full until the fade starts, then linear down to 0 at the lifetime. */
export function noticeOpacity(ageMs: number): number {
  if (ageMs >= NOTICE_LIFETIME_MS) return 0;
  const fadeStart = NOTICE_LIFETIME_MS - NOTICE_FADE_MS;
  if (ageMs <= fadeStart) return 1;
  return (NOTICE_LIFETIME_MS - ageMs) / NOTICE_FADE_MS;
}

/** The notices still on screen at `nowMs`: not past their lifetime, and at most `max` (the newest). Keeps input order. */
export function liveNotices<T extends { born: number }>(notices: readonly T[], nowMs: number, max = NOTICE_MAX): T[] {
  const alive = notices.filter((n) => nowMs - n.born < NOTICE_LIFETIME_MS);
  return alive.length > max ? alive.slice(alive.length - max) : alive;
}

// ---- sound controls (ticket 019 B) ----

/** The slice of localStorage the prefs use. Any Storage fits; tests pass a plain object. */
export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

/** A finite volume clamped to 0..1. NaN (not a number at all) gives the default volume. */
export function clampVolume(volume: number): number {
  if (Number.isNaN(volume)) return DEFAULT_AUDIO_PREFS.volume;
  return Math.min(1, Math.max(0, volume));
}

/**
 * Parses the raw localStorage string under AUDIO_PREFS_KEY. Missing, junk JSON, a wrong shape, a
 * non-boolean `muted` or a volume outside 0..1 all give DEFAULT_AUDIO_PREFS. Never throws.
 */
export function parseAudioPrefs(raw: string | null | undefined): AudioPrefs {
  const fallback: AudioPrefs = { muted: DEFAULT_AUDIO_PREFS.muted, volume: DEFAULT_AUDIO_PREFS.volume };
  if (typeof raw !== "string") return fallback;
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return fallback;
  }
  if (typeof data !== "object" || data === null) return fallback;
  const { muted, volume } = data as { muted?: unknown; volume?: unknown };
  if (typeof muted !== "boolean") return fallback;
  if (typeof volume !== "number" || !Number.isFinite(volume) || volume < 0 || volume > 1) return fallback;
  return { muted, volume };
}

/** The string written under AUDIO_PREFS_KEY. */
export function serializeAudioPrefs(prefs: AudioPrefs): string {
  return JSON.stringify({ muted: prefs.muted, volume: prefs.volume });
}

/** Reads the saved prefs. No storage, or storage that throws, gives the defaults. */
export function readAudioPrefs(storage: StorageLike | null | undefined): AudioPrefs {
  if (!storage) return parseAudioPrefs(null);
  try {
    return parseAudioPrefs(storage.getItem(AUDIO_PREFS_KEY));
  } catch {
    return parseAudioPrefs(null);
  }
}

/** Writes the prefs. Returns false (and does not throw) when storage is missing or refuses the write. */
export function writeAudioPrefs(storage: StorageLike | null | undefined, prefs: AudioPrefs): boolean {
  if (!storage) return false;
  try {
    storage.setItem(AUDIO_PREFS_KEY, serializeAudioPrefs(prefs));
    return true;
  } catch {
    return false;
  }
}

/** The mute button's text: it names the state. "Sound on" while audible, "Sound off" while muted. */
export function soundToggleLabel(muted: boolean): string {
  return muted ? "Sound off" : "Sound on";
}

/** The volume slider's position (0..100) for a volume (0..1). */
export function volumeToSlider(volume: number): number {
  return Math.round(clampVolume(volume) * 100);
}

/** The volume (0..1) for a slider value. A value that is not a number leaves nothing to set: null. */
export function sliderToVolume(value: string | number): number | null {
  if (value === "") return null;
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n)) return null;
  return clampVolume(n / 100);
}

// ---- win splash (ticket 020 B) ----

/** Seconds between the Relight's end and the win splash. */
export const WIN_SPLASH_DELAY = 0.4;

/**
 * `m:ss.s` for a play time in seconds. Rounded to tenths first, so 59.96 reads `1:00.0`. Minutes are not
 * capped (`62:05.4`). NaN, negative and infinite values read as `0:00.0`.
 */
export function formatTime(seconds: number): string {
  const safe = Number.isFinite(seconds) && seconds > 0 ? seconds : 0;
  const tenths = Math.round(safe * 10);
  const minutes = Math.floor(tenths / 600);
  const rest = tenths - minutes * 600;
  const whole = Math.floor(rest / 10);
  return `${minutes}:${String(whole).padStart(2, "0")}.${rest % 10}`;
}

/**
 * The map after `currentKey` in the same group (open or locked), in picker order. Null at the end of that
 * group, for an unknown key, or for an empty list. Locked maps never lead into the open ones.
 */
export function nextMap<T extends { id: string; locked: boolean }>(list: readonly T[], currentKey: string): T | null {
  const at = list.findIndex((m) => m.id === currentKey);
  const current = at < 0 ? undefined : list[at];
  if (!current) return null;
  for (let i = at + 1; i < list.length; i++) {
    const candidate = list[i];
    if (candidate && candidate.locked === current.locked) return candidate;
  }
  return null;
}

/** The splash's result line: `Lit in 0:42.3 · 7 moves`, or `· 1 move` for one. */
export function winLine(seconds: number, moves: number): string {
  return `Lit in ${formatTime(seconds)} · ${moves} ${moves === 1 ? "move" : "moves"}`;
}

/** True once the Relight has run WIN_SPLASH_DELAY past its end. `relightT` is null before the Relight starts. */
export function splashDue(relightT: number | null, duration: number): boolean {
  return relightT !== null && relightT >= duration + WIN_SPLASH_DELAY;
}

// ---- the screens (ticket 081 T3) ----

/** The splash's word (T3 criterion 1). */
export const SPLASH_WORD = "Uronacid";
/** The title's name (T-Q1). */
export const TITLE_NAME = "Rest: Circuits";
/** The exit screen's line (T-Q2). */
export const EXIT_LINE = "Rest: Circuits is closed. You can close this tab.";
/** The splash holds `hold_s`, then fades out over `fade_s` once the backdrop's models are in (T3 criterion 1). */
export const SPLASH = { hold_s: 2.5, fade_s: 1.0 } as const;

/** `splash` shows the screens; `play` opens the page as today (T3 criterion 6). */
export type StartScreen = "splash" | "play";

/** The dev addresses (`puzzle`, `city`, `title`, `assets`). Any of them skips the screens in a dev build (T-Q5). */
const DEV_ROUTE_PARAMS = ["puzzle", "city", "title", "assets"] as const;

/** The screen a page address opens on. A plain address is the splash; a dev address, in a dev build, plays straight away. Pure. */
export function startScreen(search: string, dev: boolean): StartScreen {
  if (!dev) return "splash";
  const params = new URLSearchParams(search);
  return DEV_ROUTE_PARAMS.some((key) => params.has(key)) ? "play" : "splash";
}

/** One piece of a credit line: plain text, or a link (its text and where it opens). */
export interface CreditPiece {
  text: string;
  href?: string;
}

/**
 * The music credit's lines (ticket 095 U): `Music: "Ambient Space" by Noles, CC BY 4.0` and `"Orbit" by Florian Stracker`. The
 * first line carries the "Music: " prefix; the work's name links to its page, and the licence (when the credit names one) follows
 * as ", " and a link. Every word and link comes from `credits`.
 */
export function creditLines(credits: readonly MusicCredit[]): CreditPiece[][] {
  return credits.map((c, i) => {
    const pieces: CreditPiece[] = [];
    if (i === 0) pieces.push({ text: "Music: " });
    pieces.push({ text: `"${c.work}"`, href: c.url });
    pieces.push({ text: ` by ${c.author}` });
    if (c.licence) pieces.push({ text: ", " }, { text: c.licence.name, href: c.licence.url });
    return pieces;
  });
}
