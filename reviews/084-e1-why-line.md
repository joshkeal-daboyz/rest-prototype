ticket: 084-e1-why-line
assessment: meets
must-fix: 0

## What the ticket asked for, as I understood it
Section E1 of `tickets/084-first-play.md`: when a move visibly fails (brownout, fuse blow, repair refused for parts), the notice says why in plain words with the event's numbers. The new words replace the old "Brownout: ..." and "Lv3 Fuse blew: ..." wording (Josh: "Replace (Recommended)"), and no line says "feed" (Josh: "Power source (Recommended)"). The HUD rows, overlay labels, hover prompts and `src/core/words.ts` are not touched. 5 test cases rewritten, 1 added.

## Does the branch do it?
Against `origin/main` the branch touches four files: `src/ui/logic.ts`, `src/ui/logic.test.ts`, `src/ui/feeds.test.ts` and one line of `src/main.ts`. All four are in the ticket's file list. My local `main` is stale, so I diffed against `origin/main` (3ef975a).

1. **Brownout: met.**
   - On a one-source map, `noticeFor` `grid:brownout` now returns `Too much load: ${loadOfText(load, capacity)}`. `src/grid/grid.ts:498` emits that event with the section's `derived.load` and the source's `capacity`, so the numbers are the event's own.
   - On a map with several sources, `brownoutNotices` now returns `Too much load on ${feed.name}: …` for each source in `over`, in file order. The numbers come from that source's own readout in `grid.state().feeds`, which is how `main.ts:318` already called it. The summed `capacity` that the multi-source event carries is not used.
   - The no-limit form gives `7 (no limit)`, built from `NO_LIMIT`.
   - Four tests are rewritten: in `logic.test.ts`, "says too much load with the load and the limit…" (9 of 6, and null on recovery); in `feeds.test.ts`, "names the one over feed…" (North 5 of 4), "gives one notice per over feed…" (North and South in order) and "uses the no-limit form…".
   - `capacityRows` and `capacityReadout` are unchanged, so the HUD row keeps "· Brownout".
   - The source name comes from `powersourceName`, which falls back to the id. All seven series maps with more than one source name every source (s12, s15, s18, s19, s22, s24, s25: West/East/North/South; I read their `feed` nodes), so no line can say "feed" on today's maps.
2. **Fuse blow: met.** The text is `Too much load for that fuse: ${load} of ${rating}`, taken from `fuse:blown`'s `load` and `rating`. Those are `sub[id]` and `fuseRating[id]` at `src/grid/grid.ts:335`: the load that went over, against that fuse's rating. The test is rewritten as "says what a fuse carried against its rating when it blows" (4 of 3).
3. **Short of parts: met.**
   - A new `NoticeEvent` kind, `repair-refused`, reads the log entry that `src/play/play.ts:98-99` writes: `kind: "repair-refused"`, `reason`, plus `needs` from `grid.repairAt`.
   - `grid.repairAt` fills `needs` as `{ part: rule.part, count: rule.count, have }`, where `have` is the number of that part the player holds (`src/grid/grid.ts:654-658`).
   - The notice is null unless the reason is `needs-parts` and the part is a known one. So a click on an unreadable fault, or on a spot with no fault, gives no notice.
   - The plural comes from the existing `PART_WORDS`, giving "Needs 2 wires; you have 1."
   - The new case "says what a repair needs and what the player has when it is refused for parts" covers it.
   - In `main.ts`, the click handler tries `relay-refused` first and falls back to `repair-refused` with `??`, using the same log-reading path as the relay notice, as the ticket asked.
4. **Seen in play** (browser): Josh's to check. Nothing in the code stands in its way.

**Count.** The `it(` lines added against `origin/main` are 3 (2 renamed cases and 1 new one in `logic.test.ts`). The three `feeds.test.ts` cases keep their names but have new bodies, so the count is 5 rewritten plus 1 added, 6 in all. That matches the ticket and is under 15. All cases use hand-built fixtures; none loads a city.

**One click, one notice.** On the click path, `onPanelClick` sends at most one notice: the relay and repair refusals are joined by `??`, and a log entry can't be both kinds. A refused repair changes no state and emits no grid event, so that click gives exactly one notice. The bus notices are unchanged and are not tied to a click (see the risks below).

**Untouched:** `src/core/words.ts`, `src/render3d/` (the overlay), `src/play/prompt.ts`, and `capacityRows` / `capacityReadout` in `src/ui/logic.ts`. None is in the diff.

**Tests run:** `npx vitest run --maxWorkers=2 src/ui/logic.test.ts src/ui/feeds.test.ts`: 57 passed in 2 files (986 ms).

## Rule conflicts and risks
- No hard-rule break. `src/grid/` and `src/night/` are not touched, there is no new dependency, every file is in the ticket's list, and no GDD rule changes.
- **Several notices from one move (may occur, not checked on a map).** This behaviour is older than the branch. `settle` (`src/grid/grid.ts:311-340`) can blow more than one fuse in one action, emitting `fuse:blown` once per fuse, and `emitBrownoutIfChanged` can then also fire. `ui.notify` stacks notices. So one throw can show "Too much load for that fuse" twice, or a fuse line plus a brownout line. E1's criteria don't limit this, and the branch doesn't change it.
- **A refused repair shows two texts for a second.** `play.ts:102` still shows the hover prompt `Needs: wire × 2` for one second (`NEEDS_FLASH_SECONDS`) while the new notice says "Needs 2 wires; you have 1." The hover prompts are on the ticket's "must not" list, so this is correct for E1. Josh may notice it in play on s05.
- **Conflict with PR #150 (W, `ticket/084w-hud-power-source`).** #150 changes the same lines:
  - the three `brownoutNotices` cases in `src/ui/feeds.test.ts` and the brownout case in `src/ui/logic.test.ts`, from "Lv4 Powersource" to "Lv4 Power source";
  - the doc comment above `brownoutNotices` in `src/ui/logic.ts`.

  Whichever PR merges second will hit textual conflicts in those spots. The fix is to keep E1's lines, which contain no "Powersource" at all. After E1 merges, W's diff shrinks by those 4 cases, so W's own count drops. Nothing else overlaps: W's changes to `words.ts` and to `capacityRows`/`capacityReadout` don't touch E1's lines.
- The `feeds.test.ts` case names still say "over feed". These are test names, not player text, so the Words rule doesn't apply.

## Must fix
none

## Could improve
1. `src/ui/logic.ts`, `brownoutNotices`: a source with no `name` would print its id, so an id like `south_feed` would show "Too much load on south feed". No series map does this today. A fallback to "the power source" when the name came from the id would make the Words rule hold by construction. That needs a field from `src/core/` (the ticket can't touch `words.ts`), so it belongs in a later ticket, not this branch.
2. `src/main.ts:330`: a short comment saying that the refused-repair notice is read from the log the same way as the relay one would help the next reader. The block comment at line 295 still only talks about relays.
