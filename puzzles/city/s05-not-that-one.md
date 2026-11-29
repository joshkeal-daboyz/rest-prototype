# 05 · Not that one — design note (series v1, puzzle 5)

A new puzzle designed on the city (ticket 081 section N1; `puzzles/series-v1.md`, row 5). It has no schematic and no `from`. **Gone over by ticket 084 E2a** (28 Nov 2026): the circuit is as built; the trap now ends in a notice that says why, the check block names it, and the stage has a tips box (*The re-lay* below).

Buildings are named as the game names them (084 A1): **Building 1** is the target (`lift`), **Building 2** the tribe's home (`home`), **Building 3** the house past the spark (`neighbour`). The source of power is "the power source" (Josh, 28 Nov 2026, on a card: "Power source (Recommended)"); `feed` is its id in the file.

- **New concept:** scarce parts. A dead junction costs two wires, and the two in hand are all there is; a wire spent on the wrong fault is gone.
- **The reasoning move:** spend only on the wire between the power source and the target. Trace the target's wire back, and mend what is on it and nothing else.
- **Builds on:** 1 (trace the wire back; the open breaker), 2 and 3 (not everything can be lit), 4 (a spark is a break a wire mends).
- It uses no switch, fuse box, relay, spring, battery or second power source, and the power source has room for every state (the most it can draw is 2 of 3).

## The re-lay (ticket 084 E2a)

Josh, 28 Nov 2026, on a card: "Both (Recommended)": s04 to s10 are re-laid so each has a tempting wrong move that visibly fails, with the notice saying why.

- **The circuit is not changed**, and why. This stage already had its tempting wrong move, the spark, and Josh, 26 Nov 2026: "Puzzle 5 is good." What it lacked was the failure saying why: with the spark mended, a click on the dead junction changed nothing on screen, and the shortfall showed only in the hover prompt. Since 084 E1 that click shows the notice **"Needs 2 wires; you have 1."** (084 E1's criterion 4 names this stage as where that line is seen). No node, line, fault, part, load or capacity is different, and the analyzer's numbers are the same.
- **Changed:** the check block's trap is named for the move and its refusal; the note's words (Building N, "the power source"); the tips box.
- **Later stages that lean on this one:** 6 (a part spent in the wrong place is gone), 7 (a dead junction costs two wires: the repair you can't afford), 12 and 13 (scarce wires). The lesson is unchanged, and no later stage is edited.

## Where it stands

- City: 6 x 6 seed 1, one-way on. **District: `block:8:7`**, at the corner where `x:9` meets `z:9`. The power source stands across `x:9`.
- Capacity **3**: its own 3; `npm run fit -- --raise` adds nothing (no scenery building hangs on the job's poles).
- Target: `lift`. Priority: `home`. Parts: **2 wires**.
- Every lamp is a building fed by its drop. `npm run check puzzles/city/` passes it with W1's rules (it uses no roof).

| Node | Type | Place | Metres (x, z) |
| --- | --- | --- | --- |
| `feed` | feed | pole `pole:x:9:hi:482.50` (crossing, block:8:8, across `x:9`) | 482.50, 335.75 |
| `j0` | junction | pole `pole:x:9:lo:482.50` (end, block:8:7, +z side) | 482.50, 319.25 |
| `j_dead` | junction, **dead** | pole `pole:x:9:lo:469.50` (slot) | 469.50, 319.25 |
| `br_lift` | breaker, open | pole `pole:x:9:lo:460.50` (slot) | 460.50, 319.25 |
| `lift` | lamp, load 1, **target** | building `block:8:7/a\|outer\|+z\|90,62`, by its drop from `br_lift`'s pole | 462.50, 315.00 |
| `j_n` | junction | pole `pole:z:9:lo:312.50` (end, block:8:7, +x side) | 489.25, 312.50 |
| `home` | lamp, load 1 | building `block:8:7/b\|outer\|+x\|96,61`, by its drop from `j_n`'s pole | 485.00, 312.50 |
| `neighbour` | lamp, load 1 | building `block:8:7/b\|outer\|+x\|96,58`, by its drop from `pole:z:9:lo:292.50` | 485.00, 292.50 |

| Line | From → to | Span chain | Length, m |
| --- | --- | --- | --- |
| `l_feed` | `feed` → `j0` | 1 span: crossing (over `x:9`) | 16.50 |
| `l_j` | `j0` → `j_dead` | 1 span: along `x:9` | 13.00 |
| `l_br` | `j_dead` → `br_lift` | 1 span: along `x:9` | 9.00 |
| `l_lift` | `br_lift` → `lift` | drop | — |
| `l_n0` | `j0` → `j_n` | 1 span: corner (into `z:9`) | 9.55 |
| `l_home` | `j_n` → `home` | drop | — |
| `l_n` | `j_n` → `neighbour` | 2 spans: along `z:9`, + drop | 20.00 |

Faults (2): `f_j`, a dead junction at `j_dead` (2 wires); `f_n`, a damaged cable on `l_n`, on its first span (`pole:z:9:lo:312.50` to `pole:z:9:lo:302.50`) (1 wire). Both are live from the start, so both are readable from the start.

Scenery (section S): none.

## The intended read from the default camera

The camera opens on `block:8:7` and its four streets. **Building 1 is on `x:9`, two poles along from the corner with `z:9`** (22 m of wire from the corner pole), carrying the target mark. The power source's pole is across `x:9` from that corner.

1. The power source's wire crosses `x:9` to `j0`, the corner pole, and splits. Round the corner into `z:9`: Building 2, lit, at the first pole, then a **spark** on the next span, and Building 3, dark, past it. Along `x:9`: one live span to a junction that **fizzes across two gaps**, a dead span, an open breaker, and Building 1's drop from the breaker's pole. The power source reads 1 of 3; two wires are in hand.
2. Trace Building 1's wire back: drop, `br_lift` (open), one span, `j_dead` (dead, two gaps), one span, `j0`, the power source. The spark is not on it: it is on the wire to Building 3 up `z:9`.
3. Two gaps, two wires. Click `j_dead`: both wires are spent and the span to `br_lift` goes live.
4. Close `br_lift`. Building 1 lights gold. 2 of 3, Building 2 still lit. **Win.** The spark is still sparking, and Building 3 stays dark.

## The trap

**The spark is the loud fault and one wire mends it, but it is on Building 3's line; mend it, and the dead junction on Building 1's wire is refused: "Needs 2 wires; you have 1."** Building 3 lights, which looks like progress, and the job can no longer be won: this is the series' first dead end. The next click is the one that says why. The junction is the only fault left and Building 1 is still dark, so the player clicks it: nothing is spent, and the notice reads **"Needs 2 wires; you have 1."** (084 E1).

- **Readable:** Building 1 still dark, the part count at 1, the junction still showing two gaps, and the notice on the click.
- **Recoverable:** one Undo gives the wire back (a refused click is not a step, so it is one Undo whether or not the junction was clicked), then the solution.
- **What it teaches:** a part spent is gone, and the fault to spend on is the one on the target's own wire.

**Changed from the plan's row** ("the spark beside the target"), and why. The spark is 28 m from Building 1, round the corner on `z:9`, and the fault beside Building 1 is the dead junction (8 m). On a 1-block district the power source's wire comes in at a corner pole and its two lines leave along the block's two streets and do not come back together, so a neighbour's street span cannot lie beside a target on the other line. The only way round is a roof hop, and a roof structure here stands within about 16 m of both poles it joins, so the hop lands among the target line's own poles; I found no lay of it on `block:8:7` and judged the idea unreadable against Josh's P2a notes ("wires untraceable"). What draws the wrong click here is that the spark is the loudest thing on screen (FX2), the cheapest, and the only fault whose number promises light (below).

## The numbers (section V)

**None is red**, and that is the point of 5: the numbers are about load, and this mistake is not a load. At the start the spark reads **+1**, `j_dead` reads **+0** (Building 1 is behind an open breaker) and `br_lift` reads +0. The numbers lean toward the wrong fault; the read that corrects them is the trace. With `br_lift` closed first, `j_dead` reads +1. After the spark is mended, `j_dead` and `br_lift` both still read +0.

## The tribe's homes

Building 2 (`home`, priority) is lit at the start and stays lit at the win: the win costs it nothing. Building 3 is dark at the start and dark at the win. Lighting it is the kind move, and it costs Building 1.

## Series rules

- Size 2 faults / 2 wire / 1 breaker, as the row. Own buildings: 3. Faults: 2.
- No fuse box, so no fuse blow.
- **Kit: 2 wires.** Puzzle 4's kit is 1 wire: no repeat.
- Heavy building: none.
- **Shrine count: 1 of 5** (puzzle 1; the target here is the lift).
- District `block:8:7`; puzzle 4 is on `block:3:0`. Puzzle 6 must not use `block:8:7`.
- Districts used so far, none to be a district again: `block:2:10`, `block:6:1`, `block:8:1`, `block:3:0`, `block:8:7`.

## Tips (ticket 084 E2a, section T)

The file's `tips` is the box that opens when the stage opens (084 T3). A `{kind}` in a line is an icon token (084 TI): the box draws the overlay's own icon where it stands. This stage's new mechanics are scarce parts and the dead junction.

**Title:** "New: parts run out"

| # | Line | Icons | Why it is there |
| --- | --- | --- | --- |
| 1 | "The parts you start with are all there are. A part you spend is gone, and there may not be enough for everything that is broken." (128 without tokens) | none | The rule of the stage: parts are scarce, and spending is for keeps. Puzzle 4 had one wire for one break, so this is the first time it matters. |
| 2 | "A dead junction {dead-junction} stops the power where wires meet. It takes two wires to mend, not one." (87) | the dead junction | The new fault, with its icon beside its name, and its price. |
| 3 | "Click a fault without the parts for it and nothing is spent. A line on screen says what it needs." (97) | none | That a click short of parts is safe and tells you something: it is how the trap explains itself. |

**What it does not say.** Which fault is on Building 1's wire, that the spark is the wrong one, or that Undo gives a part back. Line 1 says there may not be enough for everything; it does not say what to leave broken.

## Expected numbers

`npm run analyze puzzles/city/s05-not-that-one.city.json` (the same before and after 084 E2a: the circuit is not changed):

| | |
| --- | --- |
| States | 6, exhaustive |
| Solvable | yes |
| Fewest clicks | 2 (`repair:j_dead`, `br_lift`) |
| Winning click orders | 2 (either first) |
| Winning configurations | **1** |
| Parts used | wire, wire (2 of 2) |
| Power source at the shortest win | 2 of 3 |
| Fuses that blow | none |
| Dead-end states | 2 of 6 (33.3%): the spark mended, with `br_lift` open or closed |
| First moves that lead only to dead ends | **1**: `repair:l_n` |
| Hidden at the start | nothing: both faults are live and readable |

**The obvious wrong first move:** `repair:l_n`, the spark. Read: Building 3 lights (2 of 3), Building 1 stays dark, one wire is left, and `j_dead` still fizzes across two gaps. The click on `j_dead` that follows is refused and the notice is "Needs 2 wires; you have 1."; the state does not change. Replayed through the play layer and the notice code (`createMapPlay`, `noticeFor`), with `br_lift` open and closed. Recovered by **one Undo** (the wire comes back), then `repair:j_dead`, `br_lift`.

A check block cannot hold a refused move (the replay stops at one and fails the trap), so the trap's moves end on the state the refusal is made in: the spark mended, one wire in hand, `f_j` readable and the job not complete.

Salvage, trips and walking: n/a (map scope).

## Check

```check
{
  "clickSeconds": 1,
  "solution": ["repair:j_dead", "br_lift"],
  "traps": [
    { "name": "mend the spark first; the dead junction is then refused: needs 2 wires, have 1",
      "moves": ["repair:l_n"],
      "expect": { "lit": ["home", "neighbour"], "readable": ["f_j"], "brownout": false, "complete": false },
      "recover": ["undo", "repair:j_dead", "br_lift"] }
  ]
}
```

## To watch when Josh plays it

- Whether the dead junction's two gaps and its prompt say "two wires" before the first click, not only after the wrong one.
- Whether a dead end after one click, with Undo on screen, reads as fair at puzzle 5.
- Whether the spark pulls the first click from 28 m away, or the trap needs the spark nearer Building 1.
- Whether "Needs 2 wires; you have 1." on the junction, after the spark is mended, sends him to Undo.

## What it taught us

- Josh, 26 Nov 2026, after playing it: "Puzzle 5 is good."
