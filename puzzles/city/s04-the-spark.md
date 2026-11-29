# 04 · The spark — design note (series v1, puzzle 4)

A new puzzle designed on the city (ticket 081 section N1; `puzzles/series-v1.md`, row 4). It has no schematic and no `from`. **Re-laid by ticket 084 E2a** (28 Nov 2026) with a teaching trap and a tips box; what changed is in *The re-lay* below.

Buildings are named as the game names them (084 A1): **Building 1** is the target (`granary`), **Building 2** the tribe's home (`home`), **Building 3** the big building down the east street (`works`). The source of power is "the power source" (Josh, 28 Nov 2026, on a card: "Power source (Recommended)"); `feed` is its id in the file.

- **New concept:** a damaged cable, and that faults are read by current. A break sparks only while its line is live; a dark line shows nothing, broken or not. A wire mends it.
- **The reasoning move:** bring power to the dark line first, then mend what shows.
- **Builds on:** 1 (trace the target's wire back; a breaker), 2 (the switch: one line lit means the other dark), 3 (the load numbers; too much load is a brownout).
- It uses no fuse box, relay, spring, battery or second power source; one fault, one part. The one breaker is the trap's, and is no part of the win.

## The re-lay (ticket 084 E2a)

Josh, 28 Nov 2026, on a card: "Both (Recommended)": s04 to s10 are re-laid so each has a tempting wrong move that visibly fails, with the notice saying why. A first-time player had cleared the early stages by clicking at random.

- **Before:** two clicks in a forced order and nothing else to click. The only wrong move was clicking the dark line, whose sign was "nothing changed", which 084 E2 does not count.
- **Added:** `br_works`, an open breaker two poles past Building 2 on the east street, and `works` (Building 3, load 2) one pole past it; `j_home`, the plain pole where Building 2's drop leaves the street wire. `sw_1`'s first output is now the street wire `l_z5` (it was `l_home`, which is now Building 2's drop from `j_home`).
- **Unchanged:** every id the old file had (`feed`, `sw_1`, `home`, `granary`, `l_feed`, `l_home`, `l_gran`, `f_cut`), the district, the power source's pole, the target's line and its break, the kit, the capacity, and the solution `sw_1`, `repair:l_gran`.
- **Later stages that lean on this one:** 5 (a spark is a break a wire mends; there it is the wrong place for the wire), 7 and 9 (bring power to a dark line, then mend what shows), 13 (reading a fault from its far side). The lesson is unchanged, and no later stage is edited.

## Where it stands

- City: 6 x 6 seed 1, one-way on. **District: `block:3:0`**, at the corner where `z:5` meets `x:0`. The power source stands across `z:5`.
- Capacity **3**, as before the re-lay: its own 2, and 1 for the 1 scenery building its solution lights. It is set by hand and must stay 3: do not run `npm run fit -- --raise` on this file again, or the trap's sum (2 lit at the start, Building 3's 2 more, 4 of 3) no longer holds.
- Target: `granary`. Priority: `home`. Parts: **1 wire**.
- Every lamp is a building fed by its drop. `npm run check puzzles/city/s04-the-spark.city.json` passes it with W1's rules (it uses no roof).
- **Each piece stands on a run** (Josh, 26 Nov 2026: "the breaker box rests on a split"). `br_works` is on `pole:z:5:lo:60.50`, which carries two spans and no building's drop. `sw_1` is on the corner pole, which carries its own three wires and nothing else.

| Node | Type | Place | Metres (x, z) |
| --- | --- | --- | --- |
| `feed` | feed (the power source) | pole `pole:z:5:hi:27.50` (crossing, block:5:0, across `z:5`) | 185.75, 27.50 |
| `sw_1` | switch, on `l_z5` | pole `pole:z:5:lo:27.50` (end, block:3:0, +x side) | 169.25, 27.50 |
| `j_home` | junction | pole `pole:z:5:lo:38.33` (slot) | 169.25, 38.33 |
| `home` | lamp, load 1 (Building 2) | building `block:3:0/a\|outer\|+x\|32,6`, by its drop from `j_home`'s pole | 165.00, 37.50 |
| `granary` | lamp, load 1, **target** (Building 1) | building `block:3:0/a\|outer\|-z\|26,5`, by its drop from `pole:x:0:hi:139.17` | 137.50, 25.00 |
| `br_works` | breaker, **open** | pole `pole:z:5:lo:60.50` (slot, two spans, no drop) | 169.25, 60.50 |
| `works` | lamp, **load 2** (Building 3) | building `block:3:0/b\|outer\|+x\|32,12`, by its drop from `pole:z:5:lo:70.83` | 165.00, 72.50 |

| Line | From → to | Span chain | Length, m |
| --- | --- | --- | --- |
| `l_feed` | `feed` → `sw_1` | 1 span: crossing (over `z:5`) | 16.50 |
| `l_z5` | `sw_1` → `j_home` | 1 span: along `z:5` | 10.83 |
| `l_home` | `j_home` → `home` | drop | — |
| `l_gran` | `sw_1` → `granary` | 3 spans: corner (into `x:0`), along, along, + drop | 32.88 |
| `l_br` | `j_home` → `br_works` | 2 spans: along `z:5` | 22.17 |
| `l_works` | `br_works` → `works` | 1 span: along `z:5`, + drop | 10.33 |

Fault: `f_cut`, a damaged cable on `l_gran`, on its **second** span (`pole:x:0:hi:162.50` to `pole:x:0:hi:150.83`), 10 to 21 m along the line.

Scenery (section S), 2 buildings, each 1:

| Building | Hangs on | Live when |
| --- | --- | --- |
| `block:3:0/a\|outer\|-z\|30,5` | `l_gran`'s first carrier pole, before the cut | the switch is on `x:0` |
| `block:5:0\|outer\|-x\|38,9` (across `z:5`) | `l_br`'s carrier pole, between Building 2 and the breaker | the switch is on `z:5` (so from the start) |

## The intended read from the default camera

The camera opens on `block:3:0` and its four streets. **Building 1 is on `x:0`, three poles round the corner from `z:5`** (33 m of wire from the corner pole), carrying the target mark. The power source's pole is across `z:5` from that corner.

1. The power source's wire crosses `z:5` to `sw_1`, the corner pole. Pulses run from it down `z:5`: Building 2 is lit, a house across the street is lit, and the pulses stop at an **open breaker**; one pole past it stands Building 3, big and dark. The line round the corner along `x:0` to Building 1 is dark from end to end. The power source reads **2 of 3**; one wire is in hand.
2. The breaker reads **+2, in red**: Building 3 is a 2, and 2 more on 2 of 3 is too much (3's lesson). It is not on Building 1's wire in any case: trace Building 1's wire back and it goes round the corner to the switch.
3. Nothing on screen is marked broken. Building 1's line is not live, and that is all that can be said of it.
4. Throw `sw_1`. Building 2 and the house across the street go dark. Pulses run round the corner into `x:0`; the first house lights; one span on, the pulses stop at a spark. Building 1 is still dark. 1 of 3. The break's number reads +1.
5. Click the spark. The wire is spent, the pulses run on, and Building 1 lights gold. 2 of 3. **Win.**

## The trap

**The open breaker beside dark Building 3 is the one thing on screen that puzzle 1 taught the player to click; closed, it is too much load.** At the start Building 1 is dark, the wire to it shows nothing to click, and an open breaker is pulsing on a live wire with a big dark building just past it. Close it and every building flickers, none counts as lit, and the notice reads **"Too much load: 4 of 3"** (Building 2, the house across the street, and Building 3's 2). Nothing is lost: click the breaker again and the flicker stops.

- **Readable:** the flicker, the power source's reading at 4 of 3, the notice, and before the click the breaker's own number, +2 in red.
- **Recoverable:** the same breaker, one click. No part is at risk and no Undo is needed.
- **What it teaches:** a dark building is not always the job, and an open breaker is not always the way. Building 1's wire has no breaker on it; the dark line has to be given power by the switch before anything on it can be read.

The breaker is dark once the switch is thrown, so closing it then changes nothing on screen, and the win stands with it open or closed. Closed while dark and then met again by the power (the switch thrown back) it is the same brownout with the same notice; the check block holds both.

**Still true, and no longer the trap:** clicking the dark line with the wire in hand does nothing. No break shows on it and no repair is taken; the wire is still in hand after any number of tries. 084 E2 does not count a wrong move whose only sign is "nothing changed", which is why the breaker was added.

**Why a breaker and a brownout, when this stage's lesson is the break.** The failures the game can explain are a brownout, a fuse blow, a repair short of parts and a refused relay. The fuse and the relay are not met yet, and a wire spent in the wrong place is puzzle 5's lesson and its first dead end. That leaves the brownout, which puzzle 3 has just taught, and it costs nothing to take back.

## The numbers (section V)

Read from `loadPreview` on the conversion. **One is red: `br_works`, +2**, at the start. `sw_1` reads +0 there: it gives up Building 2 and the house across the street (2) and counts the house on `x:0` and Building 1 (2), the unread break counted as sound, so it promises Building 1 (the plan: "a number can read high, never low"). After the throw the reading is 1 of 3, not 2: the switch now reads +1 (back to `z:5`), `br_works` +0 (it is dark), and the break has a number of its own, +1: the load was promised, and the break is what holds it back. With the breaker closed while dark, the switch's way back reads +3 in red.

## The tribe's homes

Building 2 (`home`, priority) is lit at the start and **dark at the win**: the switch sends power down `z:5` or `x:0`. A scenery house on `x:0` is lit in its place.

## Series rules

- Size 1 fault / wire / 1 switch, **1 breaker** (the row's size, and 084 E2a's breaker). Own buildings: 3. Faults: 1.
- No fuse box, so no fuse blow.
- **Kit: 1 wire.** Puzzle 3's kit is empty and puzzle 5's is 2 wires: no repeat.
- Heavy building: Building 3, the works (load 2), new with the re-lay. Puzzle 3's was the kiln, so the heavy building is not the same one two puzzles running; puzzle 5 has none.
- **Shrine count: 1 of 5** (puzzle 1; the target here is the granary).
- District `block:3:0`; puzzle 3 is on `block:8:1`, puzzle 5 on `block:8:7`. The power source's pole and one scenery house are across `z:5` on `block:5:0`, which no series puzzle uses.

## Tips (ticket 084 E2a, section T)

The file's `tips` is the box that opens when the stage opens (084 T3). A `{kind}` in a line is an icon token (084 TI): the box draws the overlay's own icon where it stands. This stage's new mechanic is the damaged cable.

**Title:** "New: the broken cable"

| # | Line | Icons | Why it is there |
| --- | --- | --- | --- |
| 1 | "A cable can be broken. A break {break} sparks, and no power gets past it." (66 without the token) | the red ✕ of a break | What the new thing is and what it does to the power, with its icon beside the word. |
| 2 | "A break only shows while power reaches it. A dark wire shows nothing, broken or not." (84) | none | The rule of the stage: faults are read by current. It is why Building 1's line shows nothing at the start. |
| 3 | "Click a break to mend it. That spends one wire from the parts you carry." (72) | none | How it is mended and what it costs: the first part the player spends. |

**What it does not say.** That the switch is how power gets to the dark line, where the break is, or anything about the breaker, Building 3 or the load: the solution and the trap are untouched.

## Expected numbers

`npm run analyze puzzles/city/s04-the-spark.city.json`:

| | Before 084 E2a | Now |
| --- | --- | --- |
| States | 3, exhaustive | 6, exhaustive |
| Solvable | yes | yes |
| Fewest clicks | 2 (`sw_1`, `repair:l_gran`) | 2 (the same) |
| Winning click orders | 1 | 1 |
| Winning configurations | 1 | **2** (the switch on `x:0` and the break mended, with `br_works` open or closed: it is dark there) |
| Parts used | wire (1 of 1) | wire (1 of 1) |
| Power source at the shortest win | 2 of 3 | 2 of 3 |
| Fuses that blow | none | none |
| Dead-end states | 0 of 3 (0.0%) | 0 of 6 (0.0%) |
| First moves that lead only to dead ends | none | none |
| First moves the simulator takes | `sw_1` only | `sw_1`, `br_works` |
| Hidden at the start | the break | the break itself, on a line that is plainly dark; one free throw shows it, and nothing can be spent before it shows |

Loads, replayed on the conversion: start 2 of 3; `br_works` 4 of 3, brownout; `sw_1` 1 of 3; win 2 of 3.

**The obvious wrong first move:** `br_works`. Read, replayed through the play layer and the notice code (`createMapPlay`, `noticeFor`): every lamp flickers, the reading is 4 of 3, and the notice is "Too much load: 4 of 3". Recovered by `br_works` again (2 of 3, the brownout clears), then `sw_1`, `repair:l_gran`. No part is spent and no Undo is used. The check block replays it.

**The other wrong first move:** clicking the dark line to mend it. Read: nothing happens and the wire count does not move (the play layer takes no click: no break is readable there). Recovered by doing nothing.

Salvage, trips and walking: n/a (map scope).

## Check

```check
{
  "clickSeconds": 1,
  "solution": ["sw_1", "repair:l_gran"],
  "traps": [
    { "name": "close the breaker by Building 3: too much load, 4 of 3",
      "moves": ["br_works"],
      "expect": { "brownout": true, "complete": false },
      "recover": ["br_works", "sw_1", "repair:l_gran"] },
    { "name": "the breaker closed while dark, then the switch thrown back: too much load, 4 of 3",
      "moves": ["sw_1", "br_works", "sw_1"],
      "expect": { "brownout": true, "complete": false },
      "recover": ["sw_1", "repair:l_gran"] },
    { "name": "the switch alone",
      "moves": ["sw_1"],
      "expect": { "readable": ["f_cut"], "lit": [], "brownout": false, "complete": false },
      "recover": ["repair:l_gran"] }
  ]
}
```

## To watch when Josh plays it

- Whether the open breaker draws the first click, and whether "Too much load: 4 of 3" with the flicker says why without help.
- Whether the breaker and Building 3 read as beside the job or as clutter on a stage whose lesson is the break. This stage now has two things to learn from (the break, and a breaker that is not for you); if that is one too many, the breaker can go and the stage is back to its two forced clicks.
- Whether the dark line says "not live" or "broken" to him before the throw.
- The win stands with the breaker closed (it is dark). Whether that reads as untidy.

## What it taught us

- Josh, 26 Nov 2026, after playing it (the layout before 084 E2a, without the breaker and Building 3): "Puzzle 4 is good."
