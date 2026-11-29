# 08 · The small box — design note (series v1, puzzle 8)

A new puzzle designed on the city (ticket 081 section N2; `puzzles/series-v1.md`, row 8). It has no schematic and no `from`. **Gone over by ticket 084 E2b** (28 Nov 2026): the circuit is as built; the trap now ends in a notice that says why, the check block names it, and the stage has a tips box (*The re-lay* below).

Buildings are named as the game names them (084 A1): **Building 1** is the target (`cold_store`), **Building 2** the tribe's home (`home`), **Building 3** the store (`store`), **Building 4** the mill (`mill`). The source of power is "the power source" (Josh, 28 Nov 2026, on a card: "Power source (Recommended)"); `feed` is its id in the file.

- **New concept:** the fuse rating. A fuse box is a second limit, a local one: it carries so much for the buildings past it and no more. Over the power source's limit the windows flicker and nothing is lost; over a box's limit the fuse blows, and a blow costs a part.
- **The reasoning move:** a red breaker means "not yet". Find what shares its box, and take that off first.
- **Builds on:** 1 (a breaker cuts everything past it; a breaker can be thrown while dark), 3 (the power source's capacity, the flicker, choosing what goes dark), 6 (the fuse box, and the fuse that mends it), 7 (what else is on the wire comes with the building you wanted).
- It uses no switch, fault at the start, ring, relay, spring, battery, second power source or nested fuse.

## The re-lay (ticket 084 E2b)

Josh, 28 Nov 2026, on a card: "Both (Recommended)": s04 to s10 are re-laid so each has a tempting wrong move that visibly fails, with the notice saying why. In chat, the same day: "start E2b".

- **The circuit is not changed**, and why. This stage already had its tempting wrong move, and it already failed on the city: the one open breaker stands on Building 1's wire, it is what puzzle 1 taught the player to click, and closing it blows the fuse (the bolt, the ✕ on the box, Building 3 dark). What it lacked was the failure saying why: the notice read "Lv6 Fuse blew: carrying 8". Since 084 E1 it reads **"Too much load for that fuse: 8 of 6"**, the stage's lesson in one line. No node, line, part, load, rating or capacity is different, and the analyzer's numbers are the same.
- **Changed:** the check block's traps are named for the move and the notice it ends in, and it gains a fourth (the spare fuse fitted straight after the blow); the note's words (Building N, "the power source"); the tips box, where a new player first hears that a fuse box has a limit of its own.
- **Not done, and for Josh:** the kit is still one fuse. A first-time player who closes the red breaker and then does what puzzle 6 taught (a ✕ on a box: fit a fuse) blows the spare too, on the same "8 of 6", and has none left; the next click on the box reads "Needs 1 fuse; you have 0.", and one Undo gives the fuse back. That is two notices and an Undo on the stage that brings the rating in. The tips box's last line says the rule beforehand. If it still strands him, a second fuse in the kit is a one-line change that keeps the solution, the minimum and the one winning configuration.
- **Later stages that lean on this one:** 10 (the rating, with a bulb as the load that arrives), 11 and 14 (two rated boxes on a ring), 15 (a box under a box), 16 (a blow taken on purpose). The lesson is unchanged, and no later stage is edited.

## Where it stands

- City: 6 x 6 seed 1, one-way on. **District: `block:6:3`**, north of the town's middle: its east street `z:7`, its north street `x:3` and the first pole of its west street `z:6`. The power source stands across `z:7`.
- Capacity **9** and `fb` rating **6**: its own 3 and 3, each raised once by `npm run fit -- --raise` for the scenery its solution lights (6 buildings on the power source, 3 of them behind the box).
- Target: `cold_store`. Priority: `home`. Parts: **1 fuse** (a spare: no fuse is blown at the start).
- Every lamp is a building fed by its drop. `npm run check puzzles/city/` passes it with W1's rules (it uses no roof).
- **No breaker, switch or fuse box on a branch pole** (Josh, 26 Nov 2026, on puzzles 1 to 3: "the breaker box rests on a split. One wire is on and the other is off"; on a card, for fuse boxes: "Same rule (Recommended)"). The rule counts every wire the city hangs on the pole, the job's or not: spans along the street, corner spans, crossing spans over the street that no line owns, and drops. The table *What meets each control's pole* lists them. The splits are plain junctions: `j0`, `j_s` at Building 3's pole and `j_t` at Building 1's.

| Node | Type | Place | Metres (x, z) |
| --- | --- | --- | --- |
| `feed` | feed (the power source) | pole `pole:z:7:hi:167.50` (crossing, block:7:1, across `z:7`) | 360.75, 167.50 |
| `j0` | junction | pole `pole:z:7:lo:167.50` (landing, block:6:3, +x side) | 344.25, 167.50 |
| `br_out` | breaker, closed | pole `pole:z:7:lo:187.50` (slot, no drop) | 344.25, 187.50 |
| `home` | lamp, load 1, **Building 2** | building `block:6:3/b\|outer\|+x\|67,38`, by its drop from `pole:z:7:lo:197.50` | 340.00, 197.50 |
| `fb` | fuse box, rating 6 | pole `pole:x:3:hi:324.17` (slot, -z side), the first pole west of the north-east corner | 324.17, 150.75 |
| `j_s` | junction | pole `pole:x:3:hi:315.83` (slot) | 315.83, 150.75 |
| `store` | lamp, load 1, **Building 3** | building `block:6:3/a\|outer\|-z\|61,31`, by its drop from `j_s`'s pole | 317.50, 155.00 |
| `br_t` | breaker, **open** | pole `pole:x:3:hi:305.50` (slot, no drop) | 305.50, 150.75 |
| `j_t` | junction | pole `pole:x:3:hi:283.33` (slot) | 283.33, 150.75 |
| `cold_store` | lamp, load 2, **target**, **Building 1** | building `block:6:3/a\|outer\|-z\|56,31`, by its drop from `j_t`'s pole | 282.50, 155.00 |
| `br_mill` | breaker, closed | pole `pole:z:6:hi:157.50` (end, -x side, no drop), round the north-west corner | 265.75, 157.50 |
| `mill` | lamp, load 2, **Building 4** | building `block:6:3/a\|outer\|-x\|54,32`, by its drop from `pole:z:6:hi:170.67` | 270.00, 172.50 |

| Line | From → to | Span chain | Length, m |
| --- | --- | --- | --- |
| `l_feed` | `feed` → `j0` | 1 span: crossing (over `z:7`) | 16.50 |
| `l_out` | `j0` → `br_out` | 2 spans: along `z:7`, south | 20.00 |
| `l_home` | `br_out` → `home` | 1 span: along `z:7`, + drop | 10.00 |
| `l_fb` | `j0` → `fb` | 3 spans: along `z:7`, north, the corner (into `x:3`), along `x:3` | 32.88 |
| `l_s` | `fb` → `j_s` | 1 span: along `x:3` | 8.33 |
| `l_store` | `j_s` → `store` | drop | — |
| `l_t` | `j_s` → `br_t` | 1 span: along `x:3` | 10.33 |
| `l_t2` | `br_t` → `j_t` | 2 spans: along `x:3` | 22.17 |
| `l_cold` | `j_t` → `cold_store` | drop | — |
| `l_m` | `j_t` → `br_mill` | 2 spans: along `x:3`, then the corner (into `z:6`) | 20.38 |
| `l_mill` | `br_mill` → `mill` | 1 span: along `z:6`, + drop | 13.17 |

No fault at the start.

**What meets each control's pole** (every span and drop in the city's circuit layer at that pole):

| Control | Pole | Spans | Drops |
| --- | --- | --- | --- |
| `fb` | `pole:x:3:hi:324.17` | 2: along to `x:3:hi:337.50` (`l_fb`), along to `x:3:hi:315.83` (`l_s`) | none |
| `br_out` | `pole:z:7:lo:187.50` | 2: along to `z:7:lo:177.50` (`l_out`), along to `z:7:lo:197.50` (`l_home`) | none |
| `br_t` | `pole:x:3:hi:305.50` | 2: along to `x:3:hi:315.83` (`l_t`), along to `x:3:hi:294.17` (`l_t2`) | none |
| `br_mill` | `pole:z:6:hi:157.50` | 2: corner to `x:3:hi:272.50` (`l_m`), along to `z:6:hi:170.67` (`l_mill`) | none |

The first lay had `fb` on the corner pole `pole:x:3:hi:337.50`, which also carries a crossing span over `x:3` that no line owns (review 081 N2, must-fix 1). That pole is now a carrier of `l_fb`.

Scenery (section S), 6 buildings, each 1:

| Building | Hangs on | Behind the box | Live when |
| --- | --- | --- | --- |
| `block:6:3/b\|outer\|+x\|67,34` | `l_out`'s carrier pole, before `br_out` | no | always |
| `block:6:3/b\|outer\|+x\|67,31` and `block:7:1/b\|outer\|-x\|73,28` (across `z:7`) | `l_fb`'s carrier pole, before the fuse | no | always |
| `block:6:1/b\|outer\|+z\|62,25` (across `x:3`) | `j_s`'s pole | yes | the fuse is sound |
| `block:6:1/a\|outer\|+z\|56,25` (across `x:3`) | `j_t`'s pole | yes | `br_t` closed |
| `block:6:3/a\|outer\|-z\|54,31` | `l_m`'s carrier pole, before `br_mill` | yes | `br_t` closed |

**What is behind the box:** Building 3 and a house (2, always); past `br_t` Building 1 (2) and two houses (2); past `br_mill` Building 4 (2). **What is not:** Building 2 (1), behind `br_out`, and three houses.

**The lay is one wire.** On a 1-block district a pole chain does not branch, so the pieces behind the box stand in a row (N1's lesson). Building 4 is therefore *past* Building 1, on the same wire: closing Building 1's breaker brings Building 4 with it, unless Building 4's own breaker is opened first.

## The intended read from the default camera

The camera opens on `block:6:3` and its four streets. **Building 1 is on `x:3`, the block's north street, 54 m west of the north-east corner**, carrying the target mark. The power source's pole is across `z:7`, the east street.

1. The power source's wire crosses `z:7` to `j0` and splits. South: a lit house, a breaker, and one span on, lit Building 2. North: past two lit houses and round the corner into `x:3`, where the first pole holds a **fuse box**. Past the box, along `x:3`: lit Building 3, then an **open breaker**, `br_t`; two dark spans on, Building 1; on round the far corner, another breaker, and one span past it dark Building 4. The power source reads 6 of 9; the box reads 2 of 6. One fuse is in hand, and nothing is broken.
2. `br_t` reads **+6, red**. Building 1 draws 2. The rest is what comes with it on that wire: two houses, and past the second breaker Building 4.
3. Two limits have to hold it. The box has 4 to spare and would be asked for 6. The power source has 3 to spare.
4. Open `br_mill`. Nothing changes on screen (it was dark). `br_t` now reads **+4, still red**: the box would be 6 of 6, and the power source 10 of 9.
5. Open `br_out`. Building 2 goes dark; 5 of 9. `br_t` reads +4, white.
6. Close `br_t`. Building 1 burns gold. 9 of 9, the box 6 of 6. **Win.**

**Hidden at the start: nothing is behind a fault.** The one fact that is not a light on the first frame is that dark Building 4 hangs on Building 1's wire; it is on screen as a wire, and the +6 says it. **Layers (2):** the box (Building 4), then the power source (Building 2).

## The trap

**The red breaker is the one that lights Building 1; closed, the fuse blows: "Too much load for that fuse: 8 of 6". And shedding Building 2, which is not behind the box, does nothing for the box.**

- **The tempting move.** `br_t` is the only open breaker on the map, it stands on Building 1's wire two poles from it, and an open breaker on the target's wire is what puzzle 1 taught the player to close. Closed: a bolt runs to the box, Building 3 goes dark with everything past it, a ✕ stands on the box, and the notice reads **"Too much load for that fuse: 8 of 6"** (084 E1). It is the series' first blow.
- **The player who stops at the red number** has learned 3: a red number, so shed what is lit. The one lit building with a breaker is Building 2. It goes dark, `br_t` is still red, +6, and closed it gives the same blow and the same line, "8 of 6": Building 2 was never past the box. This is the plan's row.
- **Readable:** the bolt, the ✕, Building 3 dark, and the notice with both numbers, the 8 that was asked and the 6 the fuse carries.
- **Recoverable by a part:** open `br_mill` and `br_out`, fit the spare, and Building 1 lights (9 of 9). After the second form, `br_mill` and the fuse.
- **What it teaches:** a fuse box counts only what is past it, and the breaker that lights the target brings everything else on its wire.

**The other limit, met free.** With only `br_mill` opened, `br_t` gives no blow: every building flickers and the notice reads **"Too much load: 10 of 9"**. Opening `br_out` clears it and wins. So the two limits are met side by side, with a line for each, and the difference between them is the lesson: over the power source costs nothing, over the box costs the fuse.

**The second mistake: the spare fitted at once.** After the blow, the ✕ on the box asks for the fuse in hand, as it did in puzzle 6. Fitted with Building 1 and Building 4 both still on, it blows again, **"Too much load for that fuse: 8 of 6"** a second time, and no fuse is left; a third click on the box is refused, **"Needs 1 fuse; you have 0."** The fuse's number is red before the click (+8). **One Undo** gives the fuse back (the box still blown), and `br_mill`, `br_out` and the fuse then win. "Fit it and it blows again" is the trap of no puzzle in this series; here it is a second mistake, and the check block replays it because a first-time player is likely to make it.

**Changed from the plan's row as first written** (in the plan's words of 25 Nov 2026, before "power source": "the feed reads half empty; shedding the one house that is not behind the box changes nothing"), and why. The row now reads as built. The house that is not behind the box is still the wrong shed for the box, and the check block replays that (`br_out`, `br_t`: it blows). What changed is that the power source is no longer half empty: Building 2 has to go too, for the power source. With the power source slack the fewest clicks would be 2 (`br_mill`, `br_t`), under N2's band of 3; with it tight all three of the row's breakers are used, and the player sees a flicker and a blow in one puzzle. The second change is the lay's: the load that shares the box is dark Building 4 past the target, not a lit building beside it, because on one block the pieces behind a box stand in series.

## The numbers (section V)

**The move that lights the target is red, and the puzzle is what to do first so it turns white.** At the start `br_t` reads +6 red, `br_out` −1, `br_mill` +0. With `br_out` open, `br_t` is still +6 red (the trap). With `br_mill` open, +4 red. With both, +4 white. After a blow the fuse reads +8 red with everything on, and white once both sheds are made.

## The tribe's homes

Building 2 (`home`, priority) is lit at the start and **dark at the win**. No win keeps it: the one winning configuration has `br_out` open. Building 3 stays lit; Building 4 was dark and stays dark.

## Series rules

- Size 0 faults / fuse / 3 breakers, 1 fuse box, as the row. Own buildings: 4. Faults: 0.
- **The fuse-blow opener of this batch** (the cap's two are 8 and 19). "Fit it and it blows again" is not the trap.
- **Kit: 1 fuse.** Puzzle 7's kit is 1 wire, puzzle 9's is 1 wire: no repeat with either.
- **Heavy building: the mill** (Building 4, load 2). Puzzle 7 has none; puzzle 9's is the kiln.
- **Shrine count: 1 of 5** (puzzle 1; the target here is the cold store).
- District `block:6:3`; puzzle 7 is on `block:6:11`, puzzle 9 on `block:0:4`. The power source's pole and three scenery buildings are across streets on `block:7:1` and `block:6:1`. `block:6:1` is puzzle 2's district, which is not a neighbour of 8; the two houses are on its south side, across `x:3`, and no pole, wire or job building of puzzle 2's is used.
- Districts used so far: `block:2:10`, `block:6:1`, `block:8:1`, `block:3:0`, `block:8:7`, `block:0:8`, `block:6:11`, `block:6:3`.

## Tips (ticket 084 E2b, section T)

The file's `tips` is the box that opens when the stage opens (084 T3). A `{kind}` in a line is an icon token (084 TI): the box draws the overlay's own icon where it stands. This stage's new mechanic is the fuse rating: a fuse box carries so much for what is past it; over it the fuse blows, and the blow costs a fuse.

**Title:** "New: the fuse's limit"

| # | Line | Icons | Why it is there |
| --- | --- | --- | --- |
| 1 | "A fuse box {fusebox} has a limit too. Its reading {fuse-load} is what the buildings past it draw, of what its fuse can carry." (105 without the tokens) | the fuse box, whole; the "2 of 3" reading | The new thing, in puzzle 3's words for the power source's reading, so the box's "2 of 6" is read the way "6 of 9" already is. Each icon stands beside its name. |
| 2 | "Only what is past the box counts toward it. The power source still counts every lit building, so now there are two limits." (122) | none | What makes the limit local, and that the old limit has not gone away. |
| 3 | "Over the power source's limit, buildings flicker and nothing is lost. Over a fuse box's limit the fuse blows {blown-fuse}, and everything past it goes dark." (144) | the fuse box, blown | The difference between the two limits: one is free, the other breaks something. The ✕ is shown before it is met. |
| 4 | "A blown fuse needs a new fuse, and that spends one. Fitted with the same load still past it, the new fuse blows too." (116) | none | What a blow costs (puzzle 6's mend, now with a price), and the rule that a new fuse has the old one's limit, said before the one fuse can be lost to it. |

**What it does not say.** Which breaker is red or what red means (the reasoning move), what shares the box with Building 1, that Building 4 is on its wire, that Building 2 is not behind the box, or what to open first. Line 2 gives the rule the trap turns on; it does not say which buildings here are past the box. Line 4 gives the rule the second mistake turns on; it does not say a fuse will blow here.

## Expected numbers

`npm run analyze puzzles/city/s08-the-small-box.city.json` (the same before and after 084 E2b: the circuit is not changed):

| | |
| --- | --- |
| States | 28, exhaustive |
| Solvable | yes |
| Fewest clicks | 3 (`br_mill`, `br_out`, `br_t`), before and after |
| Winning click orders | 3 (the two sheds in either order, then `br_t`; or `br_mill`, `br_t`, `br_out`, through a flicker) |
| Winning configurations | **1** (`br_mill` open, `br_out` open, `br_t` closed) |
| Parts used | none on the shortest win (the spare fuse stays in hand) |
| Power source at the shortest win | 9 of 9; the box 6 of 6 |
| Fuses that blow | none on a shortest win; `fb` on some move |
| Dead-end states | 8 of 28 (28.6%): all with the fuse blown and the spare spent |
| First moves that lead only to dead ends | none |
| Hidden at the start | nothing behind a fault |

Loads and notices, replayed on the conversion through the play layer and the notice code (`createMapPlay`, `noticeFor`):

| Moves | What shows | Notice |
| --- | --- | --- |
| (start) | 6 of 9, the box 2 of 6; Buildings 2 and 3 lit | — |
| `br_t` | the fuse blows; 4 of 9; Building 2 lit, Building 3 dark | "Too much load for that fuse: 8 of 6" |
| `br_out`, `br_t` | the fuse blows; 3 of 9; no job building lit | "Too much load for that fuse: 8 of 6" |
| `br_mill`, `br_t` | 10 of 9, a flicker, no blow; the box 6 of 6 | "Too much load: 10 of 9" |
| `br_t`, `repair:fb` | the spare blows; 4 of 9; no fuse in hand | "Too much load for that fuse: 8 of 6", a second time |
| `br_t`, `repair:fb`, `repair:fb` | refused; nothing changes | "Needs 1 fuse; you have 0." |
| `br_mill`, `br_out`, `br_t` | 9 of 9, the box 6 of 6; Buildings 1 and 3 lit; win | — |

**The obvious wrong first move:** `br_t`, the breaker on Building 1's wire. Read: the bolt, the ✕ on the box, Building 3 dark, 4 of 9, and "Too much load for that fuse: 8 of 6". Recovered by a part: `br_mill`, `br_out`, then the spare fuse, and Building 1 lights (9 of 9). The second, `br_out` then `br_t`: the same blow and the same line, recovered by `br_mill` and the fuse. The third, the spare fitted straight after the blow: recovered by one Undo, then `br_mill`, `br_out` and the fuse. The check block replays all three, and the flicker.

Salvage, trips and walking: n/a (map scope).

## Check

```check
{
  "clickSeconds": 1,
  "solution": ["br_mill", "br_out", "br_t"],
  "traps": [
    { "name": "close the red breaker on Building 1's wire; the fuse blows: too much load for that fuse, 8 of 6",
      "moves": ["br_t"],
      "expect": { "blown": ["fb"], "readable": ["blown-fb"], "lit": ["home"], "complete": false },
      "recover": ["br_mill", "br_out", "repair:fb"] },
    { "name": "shed Building 2 (the home), which is not behind the box; the fuse blows all the same: 8 of 6",
      "moves": ["br_out", "br_t"],
      "expect": { "blown": ["fb"], "lit": [], "complete": false },
      "recover": ["br_mill", "repair:fb"] },
    { "name": "make room in the box only; the power source is over: too much load, 10 of 9",
      "moves": ["br_mill", "br_t"],
      "expect": { "brownout": true, "blown": [], "complete": false },
      "recover": ["br_out"] },
    { "name": "fit the spare straight after the blow; it blows again on the same 8 of 6, and none is left",
      "moves": ["br_t", "repair:fb"],
      "expect": { "blown": ["fb"], "readable": ["blown-fb"], "lit": ["home"], "complete": false },
      "recover": ["undo", "br_mill", "br_out", "repair:fb"] }
  ]
}
```

## To watch when Josh plays it

- Whether the box's own reading (2 of 6) is seen beside the power source's, and whether a red +6 says which of the two limits it is about.
- Whether "Too much load for that fuse: 8 of 6" sends him looking for the 8: what is past the box, Building 4 round the corner included.
- Whether dark Building 4 past the target, round the far corner, reads as "on Building 1's wire" before the first click. If not, the blow comes with no warning but the number.
- Whether the spare goes straight back into the box after the blow, and whether one Undo then reads as fair or a second fuse belongs in the kit (*The re-lay*).
- Opening `br_mill` changes nothing on screen but a number. Whether that reads as a move.
- The wire behind the box is 74 m and turns the far corner to Building 4. Whether it stays traceable from the fixed camera.
- Two limits bind here, one old and one new. If that is one too many for the first rating puzzle, the power source can be given 1 more and the puzzle becomes 2 clicks.

## What it taught us
