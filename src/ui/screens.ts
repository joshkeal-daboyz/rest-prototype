/**
 * The screens before play (ticket 081 T3, 093 U1): the splash ("Uronacid"), the main menu (the game's name with the stages
 * panel straight under it: the Stage dropdown, Play, Clear progress and Quit), and the goodbye line that Quit shows. They are
 * DOM in `#screens`, over the title backdrop (T1, `createTitleView`): this module draws that backdrop each frame, and disposes it on close.
 *
 * Every choice is a button or a labelled dropdown, so keyboard play needs only Tab and Enter. Keys and clicks belong here; the
 * rules (which stages are listed, what a win records) do not. `onPlay` hands the chosen stage back to the page, which opens it.
 */

import type { TitleView } from "../render3d/titleview";
import { MUSIC_CREDITS } from "../core";
import { creditLines, EXIT_LINE, SPLASH, SPLASH_WORD, TITLE_NAME } from "./logic";
import type { StageRow } from "./progress";

export interface ScreensDeps {
  /** The `#screens` element. It is shown while the screens run and hidden on close. */
  root: HTMLElement;
  /** The page's canvas, which the backdrop draws on. Its fades are reset on close. */
  canvas: HTMLCanvasElement;
  /** The title backdrop. The screens own it from here: `close` disposes it. */
  backdrop: TitleView;
  /** The stage select's lines, read each time the menu opens and after a clear. */
  stages: () => readonly StageRow[];
  /** Play this stage (its id). The page closes the screens and opens it. */
  onPlay: (id: string) => void;
  /** Clear the progress (after the browser's confirm). The menu is refilled from `stages` afterwards. */
  onClear: () => void;
  /**
   * Where the screens open (093 U1). The splash is the default and holds, then fades into the menu. `menu` and `exit` open with no
   * splash and no fade: the backdrop is the title's from the first frame.
   */
  start?: "splash" | "menu" | "exit";
}

export interface Screens {
  /** Called every animation frame with the page time in ms: draws the backdrop and moves the splash on. */
  frame(nowMs: number): void;
  /** Ends the screens: removes the DOM and the listeners, disposes the backdrop and returns the canvas to the play view. */
  close(): void;
}

type Screen = "splash" | "fade" | "menu" | "exit";

/** After a screen changes, input is ignored for this long, so the click or Enter that changed it cannot act on the new screen. */
const SETTLE_MS = 300;

export function mountScreens(deps: ScreensDeps): Screens {
  const { root, canvas, backdrop } = deps;
  const doc = root.ownerDocument;
  const start = deps.start ?? "splash";
  let screen: Screen = start === "splash" ? "splash" : start === "exit" ? "exit" : "menu";
  let startedAt: number | null = null;
  let fadeAt = 0;
  let settledAt = 0;
  let closed = false;

  const make = <K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text?: string): HTMLElementTagNameMap[K] => {
    const node = doc.createElement(tag);
    node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const live = (): boolean => performance.now() >= settledAt;

  // ---- DOM ----
  const word = make("p", "screen-word", SPLASH_WORD);
  const name = make("h1", "title-name", TITLE_NAME);

  const panel = make("section", "screen-select");
  panel.setAttribute("aria-label", "Stages");
  const stageLabel = make("label", "select-label", "Stage");
  const select = make("select", "select-stage");
  select.id = "stage-select";
  stageLabel.htmlFor = select.id;
  const row = make("div", "select-row");
  const playButton = make("button", "select-play", "Play");
  playButton.type = "button";
  const clearButton = make("button", "select-clear", "Clear progress");
  clearButton.type = "button";
  const quitButton = make("button", "select-quit", "Quit");
  quitButton.type = "button";
  row.append(playButton, clearButton, quitButton);
  panel.append(make("h2", "select-head", "Stages"), stageLabel, select, row);

  // The music credit (ticket 095 U): bottom right of the screen, small. Its links open in a new tab and do nothing else on the menu.
  const credit = make("div", "menu-credit");
  for (const pieces of creditLines(MUSIC_CREDITS)) {
    const line = make("p", "menu-credit-line");
    for (const piece of pieces) {
      if (piece.href === undefined) {
        line.append(piece.text);
        continue;
      }
      const link = make("a", "", piece.text);
      link.href = piece.href;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      line.append(link);
    }
    credit.append(line);
  }

  const menu = make("div", "screen-menu");
  menu.append(name, panel, credit);

  const exitLine = make("p", "screen-exit", EXIT_LINE);
  root.replaceChildren(word, menu, exitLine);
  root.hidden = false;

  // ---- state ----
  const show = (): void => {
    word.hidden = screen !== "splash" && screen !== "fade";
    menu.hidden = screen !== "menu";
    exitLine.hidden = screen !== "exit";
    settledAt = performance.now() + SETTLE_MS;
  };
  const fill = (): void => {
    const rows = deps.stages();
    const options = rows.map((r) => {
      const option = make("option", "", r.text);
      option.value = r.id;
      return option;
    });
    if (options.length === 0) {
      const none = make("option", "", "No stages yet");
      none.value = "";
      none.disabled = true;
      options.push(none);
    }
    select.replaceChildren(...options);
    const def = rows.find((r) => r.next) ?? rows[rows.length - 1];
    if (def) select.value = def.id;
    playButton.disabled = rows.length === 0;
  };

  /** The canvas's fade-in, as a CSS animation (the play view clears it on close). */
  const fadeInCanvas = (): void => {
    canvas.style.transition = "";
    canvas.style.opacity = "";
    canvas.style.animation = `screen-in ${SPLASH.fade_s}s ease both`;
  };

  const goMenu = (fadeIn: boolean): void => {
    if (screen === "splash" || screen === "fade") backdrop.setMode("title");
    screen = "menu";
    fill();
    show();
    if (fadeIn) {
      fadeInCanvas();
      menu.style.animation = `screen-in ${SPLASH.fade_s}s ease both`;
    }
    select.focus({ preventScroll: true });
  };
  const toExit = (): void => {
    screen = "exit";
    show();
  };
  const skip = (): void => {
    if (screen !== "splash" && screen !== "fade") return;
    goMenu(true);
  };
  const playSelected = (): void => {
    const id = select.value;
    if (!id || playButton.disabled) return;
    deps.onPlay(id);
  };

  // ---- input ----
  // The menu takes no key of its own: Tab moves through the dropdown and the buttons, and Esc does nothing here.
  const onKey = (e: KeyboardEvent): void => {
    if (closed) return;
    if (screen === "splash" || screen === "fade") {
      e.preventDefault();
      if (live()) skip();
      return;
    }
    if (screen === "exit" && live()) {
      e.preventDefault();
      goMenu(false);
    }
  };
  const onClick = (): void => {
    if (closed || !live()) return;
    if (screen === "splash" || screen === "fade") skip();
    else if (screen === "exit") goMenu(false);
  };
  select.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    playSelected();
  });
  playButton.addEventListener("click", playSelected);
  clearButton.addEventListener("click", () => {
    if (!window.confirm("Clear the best moves and times kept in this browser?")) return;
    deps.onClear();
    fill();
  });
  quitButton.addEventListener("click", () => {
    if (live()) toExit();
  });
  doc.addEventListener("keydown", onKey);
  doc.addEventListener("click", onClick);

  backdrop.setMode(start === "splash" ? "splash" : "title");
  fill();
  show();
  if (screen === "menu") select.focus({ preventScroll: true });

  return {
    frame(nowMs: number): void {
      if (closed) return;
      backdrop.draw(nowMs / 1000);
      if (startedAt === null) startedAt = nowMs;
      if (screen === "splash" && nowMs - startedAt >= SPLASH.hold_s * 1000 && backdrop.ready()) {
        // The splash fades out (the word and the sky), then the menu fades in on the title backdrop.
        screen = "fade";
        fadeAt = nowMs + SPLASH.fade_s * 1000;
        show();
        word.style.transition = `opacity ${SPLASH.fade_s}s ease`;
        word.style.opacity = "0";
        canvas.style.transition = `opacity ${SPLASH.fade_s}s ease`;
        canvas.style.opacity = "0";
      } else if (screen === "fade" && nowMs >= fadeAt) {
        goMenu(true);
      }
    },
    close(): void {
      if (closed) return;
      closed = true;
      doc.removeEventListener("keydown", onKey);
      doc.removeEventListener("click", onClick);
      backdrop.dispose();
      root.replaceChildren();
      root.hidden = true;
      canvas.style.animation = "";
      canvas.style.opacity = "";
      canvas.style.transition = "";
    },
  };
}
