// Small clicks on the page's buttons (ticket 097). The watcher only listens; it makes no sound itself. The caller decides what a tick is.

/** The parts of an element that decide whether it ticks: its tag and its attributes. A real Element has both. */
export interface ClickShape {
  tagName: string;
  getAttribute(name: string): string | null;
}

/** An event target that can find the control it sits in (a click may land on the icon inside a button). */
export interface ClickTarget extends ClickShape {
  closest(selector: string): ClickShape | null;
}

/** The event that ticks an element: a button on `click`, a select or a checkbox on `change`. */
export type ClickKind = "click" | "change";

/** A minimal document: the two listeners this watcher adds, in the capture phase. */
export interface ClickDocument {
  addEventListener(type: ClickKind, listener: (event: { type: string; target: unknown }) => void, capture: true): void;
  removeEventListener(type: ClickKind, listener: (event: { type: string; target: unknown }) => void, capture: true): void;
}

const CONTROL_SELECTOR = "button, select, input";

/**
 * Which event ticks this element, or null when it does not. Enabled buttons tick on click; selects and checkboxes tick on change.
 * Range sliders, links, disabled controls and anything marked `data-click="own"` (Undo and Reset, whose click the play already ticks) do not.
 */
export function clicksFor(el: ClickShape): ClickKind | null {
  if (el.getAttribute("data-click") === "own") return null;
  if (el.getAttribute("disabled") !== null) return null;
  const tag = el.tagName.toUpperCase();
  if (tag === "BUTTON") return "click";
  if (tag === "SELECT") return "change";
  if (tag === "INPUT" && (el.getAttribute("type") ?? "").toLowerCase() === "checkbox") return "change";
  return null;
}

/**
 * Calls onClick once per push of a ticking control. The listeners sit on the document in the capture phase, so a handler
 * that stops propagation cannot silence them. Returns the function that removes both listeners.
 */
export function watchButtonClicks(doc: ClickDocument, onClick: () => void): () => void {
  const listener = (event: { type: string; target: unknown }): void => {
    const target = event.target as ClickTarget | null;
    const control = target?.closest?.(CONTROL_SELECTOR) ?? null;
    if (!control) return;
    if (clicksFor(control) === event.type) onClick();
  };
  doc.addEventListener("click", listener, true);
  doc.addEventListener("change", listener, true);
  return () => {
    doc.removeEventListener("click", listener, true);
    doc.removeEventListener("change", listener, true);
  };
}
