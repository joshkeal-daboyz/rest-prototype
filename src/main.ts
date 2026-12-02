// Entry point: loads the map files, builds grid -> renderer -> play -> ui for one map, and runs the frame loop.
// No game rules here: each layer owns its own. Picking another map rebuilds the stack.
import {
  buildingNames,
  EventBus,
  ITCH_BUILD_MODE,
  puzzleFeeds,
  RENDER_TEST_OFF,
  type CityPuzzleView,
  type LoadPreview,
  type MoonPercent,
  type Puzzle,
  type QualityTier,
  type RenderTest,
} from "./core";
import { createGrid, type Grid, type GridState } from "./grid";
import type { MapBlockers, MapCentre, MapPanView, MapPlaces, MapRenderer, MapRenderTest, MapSymbols } from "./render3d/maprender";
import { drawTipIcon, tipIconWidth } from "./render3d/tipicon";
import { planRelight } from "./render3d/relightplan";
import { attachPan, createMapPlay, type MapPlay } from "./play";
import { createAudio } from "./audio";
import { mountUI, restoreAudio, type UI } from "./ui";
import { watchButtonClicks } from "./ui/buttonclicks";
import { brownoutNotices, canLeave, nextMap, noticeFor, placeHighlight, splashDue, stagesGated, startScreen } from "./ui/logic";
import { clearProgress, loadProgress, openStages, recordWin, saveProgress, stageList, stageNumber, stageTitle, type Progress } from "./ui/progress";
import { mountScreens, type Screens } from "./ui/screens";
import { measureBlockers, type Rect as BlockRect } from "./ui/blockers";
import { createGuideRun, firstPlayOrder, loadSeen, mountCallout, mountTipsBox, PARTS_ANCHOR_ID, saveSeen, type CalloutAnchor, type CalloutHost, type GuideRun, type TipsHost } from "./ui/onboarding";
import { collectCityMaps, type CityMapEntry } from "./ui/maps";
import { assetGalleryRequested } from "./ui/assetgallerylogic";
import { pageView } from "./ui/view3d";
import { relightCues } from "./ui/relightcues";
import { isLoadKey, previewFor, previewKey } from "./ui/preview";
import { frameDue, frameRate, medianMs, readMoonBrightness, readQuality, readTipsShown, writeTipsShown } from "./ui/quality";

/** This browser's localStorage, or null where the browser refuses it (ticket 081 T3). */
function browserStorage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/** The renderer's symbol reports and goal arrows (084 B), when it has them. A narrow check: the 3D renderer's type does not name them. */
function symbolsOf(renderer: object): MapSymbols | null {
  const r = renderer as Partial<MapSymbols>;
  return typeof r.symbols === "function" && typeof r.goalArrowAt === "function" ? (renderer as MapSymbols) : null;
}

/** The city view's performance test and stats (090 D1), when the renderer has them. A narrow check: a plain 3D renderer has neither. */
function renderTestOf(renderer: object): MapRenderTest | null {
  const r = renderer as Partial<MapRenderTest>;
  return typeof r.renderStats === "function" && typeof r.setRenderTest === "function" ? (renderer as MapRenderTest) : null;
}

/** The local calendar date as `YYYY-MM-DD`, for the first win's date (ticket 081 T2). */
function todayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// The puzzle page. It is a function so the dev-only asset gallery (at the end of this file) can take the page instead, with no puzzle, HUD or map renderer made.
function startPuzzle(): void {
const files = import.meta.glob("../puzzles/city/**/*.city.json", { eager: true, import: "default" }) as Record<string, unknown>;
const { entries, problems } = collectCityMaps(files);
for (const problem of problems) console.warn(`[puzzles] skipped ${problem}`);

const canvas = document.getElementById("panel");
const uiRoot = document.getElementById("ui");
const screensRoot = document.getElementById("screens");
if (!(canvas instanceof HTMLCanvasElement) || !uiRoot || !(screensRoot instanceof HTMLElement)) throw new Error("index.html must have #panel, #ui and #screens");

// The city view (ticket 081 E2, U2) is built by `src/render3d`, which only the dev server builds (Synty licence, 16 Nov 2026). A production build says so and stops here.
// The itch build (ticket 083 B) is the one exception: Josh, 26 Nov 2026, on a card: "Password page, include" (its zip carries the game pack).
if (!import.meta.env.DEV && import.meta.env.MODE !== ITCH_BUILD_MODE) {
  uiRoot.textContent = "This prototype plays in `npm run dev`. The city view is not in this build.";
  return;
}

// One sound engine for the whole session (ticket 019). It starts silent until the first click; each map's
// open() attaches it to that map's bus, and the map's detach silences it again.
const audio = createAudio();
restoreAudio(audio);
// The background music (ticket 095): it starts at the first click or key on the splash, and carries on through every stage (Josh: "Title and night").
audio.setMusic(true);
// Small ticks on the page's buttons, dropdowns and checkboxes (ticket 097). Once, before the splash.
watchButtonClicks(document, () => audio.uiClick());

/** Top inset for the map fit: the lower edge of the tallest top panel (the HUD columns and the stage title, ticket 100), plus a margin. 0 before any exists. */
function hudTopInset(): number {
  const huds = (uiRoot as HTMLElement).querySelectorAll<HTMLElement>(".hud, .stage-title");
  if (huds.length === 0) return 0;
  const canvasTop = (canvas as HTMLCanvasElement).getBoundingClientRect().top;
  let bottom = 0;
  huds.forEach((hud) => {
    bottom = Math.max(bottom, hud.getBoundingClientRect().bottom);
  });
  return Math.max(0, Math.ceil(bottom - canvasTop + 8));
}

/**
 * Bottom inset for the map fit (tickets 021, 030): the larger of the bottom-corner panels' reserves, the parts panel
 * (bottom left) and the sound dock (bottom right). Each reserves its distance from the canvas bottom to its top, plus 8 px. 0 before any exists.
 */
function bottomInset(): number {
  const canvasBottom = (canvas as HTMLCanvasElement).getBoundingClientRect().bottom;
  let reserve = 0;
  for (const selector of [".inventory", ".sound-dock"]) {
    const panel = (uiRoot as HTMLElement).querySelector<HTMLElement>(selector);
    if (panel) reserve = Math.max(reserve, canvasBottom - panel.getBoundingClientRect().top + 8);
  }
  return Math.max(0, Math.ceil(reserve));
}

if (entries.length === 0) {
  uiRoot.textContent = "No city puzzles found in puzzles/city/.";
} else {
  const byKey = new Map<string, CityMapEntry>(entries.map((m) => [m.key, m]));
  const puzzles = entries.map((m) => ({ id: m.key, name: m.name, locked: m.locked }));

  // Progress (ticket 081 T2, T-Q4): one record per puzzle id in this browser, read at load. Storage that is missing or refused reads as none.
  const storage = browserStorage();
  let progress: Progress = loadProgress(storage);
  // The stage gate (ticket 086): on the itch build, a stage opens once the one before it is won. Read once at load; isOpenNow reads progress each time.
  const gated = stagesGated(location.search, import.meta.env.DEV);
  const isOpenNow = (id: string): boolean => !gated || openStages(puzzles, progress).has(id);
  // The first-time callouts already shown (084 C3): saved with the progress and cleared with it on the stage select.
  const seen = loadSeen(storage);
  // The splash, title and stage select (ticket 081 T3), up until a stage opens. Null once play has started.
  let screens: Screens | null = null;

  interface Session {
    grid: Grid;
    renderer: MapRenderer & MapPanView & MapPlaces & MapBlockers & MapCentre;
    play: MapPlay;
    ui: UI;
    puzzle: Puzzle;
    /** 081 U3: the converted puzzle's hidden ids (scenery lamps), which make no Relight sound. */
    hidden: readonly string[];
    /** The lamp whose place and list entry are picked out (ticket 024 B), or null. */
    highlight: () => string | null;
    /** The stage key (the id, or `locked/<id>`) and the display name, for the win splash. */
    key: string;
    name: string;
    /** True from the frame the Relight started until play reports it gone (a reset). */
    relightStarted: boolean;
    /** The Relight's duration in seconds, set when it starts (019's cues). The splash waits WIN_SPLASH_DELAY past it. */
    relightDuration: number;
    /** True once this win's splash has been shown; cleared when the Relight goes (a reset), so the next win shows it. */
    winShown: boolean;
    /** False until the first frame after ui.update() has filled the HUD; then the insets are measured and the view centred, once (ticket 022). */
    centred: boolean;
    /** 081 V4: computes the load preview for this state (once per state change) and hands it to the renderer. */
    refreshPreview: (state: GridState, relighting: boolean) => void;
    /** 084 B: the renderer's symbol reports and goal arrows, or null. 084 C: the first-time callout bubble, and the HUD's rects it keeps clear of. */
    symbols: MapSymbols | null;
    callout: CalloutHost;
    /** 084 D2: the stage's guide (inactive unless the stage has a guide and no win yet), and the point the last step aimed at (for centring it). */
    guide: GuideRun;
    guideAt: string | null;
    /** 084 T3: the stage's tips box (null when the stage has none), opened at the start unless the stage was won. */
    tips: TipsHost | null;
    hudBlockers: BlockRect[];
    detach: () => void;
  }
  let session: Session | null = null;
  // The performance test (090 D2): the switches the player last set. Kept across stages (a new view gets them at once); a reload puts them back.
  let renderTest: RenderTest = { ...RENDER_TEST_OFF };
  // The night brightness (ticket 092): read once at start, before the title or any view is made. The Brightness row changes it live (onChange below).
  let moonPercent: MoonPercent = readMoonBrightness(browserStorage());
  // "Show Tips/Tutorials" (093 U3): read once at start, on by default. Unticking it in the gear changes it live (onChange in open()).
  let tipsShown: boolean = readTipsShown(browserStorage());
  // The last 60 frame callbacks' wall time (ms), for the detailed readout's "script" figure (090 D2).
  const scriptTimes: number[] = [];

  // Every puzzle is a city puzzle on the 3D city (ticket 081 U2, full 3D). A `city=tiles` or `city=plan` route is drawn with no city option.
  const shown = pageView(location.search);
  // The 3D module (ticket 037) loads once, at start. Nothing is mounted before it is here.
  let r3d: typeof import("./render3d") | null = null;
  // The tier Auto would choose with no saved setting (ticket 091), set once after initPageQuality. The Graphics row's Auto label names it.
  let autoTier: QualityTier | null = null;

  const urlFor = (id: string): string => {
    const url = new URL(location.href);
    url.searchParams.set("puzzle", id);
    return url.pathname + url.search;
  };

  /** A message that stands in for the page (a city puzzle that does not open, or no city files): in the HUD's place and in the console. */
  function showProblem(message: string): void {
    console.error(`[puzzles] ${message}`);
    (uiRoot as HTMLElement).textContent = message;
  }

  function open(id: string): void {
    session?.detach();
    session = null;
    const entry = byKey.get(id);
    if (!entry || !r3d) return;

    // The city view (ticket 081 E2): the plan is built once per city, and the puzzle plays on its converted form.
    let view: CityPuzzleView;
    try {
      view = r3d.loadCityView(entry.city);
    } catch (err) {
      showProblem(err instanceof Error ? err.message : String(err));
      return;
    }
    const puzzle = view.converted.puzzle;
    const hidden = view.converted.hidden ?? [];
    const hiddenIds = new Set(hidden);

    const bus = new EventBus();
    const grid = createGrid(puzzle, bus);
    const detachAudio = audio.attach(bus);
    const rendererOpts = { insets: { top: hudTopInset(), bottom: bottomInset() } };
    const renderer: MapRenderer & MapPanView & MapPlaces & MapCentre & MapBlockers & { dispose?(): void; setLoadPreview?(p: LoadPreview | null): void; setMoonBrightness?(p: MoonPercent): void } = r3d.createMapRenderer3d(
      canvas as HTMLCanvasElement,
      puzzle,
      shown === "play" ? { ...rendererOpts, city: view } : rendererOpts,
    );
    // 090 D2: the view takes the test as it is now, so a new stage keeps the player's switches.
    renderTestOf(renderer)?.setRenderTest(renderTest);
    // 092 U2: the saved night brightness, applied as the view is made. The city play view has the setter; a debug route has none.
    renderer.setMoonBrightness?.(moonPercent);
    // 081 V4: the setter is optional in the renderer's type (V3). The city play view has it; a debug route (`city=plan`, `city=tiles`, the sheet) draws no puzzle and has none.
    // A play page without it stops here, loudly, rather than opening a puzzle with no numbers.
    const setNumbers = renderer.setLoadPreview;
    if (shown === "play" && typeof setNumbers !== "function") throw new Error("the city play renderer has no setLoadPreview (ticket 081 V3)");
    const play = createMapPlay(puzzle, grid, renderer, bus);
    const detachPlay = play.attach(canvas as HTMLCanvasElement);
    const detachPan = attachPan(canvas as HTMLCanvasElement, renderer);
    const feeds = puzzleFeeds(puzzle);
    // The open map's lamp node ids (ticket 026 B): a hit on one of these highlights that lamp, street lights included.
    const lampIds = new Set(puzzle.nodes.filter((n) => n.type === "lamp" && !hiddenIds.has(n.id)).map((n) => n.id));

    // The list-to-map link (ticket 024 B, 026 B). A Goal entry (hover or focus) and the pointer over a
    // lamp or its place both pick out one lamp; the last one to happen wins. Any other circuit element picks out none.
    let highlighted: string | null = null;
    const setHighlight = (lampId: string | null): void => {
      if (lampId === highlighted) return;
      highlighted = lampId;
      ui.highlight(lampId);
    };
    const onCanvasMove = (e: PointerEvent): void => {
      const r = (canvas as HTMLCanvasElement).getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      setHighlight(placeHighlight(renderer.hitTest(x, y), lampIds, renderer.placeAt(x, y)));
    };
    const onCanvasLeave = (): void => setHighlight(null);
    (canvas as HTMLCanvasElement).addEventListener("pointermove", onCanvasMove);
    (canvas as HTMLCanvasElement).addEventListener("pointerleave", onCanvasLeave);

    // The generic building names (084 A2), numbered from the open file: its targets first, then priority, then its other lamps.
    const names = buildingNames(
      entry.city.target,
      entry.city.priority,
      entry.city.nodes.filter((n) => n.type === "lamp").map((n) => n.id),
    );
    // The tips box (084 T3). Made after mountUI (which clears the ui root); the gear's Show Tips/Tutorials setting reaches it through `tips`.
    let tips: TipsHost | null = null;
    // The load numbers (ticket 081 V4, 093 U4): on when the map opens, and V or the gear's box shows and hides them for this open only (not saved).
    let numbersOn = true;
    const ui = mountUI(uiRoot as HTMLElement, {
      grid,
      play,
      names,
      // The stage title (ticket 100): "7 : The long way" in the top row, its short form "7"; a pilot or a locked copy reads its name alone.
      title: stageTitle(entry.key, entry.name),
      titleShort: stageTitle(entry.key, entry.name, true),
      feeds,
      audio,
      // The Graphics row (084 F3): the tier Auto would choose (091: not the saved one), and a reload when a new one is saved (antialias is fixed when the context is made).
      graphics: r3d && autoTier ? { auto: autoTier, onChange: () => window.location.reload() } : undefined,
      // The performance test rows (090 D2): each press reaches the view at once.
      renderTest,
      onRenderTest: (next) => {
        renderTest = next;
        renderTestOf(renderer)?.setRenderTest(next);
      },
      // "Show Tips/Tutorials" (093 U3): saved here; unticking closes the box and ends the guide, ticking reopens the box (tipsBox refuses it in the Relight).
      tips: {
        on: tipsShown,
        onChange: (on) => {
          tipsShown = on;
          writeTipsShown(storage, on);
          if (on) {
            tips?.dispatch({ kind: "reopen" });
            return;
          }
          tips?.dispatch({ kind: "got-it" });
          guide.skip();
          callout.dismiss();
        },
      },
      // "Show load numbers (V)" (093 U4): the box does what V does.
      loadNumbers: {
        on: numbersOn,
        onChange: (on) => {
          numbersOn = on;
          drawNumbers();
        },
      },
      // The Brightness row (ticket 092 U2): a new setting reaches the city view at once, with no reload.
      moon: {
        percent: moonPercent,
        onChange: (next) => {
          moonPercent = next;
          renderer.setMoonBrightness?.(next);
        },
      },
      onHighlight: (lampId) => setHighlight(lampId),
      // A Goal entry was clicked or Entered (ticket 027 C): bring that lamp to the centre.
      onShow: (lampId) => {
        renderer.centreOn(lampId);
      },
      // Stage Select and Quit (093 U2): the gear's row takes the page to the main menu or the goodbye line.
      onStageSelect: () => leaveStage("menu"),
      onQuit: () => leaveStage("exit"),
    });
    // The HUD and the parts panel exist only after mountUI, so measure again now that they are in place.
    renderer.setInsets({ top: hudTopInset(), bottom: bottomInset() });
    // 084 T3: a stage with a tips box has one, and the box opens now unless the stage was won before (Until won), or the setting is off (093 U3).
    // The box goes first: the guide and the callouts wait while it is open. The box is mounted closed either way, so ticking the setting can open it.
    tips = entry.city.tips ? mountTipsBox(uiRoot as HTMLElement, entry.city.tips, drawTipIcon, tipIconWidth) : null;
    // The order a first play runs in (084 T3, 093 U3): with the setting off it is empty, so nothing starts.
    const playOrder = firstPlayOrder(entry.city.tips !== undefined, (entry.city.guide ?? []).length > 0, progress.has(id), tipsShown);
    if (playOrder.includes("tips")) tips?.dispatch({ kind: "start", won: progress.has(id) });

    // First-time callouts (084 C) and the guided start (084 D2). The bubble is mounted after mountUI, which clears the ui root. A thrown breaker or switch
    // (not a timer's flip or a spring's return) or a repair marks the shown callout seen; so does its "Got it". The guide takes the same bubble, one step at
    // a time, on a stage with no win yet; Reset starts it again at step 1 and Undo does not.
    const symbols = symbolsOf(renderer);
    const guideSteps = entry.city.guide ?? [];
    const guideEligible = (): boolean => tipsShown && guideSteps.length > 0 && !progress.has(id);
    const guide = createGuideRun({
      steps: guideSteps,
      markSeen: (kinds) => {
        for (const k of kinds) seen.add(k);
        saveSeen(storage, seen);
      },
      // 084 T3: the box goes first, so the guide holds while it is open and starts when it closes.
      mayRun: () => !(tips?.open ?? false),
    });
    // The guide waits while the tips box is open (084 T3): it starts when the box closes.
    if (guideEligible()) guide.restart();
    const callout = mountCallout(uiRoot as HTMLElement, names, seen, (s) => saveSeen(storage, s), {
      next: () => guide.next(),
      skip: () => guide.skip(),
    });
    const offCallout = [
      bus.on("breaker:thrown", (e) => {
        if (!e.timer) callout.dismiss();
        guide.event({ kind: "throw", id: e.nodeId, automatic: e.timer === true });
      }),
      bus.on("switch:thrown", (e) => {
        if (!e.spring) callout.dismiss();
        guide.event({ kind: "throw", id: e.nodeId, automatic: e.spring === true });
      }),
      bus.on("repair:completed", (e) => {
        callout.dismiss();
        guide.event({ kind: "repair", at: e.at });
      }),
      bus.on("play:click", (e) => {
        if (e.kind === "reset" && guideEligible()) guide.restart();
      }),
    ];
    // A click on an edge arrow centres its building, as the goal list does (084 C). Not during the Relight or on the win splash.
    const onArrowClick = (e: MouseEvent): void => {
      if (!symbols || play.view().relightT !== null || session?.winShown) return;
      const r = (canvas as HTMLCanvasElement).getBoundingClientRect();
      const lampId = symbols.goalArrowAt(e.clientX - r.left, e.clientY - r.top);
      if (lampId !== null) renderer.centreOn(lampId);
    };
    (canvas as HTMLCanvasElement).addEventListener("click", onArrowClick);

    // The load preview (ticket 081 V4). `known` is the faults the player has read in this play: Reset clears it, Undo keeps it (V-Q6). The numbers are on when the map opens;
    // V hides and shows them for this open only (not saved). Hidden, the renderer gets null; the fuse and feed labels are the renderer's own and stay.
    let known: ReadonlySet<string> = new Set();
    let current: LoadPreview | null = null;
    let shownFor: { state: GridState; relighting: boolean } | null = null;
    // The key of the state the numbers were computed for: a state that differs only by time (no flip, no move) keeps them (ticket 081 TB1b3).
    let shownKey: string | null = null;
    const drawNumbers = (): void => {
      setNumbers?.call(renderer, numbersOn ? current : null);
    };
    const refreshPreview = (state: GridState, relighting: boolean): void => {
      if (shownFor !== null && shownFor.state === state && shownFor.relighting === relighting) return;
      shownFor = { state, relighting };
      const key = previewKey(state, relighting);
      if (key === shownKey) return;
      shownKey = key;
      const step = previewFor(puzzle, state, known, relighting);
      known = step.known;
      current = step.preview;
      drawNumbers();
    };
    const onLoadKey = (e: KeyboardEvent): void => {
      const tagName = e.target instanceof Element ? e.target.tagName : undefined;
      if (!isLoadKey({ key: e.key, ctrlKey: e.ctrlKey, metaKey: e.metaKey, altKey: e.altKey, repeat: e.repeat, tagName })) return;
      numbersOn = !numbersOn;
      drawNumbers();
      ui.showLoadNumbers(numbersOn);
    };
    document.addEventListener("keydown", onLoadKey);
    const offLoadReset = bus.on("play:click", (e) => {
      if (e.kind !== "reset") return;
      known = new Set();
      shownFor = null;
      shownKey = null;
    });
    refreshPreview(grid.state(), false);

    // Event notices: the bus says what broke; a refused relay throw has no event, so it is read from the
    // play log after each click (the play layer's own click listener, attached above, runs first).
    const relays = new Set(puzzle.nodes.filter((n) => n.type === "switch" && n.relay).map((n) => n.id));
    const offs = [
      // Reset re-measures the HUD and re-centres the view (ticket 022). Undo does not.
      bus.on("play:click", (e) => {
        if (e.kind !== "reset") return;
        renderer.setInsets({ top: hudTopInset(), bottom: bottomInset() });
        renderer.resetView();
      }),
      bus.on("fuse:blown", (payload) => renderer.notify({ type: "fuse:blown", payload })),
      bus.on("fuse:blown", (e) => {
        const text = noticeFor({ kind: "fuse:blown", load: e.load, rating: e.rating });
        if (text) ui.notify(text);
      }),
      bus.on("grid:brownout", (e) => {
        if (e.over === undefined) {
          const text = noticeFor({ kind: "grid:brownout", brownout: e.brownout, load: e.load, capacity: e.capacity });
          if (text) ui.notify(text);
          return;
        }
        // Multi-feed map: one notice per over feed, named (ticket 015 D).
        for (const text of brownoutNotices(e.brownout, e.over, feeds, grid.state().feeds)) ui.notify(text);
      }),
      bus.on("battery:flat", (e) => {
        const text = noticeFor({ kind: "battery:flat", stopped: e.stopped });
        if (text) ui.notify(text);
      }),
    ];
    let seenStep = 0;
    const onPanelClick = (): void => {
      const last = play.lastEntry();
      if (!last || last.step <= seenStep) return;
      seenStep = last.step;
      const text = noticeFor({ kind: "relay-refused", entry: last, relays }) ?? noticeFor({ kind: "repair-refused", entry: last });
      if (text) ui.notify(text);
    };
    (canvas as HTMLCanvasElement).addEventListener("click", onPanelClick);

    const detach = (): void => {
      detachAudio();
      detachPlay();
      detachPan();
      renderer.dispose?.();
      (canvas as HTMLCanvasElement).removeEventListener("pointermove", onCanvasMove);
      (canvas as HTMLCanvasElement).removeEventListener("pointerleave", onCanvasLeave);
      (canvas as HTMLCanvasElement).removeEventListener("click", onPanelClick);
      (canvas as HTMLCanvasElement).removeEventListener("click", onArrowClick);
      document.removeEventListener("keydown", onLoadKey);
      offLoadReset();
      for (const off of offs) off();
      for (const off of offCallout) off();
      callout.dispose();
      tips?.dispose();
    };
    session = {
      grid,
      renderer,
      play,
      ui,
      puzzle,
      hidden,
      highlight: () => highlighted,
      key: id,
      name: entry.name,
      relightStarted: false,
      relightDuration: 0,
      winShown: false,
      centred: false,
      refreshPreview,
      symbols,
      callout,
      guide,
      guideAt: null,
      tips,
      hudBlockers: [],
      detach,
    };
  }

  /**
   * The splash and the main menu (ticket 081 T3, 093 U1), on the title backdrop of stage 01 (T1). `start` picks the screen the screens open on. Returns false when stage 01 is
   * not there or its view will not load, so the page opens its first puzzle as it did before.
   */
  function startScreens(m: typeof import("./render3d"), start: "splash" | "menu" | "exit" = "splash"): boolean {
    const stageOne = entries.find((e) => !e.locked && stageNumber(e.key) === 1);
    if (!stageOne) return false;
    let view: CityPuzzleView;
    try {
      view = m.loadCityView(stageOne.city);
    } catch (err) {
      console.error(`[puzzles] the title needs stage 01: ${err instanceof Error ? err.message : String(err)}`);
      return false;
    }
    const backdrop = m.createTitleView(canvas as HTMLCanvasElement, view, { dpr: window.devicePixelRatio || 1, search: location.search, moon: moonPercent });
    (uiRoot as HTMLElement).hidden = true;
    screens = mountScreens({
      root: screensRoot as HTMLElement,
      canvas: canvas as HTMLCanvasElement,
      backdrop,
      start,
      stages: () => stageList(puzzles, progress),
      onPlay: (id) => playStage(id),
      onClear: () => {
        clearProgress(storage);
        progress = new Map();
        // The first-time callouts start again with the progress (084 C3).
        saveSeen(storage, new Set());
        seen.clear();
      },
    });
    return true;
  }

  /** Play a stage from the select (ticket 081 T3). The URL stays as it is, so a reload shows the splash again. */
  function playStage(id: string): void {
    screens?.close();
    screens = null;
    (uiRoot as HTMLElement).hidden = false;
    open(id);
  }

  /**
   * Stage Select or Quit from the gear (093 U2): the play is detached and the screens open on the main menu (`menu`) or the goodbye
   * line (`exit`), with no splash. Refused from the Relight's start until the win splash shows (canLeave), as the gear's buttons are.
   */
  function leaveStage(start: "menu" | "exit"): void {
    const s = session;
    if (s && !canLeave(s.relightStarted, s.winShown)) return;
    if (!r3d || screens) return;
    const key = s?.key;
    s?.detach();
    session = null;
    // If stage 01 is missing the screens cannot open: the stage is played again instead, as it was.
    if (!startScreens(r3d, start) && key) open(key);
  }

  /** The win splash for the session's map: its clock and moves, and Next on the stage order. */
  function showWin(s: Session, seconds: number, moves: number): void {
    const next = nextMap(puzzles, s.key);
    s.ui.showWin({
      name: s.name,
      seconds,
      moves,
      next: next ? { id: next.id, name: next.name } : null,
      onNext: () => {
        if (!next) return;
        history.replaceState(null, "", urlFor(next.id));
        open(next.id);
      },
    });
  }

  const requested = new URLSearchParams(location.search).get("puzzle");
  // Ticket 086: the fallback opens `?puzzle=`'s stage only when it is open, else the first open entry.
  const firstOpen = entries.find((e) => isOpenNow(e.key)) ?? (entries[0] as CityMapEntry);
  const first = requested !== null && byKey.has(requested) && isOpenNow(requested) ? requested : firstOpen.key;
  // The frame cap (090 L1c): the tier's maxFps, Infinity until the tier is chosen (Fast and High are uncapped).
  let frameCap = Infinity;
  void import("./render3d").then((m) => {
    r3d = m;
    // The graphics tier (084 F3): chosen once, from the saved setting, before any view or title is made. A change reloads the page.
    m.initPageQuality(readQuality(browserStorage()));
    // Auto's tier (091): from the address and the device signals, never the saved setting, so the Auto label is the same whichever button is pressed.
    autoTier = m.chooseQuality(m.qualitySignals(location.search, null)).tier;
    frameCap = m.QUALITY_SETTINGS[m.pageQuality().tier].maxFps;
    if (m.planHidesHud(location.search, import.meta.env.DEV)) uiRoot.hidden = true;
    // A plain address opens on the splash (ticket 081 T3); a dev address (`puzzle=`, `city=`, `title=`, `assets=`) plays straight away, as before.
    if (startScreen(location.search, import.meta.env.DEV) === "splash" && startScreens(m)) return;
    history.replaceState(null, "", urlFor(first));
    open(first);
  });

  window.addEventListener("resize", () => {
    if (!session) return;
    session.renderer.setInsets({ top: hudTopInset(), bottom: bottomInset() });
    session.renderer.resize();
    session.renderer.resetView();
  });

  // The time of the last drawn frame (not the last rAF call): a frame the cap skips leaves it alone (090 L1c).
  let last = performance.now();
  // The last 60 frame intervals for the "Show frame rate" readout (084 F3). The readout is handed to the ui twice a second.
  const frameIntervals: number[] = [];
  let readoutAt = 0;
  function frame(now: number): void {
    // The next frame is asked for first, so a skipped frame still keeps the loop going (090 L1c).
    requestAnimationFrame(frame);
    // A frame that is not due does nothing: no tick, no draw, no ui update. The Relight is never skipped or cut short: its clock is the drawn frames' dt.
    if (!frameDue(now, last, frameCap)) return;
    const frameStart = performance.now();
    screens?.frame(now);
    const s = session;
    if (s) {
      frameIntervals.push(now - last);
      if (frameIntervals.length > 60) frameIntervals.shift();
      if (now - readoutAt >= 500) {
        readoutAt = now;
        const fps = frameRate(frameIntervals);
        s.ui.setFrameRate(fps);
        // The two-line readout (090 D2), only while "Show details" is on: the frame's medians and the view's stats (medians, polled here, not per frame).
        const tier = r3d?.pageQuality().tier;
        s.ui.setFrameDetails(
          s.ui.detailsShown() && tier !== undefined
            ? {
                fps,
                frameMs: medianMs(frameIntervals),
                scriptMs: medianMs(scriptTimes),
                tier,
                render: renderTestOf(s.renderer)?.renderStats() ?? null,
              }
            : null,
        );
      }
      const dt = Math.min(0.1, (now - last) / 1000);
      // 084 T3 (Holds, always): the clock stands still while the tips box is open, so a timer, a battery and the stage's time wait for "Got it".
      const tipsOpen = s.tips?.open ?? false;
      s.play.tick(tipsOpen ? 0 : dt);
      const view = s.play.view();
      const state = s.grid.state();
      s.refreshPreview(state, view.relightT !== null);
      // The Relight starts on the frame play first reports it (the job completing sets relightT to 0).
      if (view.relightT === null) {
        // The Relight is gone (a reset, or an undo of the win): the box may open again (084 T3).
        if (s.relightStarted) s.tips?.dispatch({ kind: "reset" });
        s.relightStarted = false;
        s.winShown = false;
      } else if (!s.relightStarted) {
        s.relightStarted = true;
        s.tips?.dispatch({ kind: "relight" });
        // A numbered stage's win is kept when the job completes (ticket 081 T3), so leaving during the Relight loses nothing. Only a better run changes a best (T2).
        if (stageNumber(s.key) !== null) {
          progress = recordWin(progress, s.key, state.actions, view.elapsed, todayIso());
          saveProgress(storage, progress);
        }
        const cues = relightCues(planRelight(s.puzzle, state), s.puzzle.nodes.map((n) => n.id), s.hidden);
        s.relightDuration = cues.duration;
        audio.relight(cues.igniteAt, cues.duration, cues.sceneryAt);
      }
      // The win splash, once per win, after the Relight has run its course (ticket 020 B).
      if (!s.winShown && splashDue(view.relightT, s.relightDuration)) {
        s.winShown = true;
        s.tips?.dispatch({ kind: "win-splash" });
        showWin(s, view.elapsed, state.actions);
      }
      audio.update(state, dt, now / 1000);
      const overlay: { hover?: string | null; relightT?: number; highlight?: string | null; focus?: string | null } = {
        hover: view.hover,
        highlight: s.highlight(),
      };
      if (view.relightT !== null) overlay.relightT = view.relightT;
      // First-time callouts (084 C): the symbols of the last frame drawn, so the bubble and its focus ring are one frame behind at most. No callout
      // during the Relight, on the win splash or on the splash and select screens (those have no session).
      // The guided start (084 D2): the guide's step takes the bubble and holds the callouts, but never shows during the Relight or on the win splash. A step
      // that points off screen brings its point to the centre when it starts.
      const anchors = s.symbols?.symbols() ?? [];
      const guideView = s.guide.update({ lit: state.lit, brownout: state.brownout, complete: state.complete }, anchors);
      const relighting = view.relightT !== null || s.winShown;
      const guideShown = relighting ? null : guideView;
      const at = guideShown?.at ?? null;
      if (at !== null && at !== s.guideAt) {
        // Any node id centres (not only a goal marker, which is the one symbol reported off screen); a point with no symbol on screen is centred.
        if (!anchors.some((x) => x.id === at && x.onScreen)) s.renderer.centreOn(at);
      }
      s.guideAt = at;
      // The parts panel (084 I) joins the callouts' anchors while the player carries a part; its callout rings the panel, not a map node.
      const parts = s.ui.partsAnchor();
      const calloutAnchors: readonly CalloutAnchor[] = parts ? [...anchors, parts] : anchors;
      // While the tips box is open (084 T3) the callouts wait and nothing is focused on the map; the box's room is a blocker below.
      const focus = s.callout.update({
        anchors: calloutAnchors,
        blocked: relighting || tipsOpen || guideView !== null || !tipsShown,
        avoid: s.hudBlockers,
        guide: guideShown,
      });
      const partsShown = focus === PARTS_ANCHOR_ID;
      overlay.focus = tipsOpen || partsShown ? null : focus;
      s.ui.focusParts(partsShown);
      s.renderer.draw(state, overlay, now / 1000);
      s.ui.update();
      s.hudBlockers = measureBlockers(uiRoot as HTMLElement, canvas as HTMLCanvasElement);
      s.renderer.setBlockers([...s.hudBlockers, ...s.callout.blockers(), ...(s.tips?.blockers() ?? [])]);
      // The HUD is filled by the first ui.update(), so measure the insets and centre the map once, now.
      if (!s.centred) {
        s.centred = true;
        s.renderer.setInsets({ top: hudTopInset(), bottom: bottomInset() });
        s.renderer.resetView();
      }
    }
    last = now;
    scriptTimes.push(performance.now() - frameStart);
    if (scriptTimes.length > 60) scriptTimes.shift();
  }
  requestAnimationFrame(frame);
}
}

// Dev only (ticket 074, section C): the asset gallery page at `/?assets=<pack>`. The page is taken instead of a puzzle: `startPuzzle()` is not called, so no puzzle, HUD or map
// renderer is made. The gallery's own code loads only here. `npm run build` is built with import.meta.env.DEV false, so this branch and both its imports are dropped.
if (import.meta.env.DEV && assetGalleryRequested(location.search) !== null) {
  const app = document.getElementById("app");
  if (app) app.hidden = true;
  void Promise.all([import("./render3d"), import("./ui/assetgallery"), import("./render3d/componentmodels")]).then(([r, page, models]) => {
    page.mountAssetGallery(document.body, (c) => r.createAssetGallery(c), location.search, models.COMPONENT_MODELS);
  });
} else {
  startPuzzle();
}
