# Grid puzzle schema (draft 5)

Draft 5 (ticket 015) allows **more than one feed** (powersource) on a map, each with its own `capacity` and an optional display `name`; see [Several powersources](#several-powersources-draft-5). It is additive: every draft 3/4 file means exactly what it did, and `version` is 3, 4 or 5. A file needs `version: 5` only to use a feed `capacity`, a feed `name`, or a second feed.

Draft 4 adds the **battery** node and the **relay** switch (ticket 008), and the optional **spring** flag on switches (ticket 013; no version bump, files without it are unchanged); `version` is 3 or 4. An absent or empty `target` means every lamp.

This schema is the plain map `src/grid/` plays. The files the game loads are city puzzles in `puzzles/city/` (see *City puzzles*); schematic files remain only as test fixtures in `puzzles/fixtures/` (084 M6; Josh, 28 Nov 2026: "Remove them too").

A puzzle is one JSON file (a fixture in `puzzles/fixtures/`, or a city file's converted map). The same graph describes a **map** (the power-routing minigame: a town section seen whole) and a **street** (the later layer where Enoch walks it); `scope` says which. In the 3D game a map file becomes `levels/<name>.grid.json`. Nothing in it refers to 2D drawing except `pos`.

```jsonc
{
  "id": "shrine-circuit",
  "name": "The shrine circuit",
  "version": 3,
  "scope": "map",                   // "map" (the minigame) or "street" (the outer loop, later)
  "capacity": 4,                    // max total lamp load the feed carries; null = unlimited (multi-feed: null, see draft 5)
  "startingParts": ["wire"],        // what Enoch brought; repairs consume these
  "target": ["shrine"],             // lamp ids the priests want lit; all lit + no brownout = win
  "priority": ["street_1"],         // optional: lamps the tribe wishes stayed lit (score, not win)

  "nodes": [
    { "id": "feed",     "type": "feed",     "pos": [0, 0] },
    { "id": "br_main",  "type": "breaker",  "pos": [2, 0], "closed": true },
    { "id": "j1",       "type": "junction", "pos": [4, 0] },
    { "id": "fb_A",     "type": "fusebox",  "pos": [6, 2], "rating": 3 },     // max load it carries
    { "id": "sw_1",     "type": "switch",   "pos": [6, 0], "outputs": ["l_a", "l_b"], "selected": 0 },
    { "id": "shrine",   "type": "lamp",     "pos": [14, 0], "load": 1 }
  ],

  "lines": [
    { "id": "l_a", "from": "sw_1", "to": "j_dead" },
    { "id": "l_b", "from": "sw_1", "to": "j4", "overhead": true }     // overhead: street scope, needs a climb
  ],

  "faults": [
    { "id": "f1", "at": "j_dead", "kind": "dead-junction" },
    { "id": "f2", "at": "l_b",    "kind": "damaged-cable" }
  ],

  "decor": [ { "path": [[14, 4], [16, 5]] } ],   // optional: decorative wires that are NOT grid cables

  // street scope only
  "start": [1, 0], "night": { "minutes": 15 }, "satchel": 4,
  "favor": { "start": 0, "draw": 2, "offer": 1, "reward": 6 }, "lampReach": 5,
  "salvage": [ { "id": "s1", "pos": [8, 3], "part": "bulb" } ],
  "stores": { "pos": [1, 2] }
}
```

## Node types

| type | Conducts | Notes |
| --- | --- | --- |
| `feed` | source | Power originates here. Up to draft 4, exactly one per puzzle and the top-level `capacity` is its limit. Draft 5: one or more; optional `capacity` (number or null, overrides the top level; **required** on every feed when there are two or more) and `name` (screen name, e.g. `"North"`; absent = the id with underscores as spaces). |
| `breaker` | when `closed` | The player toggles it. Cuts everything downstream. Marked by the tribe. With a `timer` it is a **timed breaker** (ticket 081 TB): `{ "closed": 6, "open": 6, "offset": 0 }`, whole seconds, each share 2 to 30. Its clock throws it, never the player (a click is refused). It is closed for `closed` s, then open for `open` s, repeating; `offset` (default 0, a whole number below `closed + open`) is where in that cycle it stands when the clock starts, and the node's `closed` must be where it stands there. Only a breaker may have a timer, and the map's cycle (the least common multiple of every timer's `closed + open`) is at most 60 s. No version bump: a file without a timer is unchanged. |
| `switch` | to `outputs[selected]` only | Sends power down one of two lines leaving it. Marked by the tribe. With `"relay": true` it can only be thrown while current reaches it, and stays where it was thrown after power is lost. With `"spring": true` it returns to its file `selected` whenever no current reaches it (a blown fuse upstream, an open breaker, a battery going flat) and stays thrown only while powered; the tribe marks it with a coiled ribbon. A switch can be both `relay` and `spring`. |
| `battery` | see note | `capacity` (seconds), optional `charge` (default 0), `input` (the line on the feed side). Charges at 1/s while the feed's current reaches it through `input` and it is not released. Click to **release**: it powers every other line at the node for `charge` seconds (draining at 1/s), then goes flat; click again to stop early. A released battery is a time limit, not a load limit: its far side doesn't count toward the feed's capacity unless the feed also reaches it. |
| `fusebox` | unless faulted or overloaded | Takes a fuse. `rating` is the load it carries; more and it blows when powered (a new `blown-fuse` fault). Absent = never blows. |
| `junction` | unless faulted | A split or bend. Can carry a `dead-junction` fault. |
| `lamp` | **leaf** | An endpoint with `load` (default 1). Lit when power reaches it, it has no fault, and the section isn't browned out. Never blocks. |

A node or line with an unrepaired fault does not conduct (except a lamp, which simply stays dark).

## Fault kinds

| kind | at | part | Signature on a live map |
| --- | --- | --- | --- |
| `dead-lamp` | a `lamp` | bulb | Pulses reach the post; the lamp is dark |
| `blown-fuse` | a `fusebox` | fuse | Pulses in, none out |
| `damaged-cable` | a line | wire | Pulses run up to a sparking break and stop. Sparks only while the line is live. |
| `dead-junction` | a `junction` | wire × 2 | Pulses in, none out, no fuse to blame |

Hold times (2 / 3 / 4 / 5 s) are in `FAULT_RULES` for the street layer; in map scope a repair is instant on click.

## Rules the simulator derives (never authored)

- **Every readable fault gives off a signal** (Josh, 27 Oct 2026, ticket 011): a damaged cable sparks (loudest), a dead junction fizzes across its stubs, a blown fuse buzzes, a dead lamp flickers red at the socket. Unreadable faults show nothing. A fault that needs more than one part is drawn with one gap per part. A lamp's brightness scales with its load (2–3× for load 3). This replaces the GDD's Draft line "sparks only on damaged cables".
- **Readable:** a fault is readable only when current reaches it. Everything downstream of an unrepaired blocking fault is dark and gives no information. A dead branch's faults are discovered when a switch or repair brings power to it.
- **Brownout:** if the total `load` of lamps that would be lit exceeds `capacity`, the section browns out: every lamp counts as dark and flickers. Shed load with breakers and switches. Lamps with faults don't count toward load.
- **Fuse load:** the simulator reports each fusebox's live load (`fuseLoad`): the total load of lamps lit by the feed's own flow downstream of it. The renderer draws it as a bar against `rating` (ticket 012).
- **Fuse blow:** when power is applied, a fusebox whose downstream would-be-lit load exceeds its `rating` gains a `blown-fuse` fault. Checked before brownout.
- **Nearer feeder carries the lamp:** current spreads from the feed breadth-first, so a lamp (or any node) reachable through two fuseboxes or both arms of a ring is carried by exactly one path: the one with the fewest hops (lines) from the feed; on a tie, the one the simulator reaches first, since at each node it follows that node's lines in the order of the file's `lines` list. Its load counts toward that fusebox only (for `fuseLoad`, the blow check and `wouldBlow`). Designers depend on this: to put a ring lamp under a given fuse, make that side shorter, or list its line first.
- **Spring switches:** after every settle (including one where a fuse just blew), each `spring` switch that no current reaches (from the feed or a released battery) returns to its file `selected`; if that moves current elsewhere, the settle repeats until no spring switch moves. A return emits `switch:thrown` with `spring: true`, is not an action, and is not an undo step (undo restores positions as before). A powered spring switch stays where the player put it.
- **Would blow again (`wouldBlow`):** for each fusebox with a readable blown fuse, the load it would carry if a fuse were fitted now with nothing else changed, when that exceeds its `rating`; 0 if the new fuse would hold. The hover prompt warns *would blow again: N load on ≤R*; the repair is still allowed (ticket 013).
- **Win:** every `target` lamp lit **by the feed's own flow** and no brownout. A lamp lit only by a released battery is lit for reading and drawing, but never completes the job: the battery's window is for setting a section, not keeping it lit.
- **Timed breakers, derived rules** (ticket 081 TB; Josh, 26 Nov 2026: "Real seconds (Recommended)", "Breaker, on/off (Recommended)", "Clock only (Recommended)"):
  - **The clock** is the battery's: real seconds (`advance`). It starts at the player's first move (a throw, a repair or a battery release; not Undo or Reset). Before it, every timed breaker stands at its `offset`. `reset` stops it, back to "not started". Two out of phase (closed 6, open 6, offsets 0 and 6) feed two sections in turn.
  - **A flip is a settle, not an action**, and not an undo step. It emits `breaker:thrown` with `timer: true`, then `grid:changed` with reason `"time"`. The settle runs as after a throw: a fuse over its rating blows (the culprit is the largest lamp the flip newly fed), a brownout enters or clears, a spring no current reaches falls back, a relay keeps its place, and a battery charges only while its input is live.
  - **Flips at one moment are one settle**: every timer flipping at the same instant flips, then the grid settles once, so an alternating pair is never closed together or open together.
  - **Time is not undoable**: `undo` restores the other breakers, the switches, the faults and the parts, and leaves the clock and every timed breaker where they are.
  - **Faults hide faults**: nothing past an open timed breaker reads, so a fault there is readable, and repairable, only while its window is open.
  - **The Relight can't be interrupted**: the win is judged after every settle, flips included, and once the job is complete the clock stops (no flip, no event).
  - **The check block** never clicks a timed breaker; `wait:<seconds>` lets its flip come.
- **Battery, derived rules:** the feed's current never passes through a battery to its far side (the battery is a dead end for the feed, so faults on its far side are hidden until it is released). A battery charges only from the feed's own flow, never from another battery. A released battery's far side is free of fuse and brownout checks. A flat battery starts recharging at once if the feed reaches it. Time is not undoable: `undo` leaves charge and released state alone and can move a relay that is now dead; `release` is not an action. `reset` returns every battery to the file's `charge`.

## Several powersources (draft 5)

Ticket 015; the rules below are **Draft**, Josh's to tune after playing. The simulator implements them in 015 part A; until then a multi-feed file validates but does not play. With one feed and no feed `capacity`, every rule reduces to the ones above.

```jsonc
{
  "version": 5,
  "capacity": null,                                   // unused on a multi-feed map; must be null
  "nodes": [
    { "id": "north", "type": "feed", "pos": [0, 0],  "capacity": 2, "name": "North" },
    { "id": "south", "type": "feed", "pos": [0, 10], "capacity": 4, "name": "South" }
    // ...
  ]
}
```

**Validation.** Two or more feeds need `version: 5`, a `capacity` key on every feed (`null` = no limit is allowed beside a limited feed), and a top-level `capacity` of `null`. A feed `capacity` or `name` on any map needs `version: 5`. `capacity` is null or a positive number; `name` a non-empty string. No two feeds may show the same name. A one-feed draft-5 map may give its feed its own `capacity`, which overrides the top level. `puzzleFeeds(puzzle)` (src/core/load.ts) is the one place that resolves each feed's name and limit.

1. **Separate pools.** Each feed is judged against its own `capacity`. Capacities never add into one shared pool.
2. **Nearest feed carries it.** Current spreads breadth-first from **all feeds at once**, seeded in the order the feeds appear in `nodes`. Every powered node and line is carried by exactly one feed: the one with the fewest hops to it; on a tie, the earlier feed in `nodes`, then the file's `lines` order (as in *Nearer feeder carries the lamp*). A lamp's load counts toward that feed only, and toward the fuseboxes on that path only. Where two feeds' flows meet, the meeting line is live and carries no load across. The simulator reports the carrier as `feedOf`.
3. **Brownout per feed, whole section.** A feed is over when the load it carries exceeds its `capacity`. If **any** feed is over, the whole section browns out as before: every lamp flickers, none count as lit.
4. **Fuses** are unchanged: a fusebox's load is the load carried through it, whichever feed it comes from.
5. **Batteries** charge from any feed's flow reaching their `input`. A released battery's far side counts toward no feed and is free of fuse and brownout checks.
6. **Win:** every target lamp lit by some feed's flow (not only a released battery) and no feed over.
7. **Reading, spring switches, relays:** "current reaches it" means any feed or a released battery. A fault can be read from either side; a blown fuse between two feeds shows current in on both sides and none through.
8. **Existing maps** (one feed, no feed `capacity`) behave identically.

**State.** The simulator's `GridState` adds `feeds` (per feed id, in file order: `{ load, capacity, over }`) and `feedOf` (powered id → carrying feed). `load` stays the total; `capacity` becomes the sum of the feeds' limits (null if any is null), a summary only.

**Player-facing words** (src/core/words.ts, tickets 014/017/015): `load` is shown as *LvN Lamp*, `rating` as *LvN Fuse*, `capacity` as *LvN Powersource*. On a multi-feed map a feed is *North · Lv4 Powersource* and a lamp's carrier *Lv2 Lamp · on North*.

## Events

`grid:changed`, `breaker:thrown`, `switch:thrown`, `fuse:blown`, `repair:completed`, `grid:brownout` (entered or cleared; on a multi-feed map it carries `over`, the ids of the feeds over their capacity in file order, empty when cleared, and also fires when that set changes during a brownout; absent on one-feed maps), `battery:released`, `battery:flat`, `job:completed`. `switch:thrown` carries `spring: true` when a spring switch returned on its own. `fuse:blown` carries `load`, `rating`, `culprit` (the lamp the action newly fed, largest load if several, or null) with its `path` from the fuse, and `lamps`: every lamp whose load counted toward `load` when it blew (powered by the feed's flow, downstream of the fusebox, not faulted, load > 0, lamps already lit included), each with its line path from the fuse, in flow discovery order; their loads sum to `load` (ticket 016). Street scope later adds the night events.

## Design checks (ticket 027)

A design note (`puzzles/city/<id>.md`) may carry one **check block**: a fenced code block tagged `check` holding JSON. It is the designer's claim about the map, made executable. `npm run check puzzles/city/<id>.city.json` (027 D1) replays it on the real simulator, and the gate replays every note's block, so a later simulator change that breaks a map fails CI. It lives in the note, not in a `.json` file, because every `.json` in `puzzles/` is loaded as a map. Types, the parser and the validator are in `src/core/check.ts` (`parseCheckBlock`, `validateCheck`, `parseCheckMove`); only the **first** block tagged `check` in a note is read.

````md
```check
{
  "clickSeconds": 1,
  "solution": ["br_street", "sw_1", "repair:l_b"],
  "traps": [
    { "name": "mend the dead junction first",
      "moves": ["repair:j_dead", "wait:2"],
      "expect": { "readable": ["f2"], "complete": false },
      "recover": ["undo", "sw_1", "repair:l_b"] }
  ],
  "sections": [
    { "id": "street", "nodes": ["feed", "br_main", "j1", "br_street", "fb_A", "j2", "street_1", "street_2", "street_3"], "parts": [] },
    { "id": "shrine", "nodes": ["sw_1", "j_dead", "j4", "flood", "j5", "shrine"], "parts": ["wire"] }
  ],
  "links": [
    { "line": "l_sw", "sides": { "street": { "lamp": { "load": 3, "must": true } }, "shrine": { "feed": { "capacity": 4 } } } }
  ]
}
```
````

**Moves** (strings), played in order from the file's start state:

| move | does |
| --- | --- |
| `<id>` | clicks a breaker or switch (throws it), or a battery (releases it, or stops it early) |
| `release:<battery>` | the same as clicking the battery, said plainly |
| `repair:<node or line id>` | repairs the fault there (spends its part). The id must be the `at` of a fault in the file, or a fusebox with a `rating` (a fuse that may blow in play) |
| `wait:<seconds>` | lets time pass (battery charge and drain); a positive number |
| `undo` | the player's undo |

After every click or repair, `clickSeconds` seconds pass (default **1**, the convention the notes use; `wait:` adds no extra time).

**Fields.**
- `solution` (required): the intended moves. Replayed, they must complete the job.
- `traps` (optional): each `{ name, moves, expect, recover }`, all required. `moves` run from the start; `expect` must then hold; then `recover` runs from that state and must complete the job. Names are unique. `expect` names at least one of:
  - `blown`: fuseboxes (with a `rating`) that gained a blown fault during the moves;
  - `brownout`: true or false;
  - `readable`: fault ids readable after the moves: a file fault's `id`, or `blown-<fusebox>` for a fuse that blew in play;
  - `lit`: lamps lit after the moves;
  - `complete`: only `false` (the trap did not win).
- `sections` (optional, for a large map): `{ id, nodes, parts? }`. Every node is in exactly one section. Each section's `parts` (absent = none) is its share of `startingParts`; together they add up to `startingParts` exactly, as multisets.
- `links` (with `sections` only): every line whose two ends are in different sections is listed once, as `{ line, sides }`. `sides` gives a **stub** for each of the two sections it joins, and no other: what that section sees in place of the link when it is analysed on its own (`npm run analyze -- --sections`, 027 D3):
  - `{ "feed": { "capacity": N | null } }`: power comes in here;
  - `{ "lamp": { "load": N, "must": true? } }`: power must leave here, with this load; `must: true` makes it a target of the sub-puzzle;
  - `"cut"`: the link is open for this section.

The validator returns every problem, one message each. The replay (D1) and the sectioned analysis (D3) read the block only after it validates.

## City puzzles (ticket 081)

A **city puzzle** is a map laid on the pipeline city (`npm run dev`, `?view=3d&city=tiles`): one JSON file `puzzles/city/<id>.city.json`, type `CityPuzzle` (`src/core/citycircuit.ts`). It is today's map with **places instead of positions**. Its shape is checked by `validateCityPuzzle` / `loadCityPuzzle` (`src/core/load.ts`, 081 C1); whether its places and spans exist on the city and its runs join up is checked when it is converted (081 K2c), and the conversion gives the plain map `src/grid/` plays unchanged. `loadPuzzle` refuses a city file (its nodes have no `pos`).

```jsonc
{
  "id": "09-shrine-circuit-city", "name": "09 · The shrine circuit", "version": 3, "scope": "map", "capacity": 4,
  "from": "09-shrine-circuit",           // the schematic it was laid from; absent for a map designed on the city
  "city": { "blocksX": 6, "blocksZ": 6, "seed": 1, "oneWay": true },
  "district": ["b_2_3", "b_2_4"],        // 1 to 4 distinct block ids that touch across a street (CK14)
  "nodes": [
    { "id": "feed",   "type": "feed",    "place": { "pole": "pole:s_h3:lo:4.00" } },
    { "id": "br",     "type": "breaker", "place": { "pole": "pole:s_h3:lo:12.00" }, "closed": true },
    { "id": "shrine", "type": "lamp",    "place": { "building": "bld_41" }, "load": 1 }
  ],
  "lines": [
    { "id": "l_feed", "from": "feed", "to": "br", "run": { "spans": ["span:pole:s_h3:lo:12.00~pole:s_h3:lo:4.00"] } },
    { "id": "l_shrine", "from": "br", "to": "shrine", "run": { "spans": ["span:…", "span:…"], "drop": "bld_41" } }
  ],
  "faults": [ { "id": "f2", "at": "l_shrine", "kind": "damaged-cable", "span": "span:…" } ]
}
```

**Fields** (the rest are a map's, as above):
- `scope` is `"map"`. `start`, `night`, `satchel`, `favor`, `lampReach`, `salvage`, `stores` and `decor` are not part of a city puzzle.
- `city`: the pipeline run it is laid on, `blocksX` and `blocksZ` (positive integers), `seed` (a non-negative integer), `oneWay` (true or false). The pilot is 6 x 6 seed 1, one-way on.
- `district`: 1 to 4 distinct block ids.
- Each node has a `place` of exactly one kind, and no `pos`: `{ "pole": <pole id> }`, `{ "building": <building id> }` (on its drop's wall point) or `{ "post": <span id> }` (a lamp post at the midpoint of that along span). Which node types each place takes is CK12's (fuse boxes, breakers and switches on poles or roof structures; the feed on a pole just outside the district).
- **A city lamp stands on a building, fed by its drop** (Josh, 25 Nov 2026: "instead of lamps, the game should focus on lighting the buildings"; ticket 081 section W). Its line ends on `run.drop`, the drop hangs from the pole the run ends at, and the target the priests want lit is that building. `{ "post" }` and `lead` stay in the types (the conversion and the fixtures know them) but are **not used in `puzzles/city/`**: `npm run check puzzles/city/` fails a lamp on a post, a roof structure or a pole, and a line that ends on a lead, and `npm run fit` offers lamps only drops. The same check holds W1's layout rules: every line reads outward from where it takes its power (`READ_BACK_M` 3 m; a ring line from its own first structure), no job roof span comes within `FEED_CLEAR_M` 6 m of the feed's pole or its entering span, and no two job spans cross.
- Each line has a `run`: `{ "spans": [...], "drop"?: <building id>, "lead"?: <span id> }`, at most one of `drop` and `lead`; `spans` is empty only when there is a drop or a lead.
- A `damaged-cable` fault may name `span`, one of its line's run spans: where the cable is cut (absent: the first). No other fault kind has a `span`.
- A design note's check block works as for any map. A city puzzle laid from a schematic unchanged copies the schematic's block; a reworked one (a new puzzle, 081 answer 4) has its own. **When the schematic's note has no check block** (01 to 16 were written before ticket 027), the city note carries one written from the schematic note's intended read and traps, and it replays the same on the schematic and through the city file's conversion (the same moves complete, the same traps hold and recover).
- **A series puzzle** (ticket 081 section N, series v1: `puzzles/series-v1.md`) is `puzzles/city/sNN-<slug>.city.json` with its note `sNN-<slug>.md`, id `sNN-<slug>` (`s01-first-light`) and name `"NN · <name>"` (`"01 · First light"`). It is designed on the city, so it has **no `from`**: its check block, its capacities (its own buildings' numbers, raised once by `npm run fit -- --raise` for the scenery its solution lights) and its analyzer numbers (`npm run analyze puzzles/city/<id>.city.json`, N0) are its own. **Only series puzzles are stages** (NS): the stage select lists the ids of the form `sNN-...`, in number order; `puzzles/city/` holds only series puzzles: the pilots `01-...` to `16-...`, `city-two-ways-round` and `tb-two-clocks` were removed by 084 A6 (Josh, 28 Nov 2026: "All 25 series puzzles + remove the old puzzles."), and `city-two-ways-round` lives on as a fixture in `puzzles/fixtures/`.
- **`guide`** (optional; ticket 084 D1, **s01 to s03 only for now**): the steps that walk a first-time player through the puzzle, shown one at a time until the stage has been won once (084 D2). A list of 1 to 12 steps, each exactly `{ "at", "text", "until" }` (`GuideStep`, `src/core/onboarding.ts`), checked by `validateCityPuzzle` (084 A1; each problem reads `guide step N: ...`). A schematic map takes no `guide`.
  - `at`: what the step points at, a node id or a line id of the file, or `null` for a step that points at nothing. A target lamp is pointed at by its goal marker; a line with a damaged cable by its break.
  - `text`: a non-empty string of at most 140 characters (`GUIDE_TEXT_MAX`), one or two short plain sentences. Buildings are named by number, "Building 1", as `buildingNames` numbers them (084 A1: the `target` lamps in order, then the `priority` lamps, then the other lamps in `nodes` order), never by lamp id or place name.
  - `until`: what the step waits for, an object with exactly one key: `{ "next": true }` (the player presses Next); `{ "throw": <id> }` (the player throws that breaker or switch; a breaker without a timer, or a switch); `{ "repair": <id> }` (the fault at that node or line is repaired; a fault's `at`, or a rated fuse box); `{ "lit": <lamp id> }` (that lamp is lit; the load check, A1, only asks that the id is a file lamp, and "lit" is as 084 D2 reads it, in `state.lit` with no brownout, so a change to D2's reading changes this line); `{ "complete": true }` (the job completes).
  - A guide never acts for the player: every step waits. In D1's guides there are 3 to 6 steps and the last is `{ "complete": true }`, so the player finishes the job. A text may quote numbers on screen ("2 of 5", "+2"), so a change to the layout, a load or the capacity is a change to the guide. The steps, and why each is there, are in the note's *Guide* section.

  ```jsonc
  "guide": [
    { "at": "feed", "text": "The box with the lightning bolt is the feed. All the power starts here.", "until": { "next": true } },
    { "at": "sw_corner", "text": "Click the switch to send the power down its other wire.", "until": { "throw": "sw_corner" } },
    { "at": "pump_house", "text": "Your turn. Light Building 1.", "until": { "complete": true } }
  ]
  ```

- **`tips`** (optional; ticket 084 T, **only on a stage that brings in a new mechanic**: the thirteen stages listed in `tickets/084-first-play.md`, section T): the box that opens when the stage opens and says in a few plain lines what the new thing is and how it behaves (084 T3 shows it; it closes on "Got it", a Tips button reopens it, and a `guide` starts only when it closes). Exactly `{ "title", "lines" }` (`PuzzleTips`, `src/core/onboarding.ts`), checked by `validateCityPuzzle` (084 T1; each problem reads `tips: ...`). A schematic map takes no `tips`; the conversion drops it (084 A1b).
  - `title`: a non-empty string of at most 40 characters (`TIPS_TITLE_MAX`), in the form "New: the switch" (s01's is "Your first job").
  - `lines`: a list of 1 to 4 paragraphs (`TIPS_MAX_LINES`), each a non-empty string of at most 160 characters (`TIPS_LINE_MAX`), counted with its icon tokens taken out.
  - **Icon tokens** (084 TI): `{<kind>}` in a line draws the overlay's own icon where the token stands, beside the words that name it. `<kind>` is one of `TIP_ICONS` (`src/core/onboarding.ts`): `feed`, `feed-load`, `fuse-load`, `load-delta`, `breaker`, `timer`, `switch`, `relay`, `spring`, `fusebox`, `blown-fuse`, `junction`, `dead-junction`, `battery`, `building`, `dead-lamp`, `goal`, `break`. At most two tokens a line (`TIPS_ICONS_PER_LINE`). Every `{` in a line must open such a token and close on the same line: anything else reads `tips: line N: "{...}" is not an icon`, a third token `tips: line N: at most 2 icons` (084 TI1).
  - **The words:** buildings by number ("Building 1", as in a guide); the source of power is "the power source", never "the feed" (Josh, 28 Nov 2026, on a card: "Power source (Recommended)"; the `{feed}` and `{feed-load}` tokens are code and stay); plain words the game shows; the box explains the rule, never the winning move or the trap. On s01 the first line is the goal, then the breaker. Each line, and why it is there, is in the note's *Tips* section.

  ```jsonc
  "tips": {
    "title": "New: the switch",
    "lines": [
      "A switch {switch} has one wire in and two wires out. It sends the power down one of the two at a time.",
      "Click it to send the power the other way. What was lit on the first wire goes dark: lighting one side costs the other."
    ]
  }
  ```

**Ids** (stable): a pole `pole:<street id>:<lo|hi>:<along_m, 2 decimals>`; a span `span:<pole id a>~<pole id b>`, the two ids sorted; a drop `drop:<building id>`; a street light `light:<street id>:<lo|hi>:<along_m, 2 decimals>`. Roof structures and roof spans get theirs from 081 B1.

**Lines are runs, not bends (CK13 as Josh changed it, 23 Nov 2026: "lines cannot bend, they are runs that go from one structure to another").** A line is a chain of one or more straight spans in order from `from` to `to`, each from one structure to the next, of any kind (along, corner, crossing, and roof spans once typed). It may end on a building's drop or a lamp post's lead. The poles between are **carriers**: they hold no node of the job and the job uses nothing else there, so a city puzzle keeps exactly its schematic's nodes; a corner never becomes a junction. No two lines share a span. A damaged cable is one span of its line.
