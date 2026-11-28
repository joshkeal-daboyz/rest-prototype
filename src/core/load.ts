/**
 * Loader and validator for puzzle files (schema draft 5).
 * `validatePuzzle` never throws; it returns every problem it finds so the editor can show them.
 * `loadPuzzle` throws on the first invalid file, for code that wants a Puzzle or nothing.
 * `validateCityPuzzle` / `loadCityPuzzle` do the same for a city puzzle (`puzzles/city/<id>.city.json`, ticket 081 C1), for its shape only.
 * Whether its places, spans, drops and leads exist on the city, and whether its runs join up, is the conversion's (081 K2c, `src/city/circuit/`).
 */

import type { CityPuzzle } from "./citycircuit";
import { GUIDE_TEXT_MAX, TIP_ICONS, TIPS_ICONS_PER_LINE, TIPS_LINE_MAX, TIPS_MAX_LINES, TIPS_TITLE_MAX, type TipIcon, type TipLinePart } from "./onboarding";
import { FAULT_RULES, TIMER_LIMITS, type FaultKind, type GridNode, type NodeType, type Part, type Puzzle, type Vec2 } from "./schema";
import { powersourceName } from "./words";

export type ValidationResult = { ok: true; puzzle: Puzzle } | { ok: false; errors: readonly string[] };

const NODE_TYPES: readonly NodeType[] = ["feed", "breaker", "switch", "fusebox", "junction", "lamp", "battery"];
const FAULT_KINDS: readonly FaultKind[] = ["dead-lamp", "blown-fuse", "damaged-cable", "dead-junction"];
const PARTS: readonly Part[] = ["bulb", "fuse", "wire"];

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const isStr = (v: unknown): v is string => typeof v === "string" && v.length > 0;
const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const isVec2 = (v: unknown): v is Vec2 => Array.isArray(v) && v.length === 2 && v.every(isNum);
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

/**
 * A timed breaker's `timer` (ticket 081 TB0): each share a whole number of seconds within `TIMER_LIMITS`, `offset` a whole number below the cycle, and the node's `closed` where the timer
 * stands at `offset`. Returns the cycle (`closed + open`) when it is well formed, for the map's cycle check; null otherwise.
 */
function checkTimer(id: string, raw: Record<string, unknown>, err: (m: string) => void): number | null {
  const t = raw["timer"];
  if (!isObj(t)) { err(`breaker ${id}: timer must be { closed, open, offset? }`); return null; }
  const { minSeconds: lo, maxSeconds: hi } = TIMER_LIMITS;
  let ok = true;
  for (const k of Object.keys(t)) if (k !== "closed" && k !== "open" && k !== "offset") { err(`breaker ${id}: timer has an unknown key "${k}"`); ok = false; }
  for (const k of ["closed", "open"] as const) {
    const v = t[k];
    if (!(isNum(v) && Number.isInteger(v) && v >= lo && v <= hi)) { err(`breaker ${id}: timer.${k} must be a whole number of seconds from ${lo} to ${hi}`); ok = false; }
  }
  if (!ok) return null;
  const closed = t["closed"] as number, cycle = closed + (t["open"] as number);
  const offset = t["offset"] ?? 0;
  if (!(isNum(offset) && Number.isInteger(offset) && offset >= 0 && offset < cycle)) { err(`breaker ${id}: timer.offset must be a whole number of seconds from 0 to below ${cycle} (closed + open)`); return null; }
  const at = offset < closed;
  if (typeof raw["closed"] === "boolean" && raw["closed"] !== at) err(`breaker ${id}: closed must be ${at}, where its timer stands at offset ${offset}`);
  return cycle;
}

export function validatePuzzle(json: unknown): ValidationResult {
  const errors = checkPuzzle(json, false);
  if (errors.length) return { ok: false, errors };
  return { ok: true, puzzle: json as Puzzle };
}

export function loadPuzzle(json: unknown): Puzzle {
  const r = validatePuzzle(json);
  if (!r.ok) throw new Error(`invalid puzzle:\n  ${r.errors.join("\n  ")}`);
  return r.puzzle;
}

export type CityValidationResult = { ok: true; puzzle: CityPuzzle } | { ok: false; errors: readonly string[] };

/**
 * A city puzzle's shape (081 C1): everything `validatePuzzle` checks that needs no `pos`, plus `city`, `district`, each node's `place`, each line's `run`
 * and each fault's `span`. Never throws; returns every problem, one message each.
 */
export function validateCityPuzzle(json: unknown): CityValidationResult {
  const errors = checkPuzzle(json, true);
  if (errors.length) return { ok: false, errors };
  return { ok: true, puzzle: json as CityPuzzle };
}

export function loadCityPuzzle(json: unknown): CityPuzzle {
  const r = validateCityPuzzle(json);
  if (!r.ok) throw new Error(`invalid city puzzle:\n  ${r.errors.join("\n  ")}`);
  return r.puzzle;
}

/** The fields a city puzzle leaves out (`CityPuzzle`): the street layer's, and `decor`, which is drawn by `pos`. */
const NOT_CITY = ["start", "night", "satchel", "favor", "lampReach", "salvage", "stores", "decor"] as const;
const PLACE_KINDS = ["pole", "building", "post", "roof"] as const;
const isInt = (v: unknown, min: number): v is number => isNum(v) && Number.isInteger(v) && v >= min;

/** Every problem with a schematic puzzle (`city` false) or a city puzzle (`city` true). */
function checkPuzzle(json: unknown, city: boolean): string[] {
  const errors: string[] = [];
  const err = (m: string) => errors.push(m);

  if (!isObj(json)) return ["puzzle must be an object"];
  const p = json;

  // ---- top level ----
  if (!isStr(p["id"])) err("id must be a non-empty string");
  if (!isStr(p["name"])) err("name must be a non-empty string");
  if (p["version"] !== 3 && p["version"] !== 4 && p["version"] !== 5) err("version must be 3, 4 or 5");
  const v5 = p["version"] === 5;
  const street = !city && p["scope"] === "street";
  if (city) {
    if (p["scope"] !== "map") err('scope must be "map" (a city puzzle is map scope only)');
    for (const k of NOT_CITY) if (p[k] !== undefined) err(`${k} is not part of a city puzzle`);
  } else if (p["scope"] !== "map" && !street) err('scope must be "map" or "street"');
  if (!(p["capacity"] === null || (isNum(p["capacity"]) && p["capacity"] > 0))) err("capacity must be null or a positive number");
  if (p["startingParts"] !== undefined) {
    if (!Array.isArray(p["startingParts"]) || !p["startingParts"].every((x) => PARTS.includes(x as Part)))
      err("startingParts must be a list of bulb | fuse | wire");
    else if (isNum(p["satchel"]) && p["startingParts"].length > p["satchel"]) err("startingParts exceed the satchel");
  }
  for (const k of ["target", "priority"]) {
    if (p[k] !== undefined && (!Array.isArray(p[k]) || !(p[k] as unknown[]).every(isStr))) err(`${k} must be a list of lamp ids`);
  }
  if (street) {
    if (!isVec2(p["start"])) err("street: start must be [x, y]");
    if (!isObj(p["night"]) || !isNum(p["night"]["minutes"]) || p["night"]["minutes"] <= 0) err("street: night.minutes must be > 0");
    if (!isNum(p["satchel"]) || p["satchel"] < 1 || !Number.isInteger(p["satchel"])) err("street: satchel must be a positive integer");
    const favor = p["favor"];
    if (!isObj(favor) || !["start", "draw", "offer", "reward"].every((k) => isNum(favor[k]) && (favor[k] as number) >= 0))
      err("street: favor needs numeric start, draw, offer, reward");
  }
  if (city) {
    const c = p["city"];
    if (!isObj(c)) err("city must be { blocksX, blocksZ, seed, oneWay }");
    else {
      for (const k of ["blocksX", "blocksZ"]) if (!isInt(c[k], 1)) err(`city.${k} must be a positive integer`);
      if (!isInt(c["seed"], 0)) err("city.seed must be a non-negative integer");
      if (typeof c["oneWay"] !== "boolean") err("city.oneWay must be true or false");
    }
    const d = p["district"];
    if (!Array.isArray(d) || d.length < 1 || d.length > 4 || !d.every(isStr)) err("district must be 1 to 4 block ids");
    else if (new Set(d).size !== d.length) err("district: a block id is listed twice");
    if (p["from"] !== undefined && !isStr(p["from"])) err("from must be a schematic puzzle id");
  }
  if (p["lampReach"] !== undefined && (!isNum(p["lampReach"]) || p["lampReach"] < 0)) err("lampReach must be a non-negative number");

  // ---- nodes ----
  const nodes = Array.isArray(p["nodes"]) ? p["nodes"] : (err("nodes must be a list"), []);
  const nodeById = new Map<string, GridNode>();
  const feedNodes: Record<string, unknown>[] = [];
  const timerCycles: number[] = [];
  for (const [i, raw] of nodes.entries()) {
    if (!isObj(raw) || !isStr(raw["id"])) { err(`nodes[${i}] needs an id`); continue; }
    const id = raw["id"];
    if (nodeById.has(id)) err(`duplicate node id ${id}`);
    if (!NODE_TYPES.includes(raw["type"] as NodeType)) err(`node ${id}: unknown type ${String(raw["type"])}`);
    if (!city) {
      if (!isVec2(raw["pos"])) err(`node ${id}: pos must be [x, y]`);
    } else {
      if (raw["pos"] !== undefined) err(`node ${id}: a city node has a place, not a pos`);
      const place = raw["place"];
      const kind = isObj(place) && Object.keys(place).length === 1 ? PLACE_KINDS.find((k) => k in place) : undefined;
      if (!isObj(place) || kind === undefined || !isStr(place[kind]))
        err(`node ${id}: place must be exactly one of { pole }, { building }, { post }, { roof }, naming an id`);
    }
    switch (raw["type"]) {
      case "feed":
        feedNodes.push(raw);
        if (raw["capacity"] !== undefined) {
          if (!v5) err(`feed ${id}: a feed's own capacity needs version 5`);
          if (!(raw["capacity"] === null || (isNum(raw["capacity"]) && raw["capacity"] > 0))) err(`feed ${id}: capacity must be null or a positive number`);
        }
        if (raw["name"] !== undefined) {
          if (!v5) err(`feed ${id}: a feed name needs version 5`);
          if (!isStr(raw["name"])) err(`feed ${id}: name must be a non-empty string`);
        }
        break;
      case "breaker":
        if (typeof raw["closed"] !== "boolean") err(`breaker ${id}: closed must be true or false`);
        if (raw["timer"] !== undefined) {
          const c = checkTimer(id, raw, err);
          if (c !== null) timerCycles.push(c);
        }
        break;
      case "switch":
        if (!Array.isArray(raw["outputs"]) || raw["outputs"].length !== 2 || !raw["outputs"].every(isStr)) err(`switch ${id}: outputs must be two line ids`);
        if (raw["selected"] !== 0 && raw["selected"] !== 1) err(`switch ${id}: selected must be 0 or 1`);
        if (raw["relay"] !== undefined && typeof raw["relay"] !== "boolean") err(`switch ${id}: relay must be true or false`);
        if (raw["spring"] !== undefined && typeof raw["spring"] !== "boolean") err(`switch ${id}: spring must be true or false`);
        break;
      case "battery":
        if (!isNum(raw["capacity"]) || raw["capacity"] <= 0) err(`battery ${id}: capacity must be > 0 (seconds of discharge)`);
        if (raw["charge"] !== undefined && (!isNum(raw["charge"]) || raw["charge"] < 0 || (isNum(raw["capacity"]) && raw["charge"] > raw["capacity"])))
          err(`battery ${id}: charge must be between 0 and capacity`);
        if (!isStr(raw["input"])) err(`battery ${id}: input must be the line id on the feed side`);
        break;
      case "fusebox": if (raw["rating"] !== undefined && (!isNum(raw["rating"]) || raw["rating"] <= 0)) err(`fusebox ${id}: rating must be > 0`); break;
      case "lamp": if (raw["load"] !== undefined && (!isNum(raw["load"]) || raw["load"] <= 0)) err(`lamp ${id}: load must be > 0`); break;
    }
    if (raw["timer"] !== undefined && raw["type"] !== "breaker") err(`node ${id}: only a breaker may have a timer`);
    nodeById.set(id, raw as unknown as GridNode);
  }
  if (timerCycles.length > 0) {
    // The map's cycle: when every timer is back where it started (081 TB0; the analyzer's phase is counted over it).
    const cycle = timerCycles.reduce((a, b) => (a / gcd(a, b)) * b);
    if (cycle > TIMER_LIMITS.maxCycleSeconds)
      err(`the timers' cycle is ${cycle} s (the least common multiple of each closed + open); at most ${TIMER_LIMITS.maxCycleSeconds}`);
  }
  if (feedNodes.length === 0) err("at least one feed node is required (found 0)");
  if (feedNodes.length > 1) {
    if (!v5) err(`${feedNodes.length} feeds need version 5 (up to version 4, exactly one feed)`);
    for (const f of feedNodes)
      if (f["capacity"] === undefined) err(`feed ${String(f["id"])}: capacity is required when a map has two or more feeds (null = no limit)`);
    if (p["capacity"] !== null) err("capacity (top level) must be null when a map has two or more feeds; each feed has its own");
    const names = new Map<string, string>();
    for (const f of feedNodes) {
      if (!isStr(f["id"]) || (f["name"] !== undefined && !isStr(f["name"]))) continue;
      const shown = powersourceName(f["id"], f["name"] as string | undefined);
      const other = names.get(shown);
      if (other !== undefined) err(`feeds ${other} and ${f["id"]} would both be shown as "${shown}"; give them different names`);
      else names.set(shown, f["id"]);
    }
  }

  // ---- lines ----
  const lines = Array.isArray(p["lines"]) ? p["lines"] : (err("lines must be a list"), []);
  const lineIds = new Set<string>();
  const degree = new Map<string, number>();
  const linesFrom = new Map<string, Set<string>>();
  const runSpans = new Map<string, readonly unknown[]>();
  for (const [i, raw] of lines.entries()) {
    if (!isObj(raw) || !isStr(raw["id"])) { err(`lines[${i}] needs an id`); continue; }
    const id = raw["id"];
    if (lineIds.has(id) || nodeById.has(id)) err(`duplicate id ${id} (line ids must be unique and not clash with node ids)`);
    lineIds.add(id);
    for (const end of ["from", "to"] as const) {
      const n = raw[end];
      if (!isStr(n) || !nodeById.has(n)) err(`line ${id}: ${end} "${String(n)}" is not a node`);
      else degree.set(n, (degree.get(n) ?? 0) + 1);
    }
    if (isStr(raw["from"]) && raw["from"] === raw["to"]) err(`line ${id}: from and to are the same node`);
    if (isStr(raw["from"])) {
      let s = linesFrom.get(raw["from"]);
      if (!s) linesFrom.set(raw["from"], (s = new Set()));
      s.add(id);
    }
    if (raw["overhead"] !== undefined && typeof raw["overhead"] !== "boolean") err(`line ${id}: overhead must be true or false`);
    if (city) {
      const run = raw["run"];
      if (!isObj(run)) { err(`line ${id}: run must be { spans, drop?, lead? }`); continue; }
      const spans = run["spans"];
      if (!Array.isArray(spans) || !spans.every(isStr)) err(`line ${id}: run.spans must be a list of span ids`);
      else runSpans.set(id, spans);
      for (const k of ["drop", "lead"]) if (run[k] !== undefined && !isStr(run[k])) err(`line ${id}: run.${k} must be an id`);
      const ends = (run["drop"] !== undefined ? 1 : 0) + (run["lead"] !== undefined ? 1 : 0);
      if (ends > 1) err(`line ${id}: run has both a drop and a lead; it may have at most one`);
      if (Array.isArray(spans) && spans.length === 0 && ends === 0) err(`line ${id}: run.spans is empty, so it needs a drop or a lead`);
    }
  }
  for (const [id, n] of nodeById) {
    const d = degree.get(id) ?? 0;
    if (d === 0) err(`node ${id} is not connected to any line`);
    if (n.type === "lamp" && d !== 1) err(`lamp ${id} must be a leaf (exactly one line; has ${d})`);
    if (n.type === "switch") {
      for (const out of n.outputs) {
        if (!lineIds.has(out)) err(`switch ${id}: output ${out} is not a line`);
        else if (!linesFrom.get(id)?.has(out)) err(`switch ${id}: output line ${out} must start at the switch (from: ${id})`);
      }
    }
    if (n.type === "battery") {
      const input = lines.find((l) => isObj(l) && l["id"] === n.input) as Record<string, unknown> | undefined;
      if (!input) err(`battery ${id}: input ${n.input} is not a line`);
      else if (input["from"] !== id && input["to"] !== id) err(`battery ${id}: input line ${n.input} doesn't touch the battery`);
      if (d < 2) err(`battery ${id} needs its input line and at least one far-side line`);
    }
  }

  // ---- faults ----
  const faults = Array.isArray(p["faults"]) ? p["faults"] : (err("faults must be a list"), []);
  const faultIds = new Set<string>();
  const faultAt = new Set<string>();
  for (const [i, raw] of faults.entries()) {
    if (!isObj(raw) || !isStr(raw["id"])) { err(`faults[${i}] needs an id`); continue; }
    const id = raw["id"];
    if (faultIds.has(id)) err(`duplicate fault id ${id}`);
    faultIds.add(id);
    const kind = raw["kind"];
    if (!FAULT_KINDS.includes(kind as FaultKind)) { err(`fault ${id}: unknown kind ${String(kind)}`); continue; }
    const rule = FAULT_RULES[kind as FaultKind];
    const at = raw["at"];
    if (!isStr(at)) { err(`fault ${id}: at must be a node or line id`); continue; }
    if (faultAt.has(at)) err(`fault ${id}: ${at} already has a fault`);
    if (city && raw["span"] !== undefined) {
      if (kind !== "damaged-cable") err(`fault ${id}: span is only for a damaged-cable`);
      else if (!isStr(raw["span"]) || !(runSpans.get(at) ?? []).includes(raw["span"])) err(`fault ${id}: span "${String(raw["span"])}" is not in line ${at}'s run`);
    }
    faultAt.add(at);
    if (rule.at === "line") {
      if (!lineIds.has(at)) err(`fault ${id}: ${kind} must sit on a line, not "${at}"`);
    } else {
      const n = nodeById.get(at);
      if (!n) err(`fault ${id}: "${at}" is not a node`);
      else if (n.type !== rule.at) err(`fault ${id}: ${kind} must sit on a ${rule.at}, but ${at} is a ${n.type}`);
    }
  }

  // ---- targets ----
  for (const k of ["target", "priority"]) {
    if (!Array.isArray(p[k])) continue;
    for (const id of p[k] as unknown[]) {
      const n = isStr(id) ? nodeById.get(id) : undefined;
      if (!n) err(`${k}: "${String(id)}" is not a node`);
      else if (n.type !== "lamp") err(`${k}: ${String(id)} is a ${n.type}, not a lamp`);
    }
  }

  // ---- guide (084 A1): a city puzzle's first-play steps ----
  if (p["guide"] !== undefined) {
    if (!city) err("guide is only for a city puzzle");
    else checkGuide(p["guide"], nodeById, lineIds, faultAt, err);
  }

  // ---- tips (084 T1): a city puzzle's tips box ----
  if (p["tips"] !== undefined) {
    if (!city) err("tips is only for a city puzzle");
    else checkTips(p["tips"], err);
  }

  // ---- salvage, stores, decor ----
  const salvage = Array.isArray(p["salvage"]) ? p["salvage"] : p["salvage"] === undefined ? [] : (err("salvage must be a list"), []);
  const salvageIds = new Set<string>();
  for (const [i, raw] of salvage.entries()) {
    if (!isObj(raw) || !isStr(raw["id"])) { err(`salvage[${i}] needs an id`); continue; }
    if (salvageIds.has(raw["id"])) err(`duplicate salvage id ${raw["id"]}`);
    salvageIds.add(raw["id"]);
    if (!isVec2(raw["pos"])) err(`salvage ${raw["id"]}: pos must be [x, y]`);
    if (raw["part"] !== "random" && !PARTS.includes(raw["part"] as Part)) err(`salvage ${raw["id"]}: part must be bulb | fuse | wire | random`);
  }
  if (p["stores"] !== undefined && (!isObj(p["stores"]) || !isVec2(p["stores"]["pos"]))) err("stores.pos must be [x, y]");
  if (p["decor"] !== undefined) {
    if (!Array.isArray(p["decor"])) err("decor must be a list");
    else for (const [i, d] of p["decor"].entries()) {
      if (!isObj(d) || !Array.isArray(d["path"]) || d["path"].length < 2 || !d["path"].every(isVec2)) err(`decor[${i}].path must be 2+ points`);
    }
  }

  return errors;
}

const GUIDE_STEP_KEYS = ["at", "text", "until"] as const;
const GUIDE_UNTIL_KEYS = ["next", "throw", "repair", "lit", "complete"] as const;
const GUIDE_MAX_STEPS = 12;

/**
 * A city puzzle's `guide` (084 A1; `GuideStep`, `src/core/onboarding.ts`): 1 to 12 steps, each exactly `{ at, text, until }`. `at` is null or a node or line id of the file;
 * `text` a non-empty string of at most `GUIDE_TEXT_MAX` characters; `until` exactly one of `next: true`, `throw: <a breaker without a timer, or a switch>`,
 * `repair: <a fault's at, or a rated fuse box>`, `lit: <a lamp>`, `complete: true`. One message per problem, `guide step N: ...` (N from 1).
 */
function checkGuide(
  guide: unknown,
  nodeById: ReadonlyMap<string, GridNode>,
  lineIds: ReadonlySet<string>,
  faultAt: ReadonlySet<string>,
  err: (m: string) => void,
): void {
  if (!Array.isArray(guide) || guide.length < 1 || guide.length > GUIDE_MAX_STEPS) { err(`guide must be a list of 1 to ${GUIDE_MAX_STEPS} steps`); return; }
  for (const [i, step] of guide.entries()) {
    const e = (m: string) => err(`guide step ${i + 1}: ${m}`);
    if (!isObj(step)) { e("must be { at, text, until }"); continue; }
    if (Object.keys(step).length !== GUIDE_STEP_KEYS.length || !GUIDE_STEP_KEYS.every((k) => k in step)) e("must have exactly the keys at, text, until");
    const at = step["at"];
    if (at !== null && !(isStr(at) && (nodeById.has(at) || lineIds.has(at)))) e(`at "${String(at)}" is not null or a node or line id`);
    const text = step["text"];
    if (!isStr(text) || text.length > GUIDE_TEXT_MAX) e(`text must be a non-empty string of at most ${GUIDE_TEXT_MAX} characters`);
    const until = step["until"];
    const keys = isObj(until) ? Object.keys(until) : [];
    const kind = keys.length === 1 ? GUIDE_UNTIL_KEYS.find((k) => k === keys[0]) : undefined;
    if (!isObj(until) || kind === undefined) { e(`until must have exactly one key: ${GUIDE_UNTIL_KEYS.join(", ")}`); continue; }
    const v = until[kind];
    const n = isStr(v) ? nodeById.get(v) : undefined;
    switch (kind) {
      case "next":
      case "complete":
        if (v !== true) e(`until.${kind} must be true`);
        break;
      case "throw":
        if (!(n !== undefined && ((n.type === "breaker" && n.timer === undefined) || n.type === "switch")))
          e(`until.throw "${String(v)}" is not a breaker without a timer, or a switch`);
        break;
      case "repair":
        if (!(isStr(v) && (faultAt.has(v) || (n !== undefined && n.type === "fusebox" && n.rating !== undefined))))
          e(`until.repair "${String(v)}" is not a fault's at, or a rated fuse box`);
        break;
      case "lit":
        if (n === undefined || n.type !== "lamp") e(`until.lit "${String(v)}" is not a lamp`);
        break;
    }
  }
}

const TIPS_KEYS = ["title", "lines"] as const;

/**
 * A city puzzle's `tips` (084 T1; `PuzzleTips`, `src/core/onboarding.ts`): exactly `{ title, lines }`; `title` a non-empty string of at most `TIPS_TITLE_MAX`
 * characters; `lines` a list of 1 to `TIPS_MAX_LINES` non-empty strings of at most `TIPS_LINE_MAX` characters each. One message per problem, `tips: ...`.
 * Icon tokens (084 TI1): every `{` in a line opens a `{<kind>}` with `<kind>` in `TIP_ICONS`, closed on the same line; at most `TIPS_ICONS_PER_LINE` a line;
 * the length is counted with the tokens taken out.
 */
function checkTips(tips: unknown, err: (m: string) => void): void {
  const e = (m: string) => err(`tips: ${m}`);
  if (!isObj(tips)) { e("must be { title, lines }"); return; }
  if (Object.keys(tips).length !== TIPS_KEYS.length || !TIPS_KEYS.every((k) => k in tips)) e("must have exactly the keys title, lines");
  const title = tips["title"];
  if (!isStr(title) || title.length > TIPS_TITLE_MAX) e(`title must be a non-empty string of at most ${TIPS_TITLE_MAX} characters`);
  const lines = tips["lines"];
  if (!Array.isArray(lines) || lines.length < 1 || lines.length > TIPS_MAX_LINES) { e(`lines must be a list of 1 to ${TIPS_MAX_LINES} strings`); return; }
  for (const [i, line] of lines.entries()) {
    if (!isStr(line)) { e(`line ${i + 1} must be a non-empty string of at most ${TIPS_LINE_MAX} characters`); continue; }
    const { parts, bad } = scanTipLine(line);
    for (const token of bad) e(`line ${i + 1}: "${token}" is not an icon`);
    const icons = parts.filter((part) => "icon" in part).length;
    if (icons > TIPS_ICONS_PER_LINE) e(`line ${i + 1}: at most ${TIPS_ICONS_PER_LINE} icons`);
    const textLength = parts.reduce((n, part) => n + ("text" in part ? part.text.length : 0), 0);
    if (textLength > TIPS_LINE_MAX) e(`line ${i + 1} must be a non-empty string of at most ${TIPS_LINE_MAX} characters`);
  }
}

/**
 * Reads a tips line's icon tokens (084 TI1): the line split in order into words and icons, and each `{` that does not open a known `{<kind>}` closed on the
 * same line (from the `{` to its `}`, or to the next `{` or the line's end if it is not closed). A bad token stays in the words.
 */
function scanTipLine(line: string): { parts: TipLinePart[]; bad: string[] } {
  const parts: TipLinePart[] = [];
  const bad: string[] = [];
  let text = "";
  let i = 0;
  while (i < line.length) {
    const open = line.indexOf("{", i);
    if (open < 0) { text += line.slice(i); break; }
    text += line.slice(i, open);
    const close = line.indexOf("}", open + 1);
    const next = line.indexOf("{", open + 1);
    if (close < 0 || (next >= 0 && next < close)) {
      const end = next >= 0 ? next : line.length;
      bad.push(line.slice(open, end));
      text += line.slice(open, end);
      i = end;
      continue;
    }
    const kind = line.slice(open + 1, close);
    if ((TIP_ICONS as readonly string[]).includes(kind)) {
      if (text) parts.push({ text });
      text = "";
      parts.push({ icon: kind as TipIcon });
    } else {
      bad.push(line.slice(open, close + 1));
      text += line.slice(open, close + 1);
    }
    i = close + 1;
  }
  if (text) parts.push({ text });
  return { parts, bad };
}

/** A tips line split in order into `{ text }` and `{ icon }` parts, no empty text parts (084 TI1); the box draws from this, so it reads a token as the loader does. */
export function tipLineParts(line: string): TipLinePart[] {
  return scanTipLine(line).parts;
}

/** A feed as every part reads it: its id, its display name, and the limit it is judged against (ticket 015). */
export interface FeedInfo {
  id: string;
  /** The feed's `name`, else its id with underscores as spaces (`powersourceName`). */
  name: string;
  /** The feed's own `capacity` if it has the key (null included), else the puzzle's top-level `capacity`. */
  capacity: number | null;
}

/**
 * Every feed of a valid puzzle, in the order they appear in `nodes`. The one place the capacity rule lives:
 * a one-feed map with no feed `capacity` gives `[{ id, name, capacity: puzzle.capacity }]`, exactly as before.
 */
export function puzzleFeeds(puzzle: Puzzle): readonly FeedInfo[] {
  const out: FeedInfo[] = [];
  for (const n of puzzle.nodes) {
    if (n.type !== "feed") continue;
    out.push({ id: n.id, name: powersourceName(n.id, n.name), capacity: n.capacity !== undefined ? n.capacity : puzzle.capacity });
  }
  return out;
}
