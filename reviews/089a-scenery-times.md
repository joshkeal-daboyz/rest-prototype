ticket: 089a-scenery-times
assessment: meets
must-fix: 0

## What the ticket asked for, as I understood it
Section A of 089: `relightCues` in `src/ui/relightcues.ts` also returns `sceneryAt`, the ignition times of the hidden (scenery) lamps in `lampOrder`, in order, with `igniteAt` and `duration` unchanged; and the one call in `src/main.ts` passes it to `audio.relight` as the third argument. One existing test case is rewritten, none are added.

## Does the branch do it?
- **A1.** `relightCues` now uses one `timeOf` lookup for both lists. `igniteAt` is `lampOrder` filtered to ids not in `hidden`, the same as before. `sceneryAt` is `lampOrder` filtered to ids in `hidden`, so it keeps ignition order. `duration` is still the plan's. Because both lists are filtered from `lampOrder`, a hidden id that is not a lit lamp appears in neither list, as the criterion says, and no lamp can be in both. The return type matches the ticket's Interfaces line: `{ igniteAt: number[]; sceneryAt: number[]; duration: number }`. The one case in `src/ui/relightcues.test.ts` is rewritten to expect exactly `{ igniteAt: [1.5, 4], sceneryAt: [2.5], duration: 6 }`. I ran it on the branch with `npx vitest run --maxWorkers=2 src/ui/relightcues.test.ts` and it passed (1 file, 1 test). The case puts the hidden lamp between the two named ones in `lampOrder`, so it would fail if the split were wrong, if the order were lost, or if the hidden time leaked into `igniteAt`. It is a real test of the rule, not a copy of the code's own output.
- **A2.** `src/main.ts` changes one line, line 545: `audio.relight(cues.igniteAt, cues.duration, cues.sceneryAt)`. Nothing else in `main.ts` changed. The ticket asks for no test here, and none was added.
- **Count.** Against `origin/main`: 1 case rewritten, 0 added. That is within the ticket's count and the cap of 15.

## Rule conflicts and risks
- No `src/grid/` or `src/night/` file is touched, no dependency is added, and no GDD Decided rule changes.
- The branch's own commit (02dba94) touches only the three files the ticket allows. The diff also changes `src/core/audio.ts` (`relight` gains an optional `sceneryAt?`), but that comes from the architect's cut (44f1bdc), which the ticket lists under "This cut". It is not the builder's change.
- Until section B merges, today's engine ignores the third argument, so the sound is the same as on `main`. The ticket's "Order and pull requests" section expects this.

## Must fix
none

## Could improve
none
