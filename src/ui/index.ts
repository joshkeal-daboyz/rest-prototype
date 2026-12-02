/**
 * The HTML overlay over the map canvas. It renders the state it is given and forwards clicks on its
 * own buttons. It computes no game rules: numbers and booleans come from the grid, the
 * prompt from the play layer.
 */

import { MOON_BRIGHTNESS, RENDER_TEST_OFF, type AudioControl, type CityDrawTest, type FeedInfo, type FrameDetails, type MoonPercent, type Part, type RenderTest } from "../core";
import type { Grid } from "../grid";
import type { MapPlay } from "../play";
import {
  ACTION_ICON_SVG,
  CONTROL_ACTIONS,
  CONTROL_ICON_VIEWBOX,
  escapeTarget,
  type PopoverEvent,
  SETTINGS_ICON_SVG,
  soundPopover,
  splashCeiling,
} from "./controls";
import {
  BOLT_ICON_SVG,
  BOLT_ICON_VIEWBOX,
  batteryCountdown,
  bannerText,
  capacityRows,
  inventoryRows,
  isHighlighted,
  isShowKey,
  liveNotices,
  canLeave,
  noticeOpacity,
  PART_ICON_SIZE,
  PART_ICON_SVG,
  PART_ICON_VIEWBOX,
  partsSummary,
  promptPosition,
  promptToShow,
  readAudioPrefs,
  sliderToVolume,
  soundToggleLabel,
  targetRows,
  targetsAreMany,
  volumeToSlider,
  winLine,
  writeAudioPrefs,
  type Rect,
  type StorageLike,
} from "./logic";
import { capacityRowsKey, setAttr, setClass, setProp, setText, targetRowsKey } from "./frame";
import { titleCase } from "./progress";
import {
  frameDetailsText,
  frameRateText,
  graphicsOptions,
  GRAPHICS_NOTE,
  readFrameDetailsShown,
  readFrameRateShown,
  readQuality,
  writeFrameDetailsShown,
  sliderToMoon,
  writeFrameRateShown,
  writeMoonBrightness,
  writeQuality,
} from "./quality";
import type { QualityTier } from "../core";
import { partsAnchor as anchorOfParts, type CalloutAnchor } from "./onboarding";

/** Ticket 100: the room (px) a name needs beyond the short form before the title shows the name at all, ellipsised. */
const NAME_ROOM = 60;

export interface UIDeps {
  grid: Grid;
  play: MapPlay;
  /** Stage Select (093 U2): the play leaves for the main menu. Refused while the Relight runs (canLeave); main.ts checks again. */
  onStageSelect(): void;
  /** Quit (093 U2): the play leaves for the goodbye line. Refused in the same way as Stage Select. */
  onQuit(): void;
  /** The map's feeds in file order (puzzleFeeds). One feed, or none: the single capacity row. Two or more: one row per feed. */
  feeds?: readonly FeedInfo[];
  /** The stage title (ticket 100), e.g. "7 : The long way": text in the top row, between the two HUD columns. Absent: nothing is drawn. */
  title?: string;
  /** The title's short form, "7": used when the room between the columns holds it but not a little of the name (ticket 100). */
  titleShort?: string;
  /** The session's sound (src/audio's engine). Without it no sound control is drawn. */
  audio?: AudioControl;
  /**
   * The Graphics row in the sound popover (084 F3); without it the row is not drawn. `auto` is the tier Auto would choose with no saved
   * setting (main.ts works it out from render3d's chooseQuality, since the ui never imports render3d). `onChange` runs after a new choice
   * is saved; main.ts reloads the page, because antialias is fixed when the context is made.
   */
  graphics?: { auto: QualityTier; onChange(): void } | undefined;
  /**
   * The performance test's switches (090 D2) as the view has them now; a new stage passes the current test, so the rows match the view. Absent
   * means the game as it is (RENDER_TEST_OFF).
   */
  renderTest?: RenderTest;
  /**
   * The performance test rows (090 D2) are drawn only when this is given. Called with the whole test each time a row is pressed; main.ts
   * passes it to the view live. Hiding the rows (unticking "Show frame rate" or "Show details") calls it with RENDER_TEST_OFF.
   */
  onRenderTest?(test: RenderTest): void;
  /**
   * A Goal entry was hovered or focused (ticket 024 B): its lamp id, or null when it was left.
   * main.ts carries the highlight to the map and calls ui.highlight back.
   */
  onHighlight?(lampId: string | null): void;
  /**
   * A Goal entry was clicked, or Enter was pressed on it (ticket 027 C): its lamp id. main.ts centres
   * the map on that lamp. The list does not draw the map; it only asks.
   */
  onShow?(lampId: string): void;
  /**
   * The open map's generic building names (084 A2, buildingNames in src/core/words.ts): lamp id to `Building N`.
   * The Goal list reads these; a lamp not in it reads its place name.
   */
  names?: ReadonlyMap<string, string>;
  /**
   * "Show Tips/Tutorials" (093 U3): the saved choice, and the handler main.ts calls when it changes (main.ts saves it and acts on it). The row is
   * drawn only when this is given.
   */
  tips?: { on: boolean; onChange(on: boolean): void };
  /**
   * "Show load numbers (V)" (093 U4): whether the numbers are on now, and the handler main.ts calls when the box changes (it shows or hides them, as V
   * does). The choice is not saved; each stage starts with the numbers on. The row is drawn only when this is given.
   */
  loadNumbers?: { on: boolean; onChange(on: boolean): void };
  /**
   * The night brightness (ticket 092): the page's saved percent, and the handler main.ts calls with a new one, which it applies to the
   * city view at once (no reload). Absent: no Brightness row is drawn. The ui saves the choice itself.
   */
  moon?: { percent: MoonPercent; onChange(percent: MoonPercent): void };
}

/** What the win splash shows. All of it is plain data from the play layer. */
export interface WinSplash {
  /** The map's display name, e.g. "01 · First light". */
  name: string;
  /** view().elapsed at the win. */
  seconds: number;
  /** grid.state().actions at the win. */
  moves: number;
  /** The next map in stage order, or null on the last one. */
  next: { id: string; name: string } | null;
  onNext(): void;
}

export interface UI {
  update(): void;
  /** Shows a short text notice at the top of the map. It fades after a few seconds. */
  notify(text: string): void;
  /** Shows the win splash below the HUD. Not modal: the HUD stays usable. */
  showWin(win: WinSplash): void;
  /** Hides the win splash. The lit map stays as it is. */
  hideWin(): void;
  /** Picks out the list entry for this lamp id (ticket 024 B), or none for null. The map's place is main.ts's job. */
  highlight(lampId: string | null): void;
  /** Says whether the load numbers are shown (ticket 081 V4; 093 U4 moved the line into the gear's checkbox). V and the checkbox call it, so they stay in step. */
  showLoadNumbers(on: boolean): void;
  /** The frames per second for the "Show frame rate" readout (084 F3). Drawn only while the option is on; main.ts calls it twice a second. */
  setFrameRate(fps: number): void;
  /**
   * The two-line detailed readout (090 D2) while "Show details" is on, else the plain fps. Null: the plain readout. main.ts calls it with the
   * same twice-a-second timing as setFrameRate, and only while `detailsShown()`.
   */
  setFrameDetails(d: FrameDetails | null): void;
  /** True while "Show frame rate" and "Show details" are both on (090 D2). */
  detailsShown(): boolean;
  /** The parts panel as a callout anchor (084 I): its right edge, halfway up, while the player carries a part; null otherwise. Measured each call. */
  partsAnchor(): CalloutAnchor | null;
  /** Brightens the parts panel's border and rings it while its callout shows (084 I); off when `on` is false. */
  focusParts(on: boolean): void;
}

/** Styles for the Goal entries (ticket 024 B; boxed like Undo and Reset, ticket 101): focusable, and picked out by the hover edge, not a blue box. */
const TARGETS_STYLE_ID = "ui-targets-style";
const TARGETS_CSS = `
#ui .targets .target { pointer-events: auto; padding: 6px 10px; color: var(--ink); background: var(--panel); border: 1px solid var(--edge); border-radius: 6px; }
#ui .targets .target:hover, #ui .targets .target.highlight { border-color: var(--ink-dim); }
#ui .targets .target:focus-visible { outline: 3px solid var(--focus); outline-offset: 2px; }
`;

function ensureTargetsStyle(): void {
  if (document.getElementById(TARGETS_STYLE_ID)) return;
  const style = el("style");
  style.id = TARGETS_STYLE_ID;
  style.textContent = TARGETS_CSS;
  document.head.append(style);
}

/** Styles for the parts inventory (ticket 021): a small panel fixed bottom-left, one column of icon and count. */
const INVENTORY_STYLE_ID = "ui-inventory-style";
const INVENTORY_CSS = `
/* Ticket 101: the parts on hand have no box; the text and icons get a shadow so they read over the city. Padding keeps the measured size. */
.inventory { position: absolute; left: 14px; bottom: 14px; box-sizing: border-box; display: grid; grid-template-columns: 26px 3ch; grid-auto-rows: 32px; column-gap: 4px; row-gap: 2px; align-items: center; color: var(--ink); text-shadow: 0 1px 8px rgba(0, 0, 0, 0.9), 0 0 2px rgba(0, 0, 0, 0.8); padding: 8px 10px; }
.inventory .row { display: grid; grid-column: 1 / -1; grid-template-columns: subgrid; align-items: center; height: 32px; }
.inventory .row.empty { opacity: 0.4; }
/* Ticket 101: a power source row is a bolt in its source's colour, then the words. */
.readout.capacity { display: flex; align-items: center; gap: 6px; }
.readout .bolt { display: block; width: 15px; height: 15px; flex: none; }
.inventory .icon { display: block; width: 26px; height: 26px; filter: drop-shadow(0 1px 4px rgba(0, 0, 0, 0.9)); }
.inventory .count { text-align: right; font-variant-numeric: tabular-nums; }
.inventory.focus-parts { outline: 2px solid var(--focus); outline-offset: 2px; }
`;

function ensureInventoryStyle(): void {
  if (document.getElementById(INVENTORY_STYLE_ID)) return;
  const style = el("style");
  style.id = INVENTORY_STYLE_ID;
  style.textContent = INVENTORY_CSS;
  document.head.append(style);
}

const SVG_NS = "http://www.w3.org/2000/svg";

/** The lightning bolt beside a power source row (ticket 101): a 15 px SVG in the source's colour, hidden from assistive tech. */
function boltIcon(colour: string): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", BOLT_ICON_VIEWBOX);
  svg.setAttribute("width", "15");
  svg.setAttribute("height", "15");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  svg.setAttribute("class", "bolt");
  // Set on the icon itself, so a browned-out row's red text does not recolour its bolt.
  svg.style.color = colour;
  svg.innerHTML = BOLT_ICON_SVG;
  return svg;
}

/** A part's approved icon: a 24×24 inline SVG from fixed strings (PART_ICON_SVG), hidden from assistive tech. */
function partIcon(kind: Part): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", PART_ICON_VIEWBOX);
  svg.setAttribute("width", String(PART_ICON_SIZE));
  svg.setAttribute("height", String(PART_ICON_SIZE));
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  svg.setAttribute("class", "icon");
  svg.innerHTML = PART_ICON_SVG[kind];
  return svg;
}

/** A control icon (ticket 030): a 24×24 inline SVG of fixed markup, hidden from assistive tech. */
function controlIcon(markup: string, className: string, size: number): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", CONTROL_ICON_VIEWBOX);
  svg.setAttribute("width", String(size));
  svg.setAttribute("height", String(size));
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  svg.setAttribute("class", className);
  svg.innerHTML = markup;
  return svg;
}

/** Styles for the notice strip, added once to the document head (index.html holds the rest). */
const NOTICE_STYLE_ID = "ui-notice-style";
const NOTICE_CSS = `
.notices { position: absolute; left: 50%; transform: translateX(-50%); display: flex; flex-direction: column; align-items: center; gap: 6px; max-width: min(420px, calc(100% - 32px)); pointer-events: none; }
.notice { background: var(--panel); border: 1px solid var(--alarm); color: var(--ink); border-radius: 8px; padding: 6px 12px; text-align: center; }
`;

function ensureNoticeStyle(): void {
  if (document.getElementById(NOTICE_STYLE_ID)) return;
  const style = el("style");
  style.id = NOTICE_STYLE_ID;
  style.textContent = NOTICE_CSS;
  document.head.append(style);
}

/** Styles for the win splash (ticket 020 B). Only the splash takes the pointer; the overlay stays click-through. */
const SPLASH_STYLE_ID = "ui-splash-style";
const SPLASH_CSS = `
.splash { position: absolute; left: 50%; top: 0; transform: translateX(-50%); width: min(360px, calc(100% - 32px)); box-sizing: border-box; background: var(--panel); border: 1px solid var(--lit); color: var(--ink); border-radius: 8px; padding: 14px 16px; text-align: center; pointer-events: auto; }
.splash h2 { margin: 0 0 6px; font-size: 17px; color: var(--lit); }
.splash p { margin: 0 0 12px; }
.splash-actions { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
.splash button.primary { border-color: var(--lit); font-weight: 600; }
.splash-sub { display: block; font-size: 12px; font-weight: 400; color: var(--ink-dim); }
`;

function ensureSplashStyle(): void {
  if (document.getElementById(SPLASH_STYLE_ID)) return;
  const style = el("style");
  style.id = SPLASH_STYLE_ID;
  style.textContent = SPLASH_CSS;
  document.head.append(style);
}

/** Esc listener for the splash, removed when it hides and when the map is switched. */
let removeSplashKey: (() => void) | null = null;

/**
 * Styles for the action buttons and the sound controls (tickets 019 B, 030). The speaker dock and the popover
 * take the inventory panel's look. The `#ui` prefix beats the global `#ui button` padding and border.
 * At 600 px and below the action buttons are 40 px squares, icon only; their labels stay for screen readers.
 */
const SOUND_STYLE_ID = "ui-sound-style";
const SOUND_CSS = `
#ui .action { position: relative; display: inline-flex; align-items: center; gap: 6px; }
#ui .action-icon { display: block; width: 18px; height: 18px; flex: none; }
.leave-row { display: flex; gap: 6px; }
#ui .leave-button { flex: 1; min-width: 0; margin: 0; padding: 6px 8px; font-size: 13px; border: 1px solid #2a3644; background: transparent; color: var(--ink); }
#ui .leave-button:disabled { opacity: 0.5; }
#ui .leave-button:focus-visible { outline: 3px solid var(--focus); outline-offset: 2px; }
/* Ticket 101: the gear is one box, the same as Undo and Reset; the dock is only its 40 px square and carries the popover. */
.sound-dock { position: absolute; right: 14px; bottom: 14px; box-sizing: border-box; width: 40px; height: 40px; color: var(--ink); pointer-events: auto; }
#ui .sound-dock .speaker { display: flex; align-items: center; justify-content: center; box-sizing: border-box; width: 100%; height: 100%; margin: 0; padding: 0; border: 1px solid var(--edge); border-radius: 6px; background: var(--panel); color: var(--ink); }
#ui .sound-dock .speaker:hover { border-color: var(--ink-dim); }
.speaker .icon { display: block; width: 26px; height: 26px; }
.sound-popover { position: absolute; right: 0; bottom: 48px; box-sizing: border-box; width: 200px; display: flex; flex-direction: column; gap: 10px; padding: 10px 12px; color: var(--ink); background: #141b24; border: 0.5px solid #2a3644; border-radius: 10px; }
#ui .sound-popover[hidden] { display: none; }
#ui .sound-toggle { width: 100%; margin: 0; }
#ui .sound-toggle.muted { color: var(--ink-dim); text-decoration: line-through; }
.volume { display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--ink-dim); }
.volume input { flex: 1; min-width: 0; margin: 0; pointer-events: auto; }
#ui input[type="range"]:focus-visible { outline: 3px solid var(--focus); outline-offset: 2px; }
.graphics { display: flex; flex-direction: column; gap: 6px; font-size: 13px; color: var(--ink-dim); }
.graphics-options { display: flex; gap: 6px; }
/* Four choices in the 200 px popover: a 2 x 2 grid, and a label that is too long for its cell wraps inside it (never clipped). */
#ui .graphics .graphics-options { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
#ui .graphics-option { flex: 1; min-width: 0; margin: 0; padding: 4px 6px; font-size: 13px; line-height: 1.2; overflow-wrap: anywhere; border: 1px solid #2a3644; background: transparent; color: var(--ink); }
#ui .graphics-option.on { border: 2px solid var(--ink); font-weight: 700; }
#ui .graphics-option:focus-visible { outline: 3px solid var(--focus); outline-offset: 2px; }
.graphics-note { margin: 0; font-size: 12px; }
.frame-toggle { display: flex; align-items: center; gap: 6px; font-size: 13px; color: var(--ink-dim); }
.frame-toggle input { margin: 0; }
.frame-rate { position: absolute; right: 62px; bottom: 24px; padding: 2px 6px; font-size: 13px; color: var(--ink-dim); background: #141b24; border-radius: 6px; pointer-events: none; white-space: pre-line; max-width: 60vw; }
#ui .frame-rate[hidden] { display: none; }
#ui .details-toggle[hidden], #ui .perf-test[hidden] { display: none; }
.perf-test { display: flex; flex-direction: column; gap: 6px; font-size: 13px; color: var(--ink-dim); }
.perf-test-label { font-weight: 600; }
.perf-row { display: flex; flex-direction: column; gap: 4px; }
.perf-row-label { font-size: 12px; }
@media (max-width: 600px) {
  #ui .action { width: 40px; height: 40px; padding: 0; justify-content: center; gap: 0; }
  #ui .action-label { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }
}
`;

function ensureSoundStyle(): void {
  if (document.getElementById(SOUND_STYLE_ID)) return;
  const style = el("style");
  style.id = SOUND_STYLE_ID;
  style.textContent = SOUND_CSS;
  document.head.append(style);
}

/** localStorage, or null where the browser refuses it (sandboxed frames, some private modes). */
function browserStorage(): Storage | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
}

/**
 * Applies the saved mute and volume to `audio`. Called once at startup, not per map: the engine is
 * shared, so a map switch keeps whatever the player set. With no storage the defaults stand.
 */
export function restoreAudio(audio: AudioControl): void {
  const prefs = readAudioPrefs(browserStorage());
  audio.setMuted(prefs.muted);
  audio.setVolume(prefs.volume);
}

/** The popover's id, named by the speaker's aria-controls. */
const SOUND_POPOVER_ID = "sound-popover";

interface SoundControls {
  /** The speaker and, after it, the popover. Appended to #ui after the splash so the popover draws on top. */
  dock: HTMLElement;
  popover: HTMLElement;
  render(): void;
  /** True while the popover is open. */
  isOpen(): boolean;
  /** True while "Show frame rate" and "Show details" are both on: the two-line readout is wanted. */
  detailsShown(): boolean;
  /** Ticks or unticks "Show load numbers (V)" (093 U4). */
  setLoadNumbers(on: boolean): void;
}

/** The gear's Stage Select and Quit (093 U2): whether they may act now, and what they do. */
interface LeaveControls {
  allowed(): boolean;
  onStageSelect(): void;
  onQuit(): void;
}

/** Pointer and key listeners on the document for the sound popover, removed when the map is switched. */
let removeSoundListeners: (() => void) | null = null;

/**
 * The settings gear (tickets 030, 087): a button in the bottom-right corner, named "Settings", and a popover above it
 * with the mute toggle, the volume slider, Graphics and the frame-rate option. The toggle shows the mute state. Both
 * drive `audio` and save its prefs on each change.
 */
function mountSound(
  audio: AudioControl,
  splashOpen: () => boolean,
  graphics: UIDeps["graphics"],
  frameReadout: HTMLElement,
  renderTest: { start: RenderTest; onChange(test: RenderTest): void } | undefined,
  moon: UIDeps["moon"],
  tipsSetting: UIDeps["tips"],
  loadSetting: UIDeps["loadNumbers"],
  leave: LeaveControls,
): SoundControls {
  ensureSoundStyle();
  const dock = el("div", "sound-dock");

  const speaker = el("button", "speaker");
  speaker.type = "button";
  speaker.setAttribute("aria-controls", SOUND_POPOVER_ID);
  speaker.setAttribute("aria-expanded", "false");
  speaker.setAttribute("aria-label", "Settings");
  speaker.title = "Settings";
  speaker.append(controlIcon(SETTINGS_ICON_SVG, "icon", 26));

  const popover = el("div", "sound-popover");
  popover.id = SOUND_POPOVER_ID;
  popover.setAttribute("role", "group");
  popover.setAttribute("aria-label", "Settings");
  popover.hidden = true;

  const toggle = el("button", "sound-toggle");
  toggle.type = "button";

  const volume = el("label", "volume", "Volume ");
  const slider = el("input");
  slider.type = "range";
  slider.min = "0";
  slider.max = "100";
  slider.step = "1";
  slider.setAttribute("aria-label", "Volume");
  volume.append(slider);

  // The Brightness row (ticket 092 U1): under Volume, drawn only when main.ts gives the page's saved percent. Arrow keys move it by the step.
  const brightness = el("label", "volume brightness", "Brightness ");
  const brightSlider = el("input");
  brightSlider.type = "range";
  brightSlider.min = String(MOON_BRIGHTNESS.min);
  brightSlider.max = String(MOON_BRIGHTNESS.max);
  brightSlider.step = String(MOON_BRIGHTNESS.step);
  brightSlider.setAttribute("aria-label", "Brightness");
  if (moon) {
    brightSlider.value = String(moon.percent);
    brightSlider.setAttribute("aria-valuetext", `${moon.percent}%`);
  }
  brightness.append(brightSlider);

  popover.append(toggle, volume);
  if (moon) popover.append(brightness);

  // "Show Tips/Tutorials" (093 U3): under Brightness and above Graphics, drawn only when main.ts gives the saved choice. Its tick is the text.
  const tipsToggle = el("label", "frame-toggle tips-toggle");
  const tipsBox = el("input");
  tipsBox.type = "checkbox";
  tipsBox.checked = tipsSetting?.on ?? true;
  tipsToggle.append(tipsBox, " Show Tips/Tutorials");
  tipsBox.addEventListener("change", () => tipsSetting?.onChange(tipsBox.checked));
  if (tipsSetting) popover.append(tipsToggle);

  // "Show load numbers (V)" (093 U4): under "Show Tips/Tutorials". V and this box do the same thing; the box is ticked while the numbers are on.
  const loadToggle = el("label", "frame-toggle load-toggle");
  const loadBox = el("input");
  loadBox.type = "checkbox";
  loadBox.checked = loadSetting?.on ?? true;
  loadToggle.append(loadBox, " Show load numbers (V)");
  loadBox.addEventListener("change", () => loadSetting?.onChange(loadBox.checked));
  if (loadSetting) popover.append(loadToggle);

  // The Graphics row (084 F3): Auto, Fast and High. The pressed one has a heavier border and bold text, as well as aria-pressed.
  // The row is drawn only when main.ts gives the page's tier. Then the frame-rate option, off by default.
  const graphicsRow = el("div", "graphics");
  graphicsRow.setAttribute("role", "group");
  graphicsRow.setAttribute("aria-label", "Graphics");
  const graphicsButtons: { value: QualityTier | null; node: HTMLButtonElement }[] = [];
  if (graphics) {
    graphicsRow.append(el("span", "graphics-label", "Graphics"));
    const options = el("div", "graphics-options");
    for (const option of graphicsOptions(graphics.auto)) {
      const button = el("button", "graphics-option", option.label);
      button.type = "button";
      button.addEventListener("click", () => chooseGraphics(option.value));
      graphicsButtons.push({ value: option.value, node: button });
      options.append(button);
    }
    graphicsRow.append(options, el("p", "graphics-note", GRAPHICS_NOTE));
  }
  const frameToggle = el("label", "frame-toggle");
  const frameBox = el("input");
  frameBox.type = "checkbox";
  frameBox.checked = readFrameRateShown(browserStorage());
  frameToggle.append(frameBox, " Show frame rate");

  // "Show details" (090 D2): under the frame rate, drawn only while that is on. Its performance test rows are drawn only while both are on.
  const detailsToggle = el("label", "frame-toggle details-toggle");
  const detailsBox = el("input");
  detailsBox.type = "checkbox";
  detailsBox.checked = readFrameDetailsShown(browserStorage());
  detailsToggle.append(detailsBox, " Show details");

  // The performance test (090 D2): City (All, Puzzle only, Off) and Overlay (On, Off). Live; the whole test goes to main.ts on each press.
  let test: RenderTest = { ...(renderTest?.start ?? RENDER_TEST_OFF) };
  const cityButtons: { value: CityDrawTest; node: HTMLButtonElement }[] = [];
  const overlayButtons: { value: boolean; node: HTMLButtonElement }[] = [];
  const testGroup = el("div", "perf-test");
  testGroup.setAttribute("role", "group");
  testGroup.setAttribute("aria-label", "Performance test");
  testGroup.append(el("span", "perf-test-label", "Performance test"));
  if (renderTest) {
    const cityOptions: [CityDrawTest, string][] = [
      ["all", "All"],
      ["puzzle", "Puzzle only"],
      ["none", "Off"],
    ];
    testGroup.append(testRow("City", cityOptions.map(([value, label]) => {
      const button = el("button", "graphics-option", label);
      button.type = "button";
      button.addEventListener("click", () => pickTest({ ...test, city: value }));
      cityButtons.push({ value, node: button });
      return button;
    })));
    const overlayOptions: [boolean, string][] = [
      [true, "On"],
      [false, "Off"],
    ];
    testGroup.append(testRow("Overlay", overlayOptions.map(([value, label]) => {
      const button = el("button", "graphics-option", label);
      button.type = "button";
      button.addEventListener("click", () => pickTest({ ...test, overlay: value }));
      overlayButtons.push({ value, node: button });
      return button;
    })));
    testGroup.append(el("p", "graphics-note", "Resets when the page reloads."));
  }

  frameBox.addEventListener("change", () => {
    writeFrameRateShown(browserStorage(), frameBox.checked);
    frameReadout.hidden = !frameBox.checked;
    leaveTestIfHidden();
  });
  detailsBox.addEventListener("change", () => {
    writeFrameDetailsShown(browserStorage(), detailsBox.checked);
    leaveTestIfHidden();
  });
  frameReadout.hidden = !frameBox.checked;
  if (graphics) popover.append(graphicsRow);
  // Stage Select and Quit (093 U2) at the bottom of the popover. Both are greyed, with a title that says why, during the Relight.
  const leaveRow = el("div", "leave-row");
  leaveRow.setAttribute("role", "group");
  leaveRow.setAttribute("aria-label", "Leave the stage");
  const stageSelectButton = el("button", "leave-button", "Stage Select");
  stageSelectButton.type = "button";
  const quitButton = el("button", "leave-button", "Quit");
  quitButton.type = "button";
  stageSelectButton.addEventListener("click", () => {
    if (leave.allowed()) leave.onStageSelect();
  });
  quitButton.addEventListener("click", () => {
    if (leave.allowed()) leave.onQuit();
  });
  leaveRow.append(stageSelectButton, quitButton);

  popover.append(frameToggle, detailsToggle, testGroup, leaveRow);
  dock.append(speaker, popover);

  /** Both boxes on: the rows show and the test is live. */
  const testShown = (): boolean => frameBox.checked && detailsBox.checked;

  /** Hiding the rows puts the view back to the game as it is, so no switch is left on out of sight. */
  function leaveTestIfHidden(): void {
    if (!testShown() && (test.city !== "all" || !test.overlay)) pickTest({ ...RENDER_TEST_OFF });
    else render();
  }

  /** A press on a row: the view gets the whole test, and the rows show it. */
  function pickTest(next: RenderTest): void {
    test = next;
    renderTest?.onChange(next);
    render();
  }

  function testRow(label: string, buttons: HTMLButtonElement[]): HTMLElement {
    const row = el("div", "perf-row");
    row.setAttribute("role", "group");
    row.setAttribute("aria-label", label);
    row.append(el("span", "perf-row-label", label));
    const options = el("div", "graphics-options");
    options.append(...buttons);
    row.append(options);
    return row;
  }

  /** Saves a new pick and asks main.ts to reload. Picking the saved choice again does nothing. */
  function chooseGraphics(value: QualityTier | null): void {
    if (!graphics || value === readQuality(browserStorage())) return;
    writeQuality(browserStorage(), value);
    graphics.onChange();
  }

  const save = (): void => {
    writeAudioPrefs(browserStorage(), { muted: audio.muted, volume: audio.volume });
  };

  toggle.addEventListener("click", () => {
    audio.setMuted(!audio.muted);
    save();
    render();
  });
  slider.addEventListener("input", () => {
    const next = sliderToVolume(slider.value);
    if (next === null) return;
    audio.setVolume(next);
    save();
  });
  // Brightness (ticket 092 U1): saved, and handed to main.ts, which applies it to the city view at once. A map switch re-mounts with the new value.
  brightSlider.addEventListener("input", () => {
    if (!moon) return;
    const next = sliderToMoon(brightSlider.value);
    if (next === null) return;
    writeMoonBrightness(browserStorage(), next);
    brightSlider.setAttribute("aria-valuetext", `${next}%`);
    moon.onChange(next);
  });

  // ---- the popover's open state (ticket 030): the reducer decides, this applies it ----
  let open = false;
  // True while a press that began inside the dock is still down: focus that leaves with no target then came from the press.
  let pressInside = false;

  /** Applies soundPopover's result. Focus moves before the popover is hidden, so the hide does not drop it to the page. */
  function dispatch(event: PopoverEvent): void {
    const next = soundPopover(open, event);
    if (next.open === open && next.focus === null) return;
    open = next.open;
    if (open) popover.hidden = false;
    if (next.focus === "toggle") toggle.focus({ preventScroll: true });
    else if (next.focus === "speaker") speaker.focus({ preventScroll: true });
    if (!open) popover.hidden = true;
    speaker.setAttribute("aria-expanded", String(open));
  }

  speaker.addEventListener("click", () => dispatch({ type: "toggle" }));
  // Focus leaving the dock closes the popover. Focus that moves to another element says where it went; focus that
  // leaves with no target (a Tab out of the page, or a click on non-focusable space) counts as inside only mid-press.
  dock.addEventListener("focusout", (event: FocusEvent) => {
    const to = event.relatedTarget;
    dispatch({ type: "focusout", inside: to instanceof Node ? dock.contains(to) : pressInside });
  });

  const onPointerDown = (event: PointerEvent): void => {
    const inside = event.target instanceof Node && dock.contains(event.target);
    pressInside = inside;
    dispatch({ type: "pointerdown", inside });
  };
  const onPointerEnd = (): void => {
    pressInside = false;
  };
  // Capture, so an open popover takes Esc before the splash's own Esc listener sees it.
  const onEscape = (event: KeyboardEvent): void => {
    if (event.key !== "Escape" || escapeTarget(open, splashOpen()) !== "popover") return;
    event.stopPropagation();
    dispatch({ type: "escape" });
  };
  document.addEventListener("pointerdown", onPointerDown);
  document.addEventListener("pointerup", onPointerEnd);
  document.addEventListener("pointercancel", onPointerEnd);
  document.addEventListener("keydown", onEscape, true);
  removeSoundListeners = () => {
    document.removeEventListener("pointerdown", onPointerDown);
    document.removeEventListener("pointerup", onPointerEnd);
    document.removeEventListener("pointercancel", onPointerEnd);
    document.removeEventListener("keydown", onEscape, true);
  };

  /** Shows the engine's state: the toggle's label and aria-pressed say whether sound is on, and the slider follows the volume. The gear does not change. */
  function render(): void {
    const toggleLabel = soundToggleLabel(audio.muted);
    setText(toggle, toggleLabel);
    setAttr(toggle, "aria-label", toggleLabel);
    setAttr(toggle, "aria-pressed", String(!audio.muted));
    setClass(toggle, "muted", audio.muted);
    setProp(slider, "value", String(volumeToSlider(audio.volume)));
    const saved = readQuality(browserStorage());
    for (const option of graphicsButtons) {
      const on = option.value === saved;
      setAttr(option.node, "aria-pressed", String(on));
      setClass(option.node, "on", on);
    }
    detailsToggle.hidden = !frameBox.checked;
    testGroup.hidden = !testShown() || !renderTest;
    const allowed = leave.allowed();
    for (const button of [stageSelectButton, quitButton]) {
      button.disabled = !allowed;
      if (allowed) button.removeAttribute("title");
      else button.title = "Wait for the Relight";
    }
    for (const option of cityButtons) {
      const on = option.value === test.city;
      setAttr(option.node, "aria-pressed", String(on));
      setClass(option.node, "on", on);
    }
    for (const option of overlayButtons) {
      const on = option.value === test.overlay;
      setAttr(option.node, "aria-pressed", String(on));
      setClass(option.node, "on", on);
    }
  }
  render();
  return {
    dock,
    popover,
    render,
    isOpen: () => open,
    detailsShown: testShown,
    setLoadNumbers(on: boolean): void {
      loadBox.checked = on;
    },
  };
}

interface Notice {
  born: number;
  node: HTMLElement;
  opacity: number;
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className?: string, text?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/** Pointer listeners from the previous mount, removed when the map is switched. */
let removePointerListeners: (() => void) | null = null;

export function mountUI(root: HTMLElement, deps: UIDeps): UI {
  removePointerListeners?.();
  removePointerListeners = null;
  removeSplashKey?.();
  removeSplashKey = null;
  removeSoundListeners?.();
  removeSoundListeners = null;
  root.textContent = "";
  root.classList.add("ui");

  // ---- top left: capacity, targets ----
  const hudLeft = el("div", "hud hud-left");
  // The win splash's state, read by the Stage Select and Quit row (093 U2). Declared here, before the gear is mounted, because the row reads it.
  let win: WinSplash | null = null;

  // One readout box per feed on a multi-feed map; the one-feed map gets one box, as in 014.
  const capacityEl = el("div");
  capacityEl.style.display = "flex";
  capacityEl.style.flexDirection = "column";
  capacityEl.style.gap = "6px";
  const batteryEl = el("div", "readout battery");
  batteryEl.hidden = true;
  const targetsHeading = el("h2", "label", "Goal");
  const targetsEl = el("ul", "targets");
  targetsEl.setAttribute("aria-labelledby", "targets-heading");
  targetsHeading.id = "targets-heading";
  ensureTargetsStyle();
  // The list-to-map link (ticket 024 B): which lamp's entry is picked out, and the entries as built.
  let highlighted: string | null = null;
  let targetItems: { id: string; node: HTMLLIElement }[] = [];

  // The power sources' heading (093 U4, item 9): over the capacity and battery readouts, on every stage.
  const powerHeading = el("h2", "label", "Power Sources");

  hudLeft.append(powerHeading, capacityEl, batteryEl, targetsHeading, targetsEl);

  // ---- top right: Undo and Reset, two separate buttons (ticket 030) ----
  const hudRight = el("div", "hud hud-right");

  const controls = el("div", "controls");
  const actionHandlers: Record<"undo" | "reset", () => void> = {
    undo: () => deps.play.undo(),
    reset: () => deps.play.reset(),
  };
  for (const action of CONTROL_ACTIONS) {
    const button = el("button", `action action-${action.id}`);
    button.type = "button";
    // Ticket 097: the play already ticks for Undo and Reset, so the page's click tick stays off them.
    button.setAttribute("data-click", "own");
    button.title = action.label;
    button.append(controlIcon(ACTION_ICON_SVG[action.id], "action-icon", 18), el("span", "action-label", action.label));
    button.addEventListener("click", actionHandlers[action.id]);
    controls.append(button);
  }
  hudRight.append(controls);

  // ---- bottom left: parts on hand (ticket 021). Not a .hud column, so the top inset ignores it. ----
  ensureInventoryStyle();
  const inventoryEl = el("div", "inventory");
  inventoryEl.setAttribute("role", "group");
  const inventoryRowEls = (["bulb", "fuse", "wire"] as const).map((kind) => {
    const row = el("div", "row");
    row.setAttribute("role", "img");
    const count = el("span", "count", "0");
    row.append(partIcon(kind), count);
    inventoryEl.append(row);
    return { kind, row, count };
  });

  // ---- bottom right: the speaker and its popover (ticket 030), only when there is a sound engine ----
  // The frame-rate readout (084 F3): a corner text, drawn only while "Show frame rate" is on. It sits left of the speaker, above the bottom line.
  const frameReadout = el("div", "frame-rate");
  frameReadout.setAttribute("aria-hidden", "true");
  frameReadout.hidden = true;
  const sound = deps.audio
    ? mountSound(
        deps.audio,
        () => !splashEl.hidden,
        deps.graphics,
        frameReadout,
        deps.onRenderTest ? { start: deps.renderTest ?? RENDER_TEST_OFF, onChange: deps.onRenderTest } : undefined,
        deps.moon,
        deps.tips,
        deps.loadNumbers,
        {
          // Stage Select and Quit (093 U2): not during the Relight, until the win splash shows (canLeave).
          allowed: () => canLeave(deps.play.view().relightT !== null, win !== null),
          onStageSelect: () => deps.onStageSelect(),
          onQuit: () => deps.onQuit(),
        },
      )
    : null;

  // ---- bottom: prompt; top centre: banner ----
  const promptEl = el("div", "prompt");
  promptEl.setAttribute("role", "status");
  promptEl.setAttribute("aria-live", "polite");
  promptEl.hidden = true;

  const bannerEl = el("div", "banner");
  bannerEl.setAttribute("role", "status");
  bannerEl.setAttribute("aria-live", "polite");
  bannerEl.hidden = true;
  let bannerTop = -1;

  // The stage title (ticket 100): text in the top row, drawn only when the page gives one. It is not inside .hud, so main.ts's map fit counts it on its own.
  const titleEl = deps.title ? el("h1", "stage-title", deps.title) : null;
  const titleFull = deps.title ?? "";
  const titleShortText = deps.titleShort ?? titleFull;
  let titleKey = "";
  const titleWidths = new Map<string, number>();

  // Notices sit top centre, under the HUD row. Text only, so keyboard and screen-reader users get them too.
  ensureNoticeStyle();
  const noticesEl = el("div", "notices");
  noticesEl.setAttribute("role", "status");
  noticesEl.setAttribute("aria-live", "polite");
  let notices: Notice[] = [];
  let noticesTop = -1;

  // ---- win splash (ticket 020 B): below the HUD, under the notices; appended after the inventory so it draws on top ----
  ensureSplashStyle();
  const splashEl = el("div", "splash");
  splashEl.setAttribute("role", "dialog");
  splashEl.setAttribute("aria-labelledby", "splash-heading");
  splashEl.hidden = true;
  const splashHeading = el("h2");
  splashHeading.id = "splash-heading";
  const splashLine = el("p", "splash-line");
  const splashActions = el("div", "splash-actions");
  const nextButton = el("button", "primary");
  nextButton.type = "button";
  const replayButton = el("button");
  replayButton.type = "button";
  replayButton.textContent = "Replay";
  const splashDone = el("p", "splash-done", "All levels done.");
  splashActions.append(nextButton, replayButton);
  splashEl.append(splashHeading, splashLine, splashActions, splashDone);

  let splashTop = -1;

  const onSplashKey = (event: KeyboardEvent): void => {
    if (event.key === "Escape" && escapeTarget(sound?.isOpen() ?? false, true) === "splash") hideWin();
  };

  replayButton.addEventListener("click", () => {
    deps.play.reset();
    hideWin();
  });
  nextButton.addEventListener("click", () => {
    if (win?.next) win.onNext();
  });

  if (titleEl) root.append(titleEl);
  root.append(hudLeft, hudRight, inventoryEl, bannerEl, promptEl, noticesEl, splashEl);
  // The speaker dock last: its popover draws over everything else.
  root.append(frameReadout);
  if (sound) root.append(sound.dock);

  // The prompt follows the pointer over the map. Pointer position is presentation only.
  let pointer: { x: number; y: number } | null = null;
  const container = root.parentElement;
  const onMove = (event: PointerEvent): void => {
    pointer = { x: event.clientX, y: event.clientY };
    placePrompt();
  };
  const onLeave = (): void => {
    pointer = null;
    promptEl.hidden = true;
  };
  if (container) {
    container.addEventListener("pointermove", onMove);
    container.addEventListener("pointerleave", onLeave);
    removePointerListeners = () => {
      container.removeEventListener("pointermove", onMove);
      container.removeEventListener("pointerleave", onLeave);
    };
  }

  function placePrompt(): void {
    if (!pointer || promptEl.hidden) return;
    const bounds = root.getBoundingClientRect();
    const local = { x: pointer.x - bounds.left, y: pointer.y - bounds.top };
    // The prompt keeps off the parts panel, the speaker and, while it is open, the popover (ticket 030).
    const avoid: Rect[] = [localRect(inventoryEl, bounds)];
    if (sound) avoid.push(localRect(sound.dock, bounds));
    if (sound?.isOpen()) avoid.push(localRect(sound.popover, bounds));
    const spot = promptPosition(
      local,
      bounds,
      { width: promptEl.offsetWidth, height: promptEl.offsetHeight },
      undefined,
      undefined,
      avoid,
    );
    setProp(promptEl.style, "left", `${spot.left}px`);
    setProp(promptEl.style, "top", `${spot.top}px`);
  }

  // null until the first build: an empty list's change key is "", and the first frame still needs its write (ticket 021).
  let targetsKey: string | null = null;
  // null, not "": an empty parts list joins to "", and the rows still need their first write (ticket 021).
  let partsKey: string | null = null;
  let capacityKey: string | null = null;

  /** A node's box in `root`'s space (the same space as the pointer), so it can be compared with the prompt's box. */
  function localRect(node: HTMLElement, bounds: DOMRect): Rect {
    const box = node.getBoundingClientRect();
    return { left: box.left - bounds.left, top: box.top - bounds.top, width: box.width, height: box.height };
  }

  /** The lowest bottom of the top row, in viewport px: the two HUD columns and, when there is one, the stage title (ticket 100). */
  function topRowBottom(): number {
    let bottom = Math.max(hudLeft.getBoundingClientRect().bottom, hudRight.getBoundingClientRect().bottom);
    if (titleEl) bottom = Math.max(bottom, titleEl.getBoundingClientRect().bottom);
    return bottom;
  }

  /** The win banner starts 8 px under the lowest of the title and the two HUD columns (ticket 100), so a win never covers the title. */
  function placeBanner(): void {
    if (bannerEl.hidden) return;
    const top = Math.round(topRowBottom() - root.getBoundingClientRect().top + 8);
    if (top !== bannerTop) {
      bannerTop = top;
      bannerEl.style.top = `${top}px`;
    }
  }

  /** The title's natural width (border and padding included) for a text, measured once per text. Restores the title as it was. */
  function titleNaturalWidth(node: HTMLElement, text: string): number {
    const known = titleWidths.get(text);
    if (known !== undefined) return known;
    const prevText = node.textContent;
    const prevWidth = node.style.width;
    node.textContent = text;
    node.style.width = "max-content";
    const measured = Math.ceil(node.getBoundingClientRect().width);
    node.style.width = prevWidth;
    node.textContent = prevText;
    titleWidths.set(text, measured);
    return measured;
  }

  /**
   * Ticket 100: the title sits in the top row, centred on the canvas, in the room left between the two HUD columns (8 px clear of each). The
   * name is ellipsised when the room is tight; under room for a little of the name the short form shows; only when even the short form does
   * not fit is the title moved to a row of its own, and the HUD columns move down under it (`.stage-own-row`, index.html). The room is read
   * horizontally, so the row a column sits in does not change it. Runs each frame; writes the DOM only on change.
   */
  function placeTitle(): void {
    if (!titleEl) return;
    const rootBox = root.getBoundingClientRect();
    const centre = rootBox.width / 2;
    const leftEdge = hudLeft.getBoundingClientRect().right - rootBox.left + 8;
    const rightEdge = hudRight.getBoundingClientRect().left - rootBox.left - 8;
    // The room is the widest centred one that clears both columns, when that holds the short form; otherwise the whole gap between the columns.
    const shortWidth = titleNaturalWidth(titleEl, titleShortText);
    let roomLeft = leftEdge;
    let room = Math.max(0, rightEdge - leftEdge);
    if (leftEdge < centre && rightEdge > centre) {
      const half = Math.min(centre - leftEdge, rightEdge - centre);
      if (2 * half >= shortWidth) {
        roomLeft = centre - half;
        room = 2 * half;
      }
    }
    const fullWidth = titleNaturalWidth(titleEl, titleFull);
    let text: string;
    let width: number;
    let ownRow = false;
    if (room >= shortWidth + NAME_ROOM) {
      text = titleFull;
      width = Math.min(room, fullWidth);
    } else if (room >= shortWidth) {
      text = titleShortText;
      width = shortWidth;
    } else {
      ownRow = true;
      text = titleFull;
      width = rootBox.width - 2 * (rootBox.width > 600 ? 16 : 8);
    }
    const left = ownRow ? (rootBox.width > 600 ? 16 : 8) : Math.round(roomLeft + (room - width) / 2);
    const key = `${ownRow}|${left}|${Math.floor(width)}|${text}`;
    if (key === titleKey) return;
    titleKey = key;
    root.classList.toggle("stage-own-row", ownRow);
    titleEl.style.left = `${left}px`;
    titleEl.style.width = `${Math.max(0, Math.floor(width))}px`;
    if (titleEl.textContent !== text) titleEl.textContent = text;
  }

  function notify(text: string): void {
    const node = el("div", "notice", text);
    notices.push({ born: performance.now(), node, opacity: 1 });
    noticesEl.append(node);
    noticesTick(performance.now());
  }

  /** Drops expired or overflowing notices and fades the rest. Runs every frame; touches the DOM only on change. */
  function noticesTick(now: number): void {
    const live = liveNotices(notices, now);
    if (live.length !== notices.length) {
      for (const gone of notices) if (!live.includes(gone)) gone.node.remove();
      notices = live;
    }
    for (const notice of notices) {
      const opacity = noticeOpacity(now - notice.born);
      if (opacity !== notice.opacity) {
        notice.opacity = opacity;
        notice.node.style.opacity = String(opacity);
      }
    }
    if (notices.length === 0) return;
    // Below the HUD row: the lower edge of the tallest HUD column, measured only while a notice shows.
    const rootTop = root.getBoundingClientRect().top;
    const hudBottom = topRowBottom() - rootTop;
    const top = Math.round(hudBottom + 8);
    if (top !== noticesTop) {
      noticesTop = top;
      noticesEl.style.top = `${top}px`;
    }
  }

  /** Puts the splash under the HUD (and the win banner), centred in the room left below that when there is some. */
  function placeSplash(): void {
    if (splashEl.hidden) return;
    const rootBox = root.getBoundingClientRect();
    let floor = topRowBottom();
    if (!bannerEl.hidden) floor = Math.max(floor, bannerEl.getBoundingClientRect().bottom);
    const top = Math.round(floor - rootBox.top + 8);
    // Ticket 021, extended by 030: the room ends 8 px above the highest bottom-corner panel that shares the splash's columns.
    const obstacles: Rect[] = [localRect(inventoryEl, rootBox)];
    if (sound) obstacles.push(localRect(sound.dock, rootBox));
    const ceiling = splashCeiling(rootBox.height, localRect(splashEl, rootBox), obstacles, 8);
    const room = ceiling - top - splashEl.offsetHeight;
    const place = room > 0 ? Math.round(top + room / 2) : top;
    if (place !== splashTop) {
      splashTop = place;
      splashEl.style.top = `${place}px`;
    }
  }

  function showWin(next: WinSplash): void {
    win = next;
    setText(splashHeading, titleCase(next.name));
    setText(splashLine, winLine(next.seconds, next.moves));
    if (next.next) {
      nextButton.hidden = false;
      nextButton.replaceChildren(el("span", undefined, "Next level"), el("span", "splash-sub", titleCase(next.next.name)));
      nextButton.classList.add("primary");
      replayButton.classList.remove("primary");
    } else {
      nextButton.hidden = true;
      replayButton.classList.add("primary");
    }
    splashDone.hidden = next.next !== null;
    splashEl.hidden = false;
    if (!removeSplashKey) {
      document.addEventListener("keydown", onSplashKey);
      removeSplashKey = () => document.removeEventListener("keydown", onSplashKey);
    }
    (next.next ? nextButton : replayButton).focus({ preventScroll: true });
    placeSplash();
  }

  function hideWin(): void {
    win = null;
    splashEl.hidden = true;
    removeSplashKey?.();
    removeSplashKey = null;
  }

  function update(): void {
    const state = deps.grid.state();
    const view = deps.play.view();
    noticesTick(performance.now());
    // A Reset from the HUD takes the job back to incomplete: the splash goes with the win.
    if (win && !state.complete) hideWin();
    placeSplash();

    const prompt = promptToShow(view);
    setProp(promptEl, "hidden", prompt === null || pointer === null);
    setText(promptEl, prompt ?? "");
    placePrompt();

    placeTitle();
    const banner = bannerText(state);
    setProp(bannerEl, "hidden", banner === null);
    setText(bannerEl, banner ?? "");
    placeBanner();

    const capRows = capacityRows(state, deps.feeds ?? []);
    const nextCapacityKey = capacityRowsKey(capRows);
    if (nextCapacityKey !== capacityKey) {
      capacityKey = nextCapacityKey;
      capacityEl.textContent = "";
      for (const row of capRows) {
        const node = el("div", "readout capacity");
        // The source's colour (088 B, ticket 101): a bolt in that colour, on every row; the row's words name the source on a multi-feed map.
        node.append(boltIcon(row.swatch), row.text);
        node.classList.toggle("brownout", row.alarm);
        capacityEl.append(node);
      }
    }

    const countdown = batteryCountdown(state);
    setProp(batteryEl, "hidden", countdown === null);
    setText(batteryEl, countdown ?? "");

    const rows = targetRows(state.targets, state.lit, state.brownout, deps.names);
    const nextTargetsKey = targetRowsKey(rows);
    if (nextTargetsKey !== targetsKey) {
      targetsKey = nextTargetsKey;
      // A rebuild must not drop the keyboard user's place in the list: refocus the same lamp's entry afterwards.
      const active = document.activeElement;
      const focusedId = targetItems.find((i) => i.node === active)?.id ?? null;
      targetsEl.textContent = "";
      targetItems = [];
      // More than six entries lay out in two columns (ticket 027 C). The class is set on each rebuild.
      targetsEl.classList.toggle("many", targetsAreMany(rows.length));
      for (const row of rows) {
        const item = el("li", row.lit ? "target lit" : "target dark");
        item.tabIndex = 0;
        item.setAttribute("data-lamp", row.id);
        item.append(el("span", "mark", row.lit ? "On" : "Off"), el("span", "target-text", row.text));
        item.addEventListener("pointerenter", () => deps.onHighlight?.(row.id));
        item.addEventListener("pointerleave", () => deps.onHighlight?.(null));
        item.addEventListener("focus", () => deps.onHighlight?.(row.id));
        item.addEventListener("blur", () => deps.onHighlight?.(null));
        // Click, or Enter on the focused entry, brings the lamp to the centre of the map (ticket 027 C).
        item.addEventListener("click", () => deps.onShow?.(row.id));
        item.addEventListener("keydown", (event: KeyboardEvent) => {
          if (!isShowKey(event.key)) return;
          event.preventDefault();
          deps.onShow?.(row.id);
        });
        targetsEl.append(item);
        targetItems.push({ id: row.id, node: item });
      }
      applyHighlight();
      if (focusedId !== null) targetItems.find((i) => i.id === focusedId)?.node.focus({ preventScroll: true });
    }

    sound?.render();

    const nextPartsKey = state.parts.join(",");
    if (nextPartsKey !== partsKey) {
      partsKey = nextPartsKey;
      const rows = inventoryRows(state.parts);
      for (const node of inventoryRowEls) {
        const row = rows.find((r) => r.kind === node.kind);
        if (!row) continue;
        setText(node.count, String(row.count));
        setAttr(node.row, "aria-label", row.text);
        setClass(node.row, "empty", row.empty);
      }
    }
    setAttr(inventoryEl, "aria-label", partsSummary(state.parts));
  }

  /** Marks the entry for the highlighted lamp (class `highlight`, an outline; the text stays the same). */
  function applyHighlight(): void {
    for (const item of targetItems) setClass(item.node, "highlight", isHighlighted(item.id, highlighted));
  }

  function highlight(lampId: string | null): void {
    highlighted = lampId;
    applyHighlight();
  }

  function showLoadNumbers(on: boolean): void {
    sound?.setLoadNumbers(on);
  }

  // The readout shows the plain fps, or (090 D2) the two detailed lines while "Show details" is on and main.ts has handed over the numbers.
  let frameFps = 0;
  let frameDetails: FrameDetails | null = null;
  function paintFrameReadout(): void {
    const detailed = frameDetails !== null && detailsShown() ? frameDetailsText(frameDetails) : null;
    setText(frameReadout, detailed ?? frameRateText(frameFps));
  }

  function setFrameRate(fps: number): void {
    frameFps = fps;
    paintFrameReadout();
  }

  function setFrameDetails(d: FrameDetails | null): void {
    frameDetails = d;
    paintFrameReadout();
  }

  function detailsShown(): boolean {
    return sound?.detailsShown() ?? false;
  }

  // The parts callout (084 I): measured only while the player carries a part, so an empty panel costs no layout.
  function partsAnchor(): CalloutAnchor | null {
    const parts = deps.grid.state().parts;
    if (parts.length === 0) return null;
    const box = inventoryEl.getBoundingClientRect();
    const bounds = root.getBoundingClientRect();
    return anchorOfParts(
      { left: box.left - bounds.left, top: box.top - bounds.top, right: box.right - bounds.left, bottom: box.bottom - bounds.top },
      parts,
    );
  }

  let partsRinged = false;
  function focusParts(on: boolean): void {
    if (on === partsRinged) return;
    partsRinged = on;
    setClass(inventoryEl, "focus-parts", on);
  }

  // Placed before the first return, so the map fit that main.ts reads right after mountUI sees the row the title is in.
  placeTitle();

  return {
    update,
    notify,
    showWin,
    hideWin,
    highlight,
    showLoadNumbers,
    setFrameRate,
    setFrameDetails,
    detailsShown,
    partsAnchor,
    focusParts,
  };
}
