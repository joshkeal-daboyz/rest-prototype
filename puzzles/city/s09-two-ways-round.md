# 09 · Two ways round — design note (series v1, puzzle 9)

A new puzzle designed on the city (ticket 081 section N2; `puzzles/series-v1.md`, row 9). It has no schematic and no `from`. It keeps the idea of the pilot `city-two-ways-round` (which was on `block:6:6`, was never a stage, and lives on as a test fixture in `puzzles/fixtures/`) on a different block, with its own places, targets and numbers. **Gone over by ticket 084 E2b** (28 Nov 2026): the circuit is as built; the trap now ends in a notice that says why, and the check block names it (*The re-lay* below). It has no tips box: the ring is a shape made of pieces already met (084 section T; Josh, T-1: "Leave them out (Recommended)").

Buildings are named as the game names them (084 A1): **Building 1** and **Building 2** are the targets (`shrine`, `meeting_hall`), **Building 3** the tribe's homes (`homes`), **Building 4** the kiln (`kiln`). The source of power is "the power source" (Josh, 28 Nov 2026, on a card: "Power source (Recommended)"); `feed` is its id in the file.

- **New concept:** the ring. The wire goes right round the block and the switch chooses which end the power comes in at. A break does not darken "its line": it darkens everything on the far side of it from the end the power comes in at.
- **The reasoning move:** ask which side of each break each target is on. One mend joins both targets, but only from one end.
- **Builds on:** 1 (a breaker cuts what is past it), 2 (the switch), 3 (the power source's capacity), 4 (a break shows only when current reaches it), 5 (one wire, two breaks: the wire goes where the target's wire is), 7 (a second road to the same place).
- It uses no fuse box, relay, spring, battery or second power source, and reading a break from behind is not the move (the hidden break is found by throwing the switch, from the front).

## The re-lay (ticket 084 E2b)

Josh, 28 Nov 2026, on a card: "Both (Recommended)": s04 to s10 are re-laid so each has a tempting wrong move that visibly fails, with the notice saying why. In chat, the same day: "start E2b".

- **The circuit is not changed**, and why. This stage already had its tempting wrong move, the wire to the spark that shows first. Its failure was on the city at once (Building 2 lit, Building 1 dark, a second spark beside Building 2), but the click that should have finished the job, on that second spark, changed nothing: the shortfall showed only in the hover prompt. Since 084 E1 that click shows the notice **"Needs 1 wire; you have 0."** The second way to go wrong, joining the ring with Building 4 on it, already flickered; its notice now reads **"Too much load: 18 of 12"**. No node, line, fault, part, load or capacity is different, and the analyzer's numbers are the same.
- **Changed:** the check block's traps are named for the move and the notice it ends in, and it gains a third (the switch thrown after the wrong mend: each end reaches one target); the note's words (Building N, "the power source").
- **Not done, and for Josh:** the wrong mend is not red apart from the right moves. At the start the spark and the switch are both red, because the numbers count the hidden break as sound (see *The numbers*); a player who took puzzle 8's lesson, red means "not yet", opens the breaker first and both turn white. So the numbers do not warn of the wrong mend and do not point at the right one. That is the stage's nature (a part spent in the wrong place is not a load), as it was on puzzles 5 and 6.
- **Later stages that lean on this one:** 11 (a break as the open point of a ring between two fuse boxes), 13 (a second route used to look at the back of a road), 14 (a dark stretch of a ring woken from one side). The lesson is unchanged, and no later stage is edited.

## Where it stands

- City: 6 x 6 seed 1, one-way on. **District: `block:0:4`**, on the town's west edge, wired right round its four streets. The power source stands across `x:7` from the block's south-west corner.
- **One block: the ring goes round all four streets**, as N2's lesson allows for 9, so neither (a) nor (b) is taken.
- Capacity **12**: its own 4, raised once by `npm run fit -- --raise` for the 8 scenery buildings its solution lights.
- Targets: `shrine` and `meeting_hall`. Priority: `homes`. Parts: **1 wire**.
- Every lamp is a building fed by its drop. `npm run check puzzles/city/` passes it with W1's rules (it uses no roof).
- **No breaker, switch or fuse box on a branch pole** (Josh, 26 Nov 2026, on puzzles 1 to 3: "the breaker box rests on a split"; on puzzle 2: "You don't know which lines are turning off or on"). `br_k` is on `pole:z:3:lo:204.50`, which carries two spans and nothing else (along to `z:3:lo:217.50`, `l_k`; along to `z:3:lo:192.50`, `l_2`). `sw` is on the corner pole `pole:x:7:lo:27.50`, which carries its own three wires and nothing else (the crossing from the power source, `l_feed`; along to `x:7:lo:40.67`, `l_s`; the corner to `z:0:hi:242.50`, `l_n`): one of its lines runs east along the south street and the other north up the west street, so each throw sends the pulses down one street or the other.

**Josh's ruling, 26 Nov 2026, on a card ("stop 081 N2": the row's size gave 2 clicks, under the band's 3): "Add a breaker".** The breaker is `br_k`, on the ring between Building 2 and Building 4. Its role: once the one mend joins Building 2 to the end the power comes in at, the current runs on round the ring into Building 4 and six houses, and the power source can't carry them; `br_k` opens the ring just past Building 2. This is the only puzzle of 6 to 10 where a breaker sheds what a mend would bring; puzzle 7's added breaker has a different job (it is an open breaker on the road, to be closed). The size is now 2 faults / wire / 1 switch, 1 breaker.

| Node | Type | Place | Metres (x, z) |
| --- | --- | --- | --- |
| `feed` | feed (the power source) | pole `pole:x:7:hi:27.50` (crossing, block:0:7, across `x:7`) | 27.50, 265.75 |
| `sw` | switch, position 0 `l_s` (east, along `x:7`), 1 `l_n` (north, up `z:0`); set 0 | pole `pole:x:7:lo:27.50` (end, block:0:4, +z side), the south-west corner | 27.50, 249.25 |
| `j_h` | junction | pole `pole:x:7:lo:50.83` (slot) | 50.83, 249.25 |
| `homes` | lamp, load 1, **Building 3** | building `block:0:4/b\|outer\|+z\|9,48`, by its drop from `j_h`'s pole | 52.50, 245.00 |
| `j_k` | junction | pole `pole:z:3:lo:217.50` (slot, +x side), on the east street | 104.25, 217.50 |
| `kiln` | lamp, load 2, **Building 4** | building `block:0:4/b\|outer\|+x\|19,43`, by its drop from `j_k`'s pole | 100.00, 217.50 |
| `br_k` | breaker, closed | pole `pole:z:3:lo:204.50` (slot, no drop) | 104.25, 204.50 |
| `j_2` | junction | pole `pole:z:3:lo:192.50` (end, +x side), the north-east corner | 104.25, 192.50 |
| `meeting_hall` | lamp, load 1, **target**, **Building 2** | building `block:0:4/b\|outer\|+x\|19,38`, by its drop from `j_2`'s pole | 100.00, 192.50 |
| `j_1` | junction | pole `pole:z:0:hi:217.50` (slot, -x side), on the west street | 20.75, 217.50 |
| `shrine` | lamp, load 1, **target**, **Building 1** | building `block:0:4/a\|outer\|-x\|5,42`, by its drop from `j_1`'s pole | 25.00, 217.50 |

| Line | From → to | Span chain | Length, m |
| --- | --- | --- | --- |
| `l_feed` | `feed` → `sw` | 1 span: crossing (over `x:7`) | 16.50 |
| `l_s` | `sw` → `j_h` | 2 spans: along `x:7`, east | 23.33 |
| `l_homes` | `j_h` → `homes` | drop | — |
| `l_x` | `j_h` → `j_k` | 7 spans: along `x:7`, the south-east corner, up `z:3`. **Fault `f_x` cuts its first span**, just east of Building 3 | 81.21 |
| `l_kiln` | `j_k` → `kiln` | drop | — |
| `l_k` | `j_k` → `br_k` | 1 span: along `z:3` | 13.00 |
| `l_2` | `br_k` → `j_2` | 1 span: along `z:3` | 12.00 |
| `l_hall` | `j_2` → `meeting_hall` | drop | — |
| `l_y` | `j_1` → `j_2` | 10 spans: up `z:0`, the north-west corner, east along `x:4`, the north-east corner. **Fault `f_y` cuts its last span**, the corner span beside Building 2 | 114.09 |
| `l_shrine` | `j_1` → `shrine` | drop | — |
| `l_n` | `sw` → `j_1` | 3 spans: the south-west corner, up `z:0` | 34.55 |

The ring is 278 m round. Going east from the switch: Building 3, break `f_x`, the south street, Building 4, the breaker, Building 2, break `f_y`, the north street, Building 1, and back to the switch down the west street.

Faults (2): `f_x` on `l_x` (`pole:x:7:lo:50.83` to `pole:x:7:lo:62.50`), live and sparking from the start; `f_y` on `l_y` (`pole:x:4:hi:97.50` to `pole:z:3:lo:192.50`), dark at the start.

Scenery (section S), 15 buildings: 1 at `j_h`'s pole (across `x:7`, lit when the power comes in east), 5 on `l_x` past the cut and 1 at `j_k`'s pole (3 of those 6 across streets, on `block:1:7` and `block:3:4`), 7 on `l_y` (2 across `x:4` on `block:0:2`), 1 on `l_n`. The win lights 8 of them: the 7 on `l_y` and the 1 on `l_n`.

## The intended read from the default camera

The camera opens on `block:0:4` and its four streets. **Building 1 is on `z:0`, the west street, three poles up from the south-west corner; Building 2 is the north-east corner building, on `z:3`.** Both carry the target mark. The power source's pole is across `x:7` from the south-west corner.

1. The view opens with the power going east. The power source's wire crosses `x:7` to `sw`, the corner pole; pulses run two spans east along the south street to Building 3, which is lit, and stop at a **spark** on the next span. The rest of the ring is dark: on along the south street, up the east street past Building 4 and a breaker to Building 2, back along the north street, down the west street past Building 1 to the switch. The power source reads 2 of 12; one wire is in hand.
2. Throw `sw` to look the other way (it costs nothing: its red +16 counts a ring with no breaks in it). Building 3 goes dark. Pulses run north up the west street: **Building 1 lights**. They run on, round the corner and along the whole north street, and stop at a second **spark** at the north-east corner, beside Building 2. 9 of 12.
3. Two sparks, one wire, and Building 2 stands between them. With the power coming in from the north, Building 1 is already lit and one mend, at Building 2's corner, brings Building 2. With it coming in from the east, one mend, by Building 3, brings Building 2, and Building 1 is past the other spark.
4. The spark at Building 2 reads **+9, red**: past Building 2 the ring runs on into Building 4 and the south street's houses. From the north, Building 2 comes before `br_k` and Building 4 after. Open `br_k`. The spark reads +1, white.
5. Click the spark. Building 2 burns gold with Building 1. 10 of 12. **Win.**

**Hidden at the start (1 fact):** the second break, `f_y`. The free throw of the switch shows it, before anything is spent. **Layers (2):** which end the power comes in at and which break to mend; then where the ring is opened so the power source can carry it.

## The trap

**Mending the spark by lit Building 3 lights Building 2 and strands Building 1 behind a second spark; with the wire gone, that spark is refused: "Needs 1 wire; you have 0."** As the plan's row.

- **The tempting move.** The spark that shows first is 12 m from lit Building 3, the wire in hand fits it, and puzzle 4 taught the player to mend what sparks. It works: the south street's houses, Building 4 and Building 2 light, 11 of 12, with Building 3 still on.
- **How it fails.** A second spark shows just past Building 2, Building 1 is beyond it, and the wire is gone. Click that spark, the one thing left between the power and Building 1: nothing is spent, and the notice reads **"Needs 1 wire; you have 0."** (084 E1). Throw the switch instead and Building 1 lights while Building 2 goes dark: each end reaches one target, and the same spark stands between them from the other side.
- **Readable:** at once, on the city (Building 2 lit, Building 1 dark, a new spark, no wire in the parts), and in words on the click.
- **Recoverable:** by **one Undo** (two if the switch was thrown after), then `br_k`, `sw` and the mend at Building 2's corner.
- **What it teaches:** on a ring a mend joins what is on its far side to whichever end the power comes in at; before spending the wire, ask which side of each break each target is on.

**The second half, which the breaker adds, is free.** Mend the right spark with `br_k` closed and the whole ring lights to the back of the first break: every building flickers and the notice reads **"Too much load: 18 of 12"**. Open `br_k` and the job is won.

## The numbers (section V)

**The wrong mend and the right throw are both red at the start, so the numbers do not choose.** At the start the spark `f_x` reads +18 red and `sw` +16 red: both count the unread break as sound and so a whole ring alight. In truth the mend gives 11 of 12 and the throw 9 of 12, both under. With `br_k` opened first, both turn white (+8 each), and the wrong mend then lights Building 4 and stops at the breaker, short of Building 2. After the throw `f_y` reads +9 red with `br_k` closed and +1 white with it open. The wrong move is a part spent in the wrong place, and no number marks it apart from the right one.

## The tribe's homes

Building 3 (`homes`, priority) is lit at the start and **dark at the win**: the power comes in from the north and Building 3 is past `f_x`, which is left broken. The trap keeps it lit, and loses Building 1. Building 4 is dark at the start and at the win.

## Series rules

- Size 2 faults / wire / 1 switch, **1 breaker** (the row's size and Josh's "Add a breaker"). Own buildings: 4. Faults: 2.
- No fuse box, so no fuse blow.
- **Kit: 1 wire.** Puzzle 8's kit is 1 fuse, puzzle 10's is 2 fuses and a bulb: no repeat.
- **Heavy building: the kiln** (Building 4, load 2). Puzzle 8's is the mill; puzzle 10 has none besides its target.
- The win lights nothing on `block:1:7`; the trap lights two houses there, across `x:7`. Puzzle 10 opens on that block.
- **Shrine count: 2 of 5** (puzzles 1 and 9).
- District `block:0:4`; puzzle 8 is on `block:6:3`, puzzle 10 on `block:1:7`. The power source's pole and six scenery buildings are across streets on `block:0:7`, `block:0:2`, `block:1:7` and `block:3:4`. Two of them are houses on `block:1:7`'s north side, across `x:7`; puzzle 10 is on that block's south street and shares no pole, wire or job building with this one.
- Districts used so far: `block:2:10`, `block:6:1`, `block:8:1`, `block:3:0`, `block:8:7`, `block:0:8`, `block:6:11`, `block:6:3`, `block:0:4`.

## Expected numbers

`npm run analyze puzzles/city/s09-two-ways-round.city.json` (the same before and after 084 E2b: the circuit is not changed):

| | |
| --- | --- |
| States | 12, exhaustive |
| Solvable | yes |
| Fewest clicks | 3 (`sw`, `br_k`, `repair:l_y`), before and after |
| Winning click orders | 3 (the breaker first, second, or last through a flicker) |
| Winning configurations | **1** (`sw` north, `br_k` open, `f_y` mended) |
| Parts used | wire (1 of 1) |
| Power source at the shortest win | 10 of 12 |
| Fuses that blow | none |
| Dead-end states | 4 of 12 (33.3%): every state with `f_x` mended |
| First moves that lead only to dead ends | **1**: `repair:l_x` |
| Hidden at the start | 1: the break `f_y` |

Loads and notices, replayed on the conversion through the play layer and the notice code (`createMapPlay`, `noticeFor`):

| Moves | What shows | Notice |
| --- | --- | --- |
| (start) | 2 of 12; Building 3 lit; the spark `f_x` | — |
| `sw` | 9 of 12; Building 1 lit; the spark `f_y` | — |
| `sw`, `repair:l_y` | 18 of 12, a flicker | "Too much load: 18 of 12" |
| `sw`, `repair:l_y`, `br_k` | 10 of 12; Buildings 1 and 2 lit; win | — |
| `repair:l_x` | 11 of 12; Buildings 2, 3 and 4 lit; the spark `f_y`; no wire | — |
| `repair:l_x`, `repair:l_y` | refused; nothing changes | "Needs 1 wire; you have 0." |
| `repair:l_x`, `sw` | 9 of 12; Building 1 lit, Building 2 dark; the spark `f_y` | — |
| `br_k`, `repair:l_x` | 10 of 12; Buildings 3 and 4 lit; no spark, no wire | — |

**The obvious wrong first move:** `repair:l_x`, the spark by lit Building 3. Read: Building 4 and Building 2 light, Building 1 is dark, a second spark shows beside Building 2 and no wire is left; the click on that spark is refused with "Needs 1 wire; you have 0." Recovered by **one Undo**, then `br_k`, `sw`, `repair:l_y`. The check block replays it, the throw after it, and the flicker.

**The one wrong move with no line of its own:** `br_k` first, then the wrong mend. The current stops at the open breaker, short of Building 2, so no second spark shows and nothing is left to click that would be refused: the sign is Building 4 and the south street lit, both targets dark, and no wire. It is one click from a line: closing `br_k` again, or throwing `sw`, shows the second spark, and the click on it is refused with "Needs 1 wire; you have 0." **One Undo** straight after the mend gives the wire back with the breaker still open, and `sw` and the mend at Building 2's corner then win; it is two if the breaker or the switch was thrown after. Replayed with the rest.

A check block cannot hold a refused move (the replay stops at one and fails the trap), so the first trap's moves end on the state the refusal is made in: the wire spent, none in hand, `f_y` readable and the job not complete.

Salvage, trips and walking: n/a (map scope).

## Check

```check
{
  "clickSeconds": 1,
  "solution": ["br_k", "sw", "repair:l_y"],
  "traps": [
    { "name": "mend the spark by lit Building 3 (the homes); the spark by Building 2 is then refused: needs 1 wire, have 0",
      "moves": ["repair:l_x"],
      "expect": { "readable": ["f_y"], "lit": ["homes", "kiln", "meeting_hall"], "brownout": false, "complete": false },
      "recover": ["undo", "br_k", "sw", "repair:l_y"] },
    { "name": "the wrong mend, then the switch: each end reaches one target",
      "moves": ["repair:l_x", "sw"],
      "expect": { "readable": ["f_y"], "lit": ["shrine"], "brownout": false, "complete": false },
      "recover": ["undo", "undo", "br_k", "sw", "repair:l_y"] },
    { "name": "join the ring with Building 4 (the kiln) on it: too much load, 18 of 12",
      "moves": ["sw", "repair:l_y"],
      "expect": { "brownout": true, "complete": false },
      "recover": ["br_k"] }
  ]
}
```

## To watch when Josh plays it

- Whether the ring reads as one wire round the block from the fixed camera, with the two targets on opposite sides of it.
- Both first moves are red at the start, the right one and the wrong one, because the numbers count the hidden break as sound. Whether that reads as "look first", or as noise.
- Whether throwing the switch "to look" occurs to a player who has a spark and a wire in front of them. Puzzles 4 and 7 both taught the free throw.
- Whether "Needs 1 wire; you have 0." on the second spark sends him to Undo, or to the switch first; and whether seeing each end reach one target is what makes the ring clear.
- Whether the breaker reads as a place to open the ring, or as the third thing to click.

## What it taught us
