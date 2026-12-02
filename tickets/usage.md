# Token usage per ticket

Real numbers for the GDD's budget (its prototype projection: Grid Simulator 150K, Repair Interaction 150K, UI 150K, Lead Architect 200K). Fill a row when a ticket is done, from the session's usage readout.

| Ticket | Agent | Model | Input tokens | Output tokens | Rounds of review | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| 036 | lead-architect | opus (agent default) | 104K total (the readout gave one figure, not split) | — | 0 | Cut the ticket; 38 tool uses, 8 min |
| 036 | playtester (as builder) | sonnet | 138K total (one figure in the readout) | — | 1 | Built the harness; 57 tool uses, 22 min |
| 036 | code-reviewer | opus | 54K total (one figure in the readout) | — | 1 | meets, must-fix 0; 13 tool uses, 2.5 min |
| 037 | lead-architect | opus (agent default) | 71K total (one figure in the readout) | — | 0 | Cut the ticket; 11 tool uses, 2.5 min |
| 037 | renderer | sonnet | 167K total (two runs: 49K stopped at the dependency guard, 117K build) | — | 1 | Built src/render3d/; 49 tool uses, 9 min |
| 037 | playtester | sonnet | 19K total (one figure in the readout) | — | 1 | regressions 0, no snapshot change; 4 tool uses, 20 s |
| 037 | code-reviewer | opus | (readout not captured) | — | 1 | meets, must-fix 0 |
| 037 B | lead-architect | opus (agent default) | 76K total (one figure in the readout) | — | 0 | Cut section B (indicators); 34 tool uses, 4 min |
| 037 B | renderer | sonnet | 207K running total across A and B (the readout is cumulative for the resumed agent) | — | 2 | Built indicators, visual fixes, caption texture bug; 43 tool uses, 12 min |
| 037 B | code-reviewer | opus | (readout not captured) | — | 2 | meets, must-fix 0 |
| 037 B | playtester | sonnet | 19K total | — | 2 | regressions 0; 4 tool uses, 17 s |
| 037 C | lead-architect | opus (agent default) | 157K total (one figure in the readout) | — | 0 | Cut section C (wires, break, Relight); 46 tool uses, 10 min |
| 037 C | renderer | sonnet | 186K total (fresh agent) | — | 3 | Wires, break, Relight; 104 tool uses, 12 min |
| 037 C | code-reviewer | opus | (readout not captured) | — | 3 | meets, must-fix 0 |
| 037 C | playtester | sonnet | 15K total | — | 3 | regressions 0; 4 tool uses, 26 s |
| 038 | asset-scout | agent default | 70K total (one figure in the readout) | — | 0 | Synty Store shortlist; 61 tool uses, 5 min |
| 038 | web-fetch | agent default | 50K total (one figure in the readout) | — | 0 | Read Synty subscription licence; 4 tool uses |
| 038 | lead-architect | opus (agent default) | 126K total across 3 cuts (ticket, amendment A, amendment B; one figure each in the readout) | — | 0 | 52 tool uses |
| 038 | grid-simulator | sonnet | 592K total across 4 builds (pipeline, amendment A, amendment B, root-name fix; one figure each in the readout) | — | 1 | 256 tool uses; the real-pack runs and Blender experiments were most of it |
| 038 | code-reviewer | opus | 194K total across 3 reviews (one figure each in the readout) | — | 2 | round 1 meets, must-fix 0; round 2 of the amendments must-fix 1; round 3 meets, must-fix 0 |
| 038 | playtester | sonnet | 46K total across 3 rounds (one figure each in the readout) | — | 3 | regressions 0 each time; ladder run once, later rounds judged unaffected |
| 039+040 | lead-architect | opus (agent default) | 79K total across 2 resumes plus the first cut (one figure each in the readout; the first-cut figure was 76K) | — | 0 | Cut both tickets; 24 tool uses, 4.5 min |
| 040 | grid-simulator | sonnet | 167K total (one figure in the readout) | — | 0 | Built the bake fix, scaleOverrides, selftest cases; 76 tool uses, 10 min; the real SIMPLE Town re-conversion was most of it |
| 040 | code-reviewer | opus | 54K total (one figure in the readout) | — | 1 | meets, must-fix 0; 11 tool uses, 2 min; no playtester (only tools/ changed) |
| 039 | renderer | sonnet | 156K total (one figure in the readout) | — | 0 | Built the GLB loader and MODEL_TABLE; 89 tool uses, 66 min (headless Edge checks and the real-pack conversions) |
| 039 | code-reviewer | opus | 47K total (one figure in the readout) | — | 1 | meets, must-fix 0; 10 tool uses, 2 min; no playtester (only src/render3d/ changed) |
| 041 A | lead-architect | agent default | 139K total across the first cut and one resume (one figure per readout; the first-cut figure was 109K) | — | 0 | Cut the ticket; then amended section A after the build (A-Q1, A-Q2); 31 tool uses |
| 041 A | renderer | sonnet | 318K total across the build and three resumes (one figure in the readout) | — | 0 | Built town.ts and town.test.ts; gate fix for a slow test; rebuild at pitch 12 with pinwheel fill; 113 tool uses |
| 041 A | code-reviewer | agent default | 89K total (one figure in the readout) | — | 0 | meets, must-fix 0; 13 tool uses, 4 min |
| 041 A | playtester | agent default | 18K total (one figure in the readout) | — | 0 | regressions 0; 5 tool uses, under 1 min; the harness does not load src/render3d/ |
| 041 B | renderer | sonnet | 163K for the finishing build (one figure in the readout); the first builder was stopped by Josh midway (PC overload) and its figure was not seen | — | 0 | Drew the town from townLayout at one scale, placeholders, frozen Town; 73 tool uses, 9 min; one short browser pass |
| 041 B | code-reviewer | agent default | 80K total (one figure in the readout) | — | 0 | meets, must-fix 0; 19 tool uses, 2 min; ran no tests (the main session had run the capped full check) |
| 041 B | playtester | agent default | not seen | — | 0 | regressions 0; stopped early: nothing the harness loads changed |
| 041 C | renderer | sonnet | 271K total (one figure in the readout) | — | 0 | Built conductors, hardware, drops and cans, picking, plus the setback fix; 101 tool uses, 15 min; no browser or dev server by design (PC load) |
| 041 C | code-reviewer | agent default | not seen | — | 0 | meets, must-fix 0; ran no tests (the main session had run the capped full check) |
| 041 C | playtester | agent default | 15K total (one figure in the readout) | — | 0 | regressions 0; stopped early: nothing the harness loads changed |
| 042 A | renderer | sonnet | 211K total (one figure in the readout) | — | 0 | Front table, families, corner lots, fronts overlay; 123 tool uses, 13 min; no browser or dev server by design (PC load) |
| 042 A | code-reviewer | agent default | 69K total (one figure in the readout) | — | 0 | meets, must-fix 0; 11 tool uses, 2 min; ran no tests (the main session had run the capped full check) |
| 042 A | playtester | agent default | 17K total (one figure in the readout) | — | 0 | regressions 0; stopped early: nothing the harness loads changed |
| 042 A (settle: fronts) | renderer | sonnet | 33K total (one figure in the readout) | — | 0 | Flipped every front to "-z" but store_small_mesh, per Josh; 20 tool uses, 2 min. A calibration-gallery builder was stopped before it committed (figure not seen) |
| 042 A (settle: corners) | renderer | sonnet | 103K total (one figure in the readout) | — | 0 | Strict corner lots and corner models, per Josh; 42 tool uses, 6 min |
| 042 A round 2 | code-reviewer | agent default | 56K total (one figure in the readout) | — | 0 | meets, must-fix 0; ran no tests (the main session had run the capped full check) |
| 042 A round 2 | playtester | agent default | 15K total (one figure in the readout) | — | 0 | regressions 0; stopped early: nothing the harness loads changed |
| 043 A | renderer | sonnet | 184K total (one figure in the readout) | — | 0 | Style guide (15 chapters), drift test, 17 colour exports; 47 tool uses, 7 min; no browser or dev server by design (PC load) |
| 043 A | code-reviewer | agent default | 84K total (one figure in the readout) | — | 0 | partly, must-fix 1 (an invented "Decided" bullet credited to Josh); 27 tool uses, 4 min; ran one test file |
| 043 A | playtester | agent default | 15K total (one figure in the readout) | — | 0 | regressions 0; stopped early: nothing the harness loads changed |
| 043 A (settle) | renderer | sonnet | 49K total (one figure in the readout) | — | 0 | Fixed the must-fix, citations, DROP_REACH tag, drift guard; 30 tool uses, 2 min |
| 043 A round 2 | code-reviewer | agent default | 40K total (one figure in the readout) | — | 0 | meets, must-fix 0; ran no tests |
| 043 B | renderer | sonnet | 154K total (one figure in the readout) | — | 0 | Building gallery (pure layout, paging, own camera rig, captions); 38 tool uses, 9 min; no browser or dev server by design (PC load) |
| 043 B | code-reviewer | agent default | 76K total (one figure in the readout) | — | 0 | meets, must-fix 0; ran one test file |
| 043 B | playtester | agent default | 15K total (one figure in the readout) | — | 0 | regressions 0; stopped early: nothing the harness loads changed |
| 043 B (settle) | renderer | sonnet | 21K total (one figure in the readout) | — | 0 | Main-session gate caught a describe-level manifest read that would fail on CI; made it lazy; 10 tool uses, 1 min |
| 043 B (rework) | renderer | sonnet | 167K total (one figure in the readout) | — | 0 | Gallery as one line, four copies per model, low camera, own input handler; 34 tool uses, 10 min; no browser or dev server by design (PC load) |
| 043 B round 2 | code-reviewer | agent default | 72K total (one figure in the readout) | — | 0 | meets, must-fix 0; ran one test file |
| 043 cut | lead-architect | agent default | 93K total (one figure in the readout) | — | 0 | Cut ticket 043 (city style guide and gallery); 18 tool uses, 3 min |
| 044 | grid-simulator | agent default | 36K total (one figure in the readout) | — | 0 | Fixed the Windows-only fixture in convert.test.ts (CI red since 038); 19 tool uses, 1 min; no review or playtest (one-line test change; the Linux CI run is the check) |
| 045 cut | lead-architect | agent default | 115K total (one figure in the readout) | — | 0 | Cut ticket 045 (click to calibrate fronts) and the src/core/calibration.ts types; 19 tool uses, 6 min |
| 045 section 0 | lead-architect | agent default | 42K total (one figure in the readout) | — | 0 | Validator, key helpers, patch function, 42 tests (commit 637f5e0 on ticket/045-click-to-calibrate-fronts-0); 12 tool uses, 3 min; not yet reviewed or merged |
| 045 re-cut | lead-architect | agent default | 38K total (one figure in the readout) | — | 0 | Dropped notBuilding and section D from ticket 045 (Josh's trims at approval); 26 tool uses, 1 min |
| 045 section 0 | code-reviewer | agent default | 41K total (one figure in the readout) | — | 0 | meets, must-fix 0; 42 tests run on the one file |
| 045 section 0 | playtester | agent default | 31K total (one figure in the readout) | — | 0 | regressions 0; stopped early (only src/core changed) |
| 046 cut | lead-architect | agent default | 15K total (one figure in the readout) | — | 0 | Cut ticket 046 (streets test wall-clock limit) |
| 046 | renderer | sonnet | 49K total (one figure in the readout) | — | 0 | Dropped the 3000 ms assertion; added the 30 s test timeout after review; timed townLayout and dashLayout (about 1.6 s for all 65 maps) |
| 046 | code-reviewer | agent default | 16K total (one figure in the readout) | — | 0 | meets, must-fix 0; caught the 5 s default test timeout, fixed in a20279b |
| 046 | playtester | agent default | 13K total (one figure in the readout) | — | 0 | regressions 0; stopped early (test file only) |
| 045 section A | renderer | sonnet | 158K total (one figure in the readout) | — | 0 | pack:name keys, dev loader, gallery captions, guide chapters re-keyed (commit 771edcb); 64 tool uses, 9 min; 27 new tests |
| 045 section B | grid-simulator | agent default | 48K total (one figure in the readout) | — | 0 | Dev-only Vite plugin and atomic store (commit c107866); 13 tool uses, 2 min; 26 new tests |
| 045 sections A and B | gate (main session) | — | — | — | 0 | Combined scratch merge: 1651 passed, 1 failed (the old streets timing test, already fixed on main by 046) |
| 045 section A | code-reviewer | agent default | 69K total (one figure in the readout) | — | 0 | meets, must-fix 0 |
| 045 section B | code-reviewer | agent default | 43K total (one figure in the readout) | — | 0 | meets, must-fix 0 |
| 045 sections A and B | playtester | agent default | 18K total (one figure in the readout) | — | 0 | regressions 0; stopped early (harness imports nothing changed) |
| 045 section C | renderer | sonnet | 138K total (one figure in the readout) | — | 0 | Gallery clicks, hit test, in-order dev saver, `not saved` display (commit a8293a6); 50 tool uses, 7 min; 29 new tests |
| 045 section C | gate (main session) | — | — | — | 0 | tsc clean, 88 files, 1681 passed; production build checked: no click, endpoint or help-line code in dist |
| 045 section C | code-reviewer | agent default | 59K total (one figure in the readout) | — | 0 | meets, must-fix 0 |
| 045 section C | playtester | agent default | 16K total (one figure in the readout) | — | 0 | regressions 0; stopped early (harness never imports render3d) |
| 047 and 048 cut | lead-architect | agent default | 78K total (one figure in the readout) | — | 0 | Cut tickets 047 (exclude the video store) and 048 (POLYGON whole buildings, first slice); 27 tool uses, 4.5 min |
| 047 | renderer | sonnet | 72K total (two figures: 35K build, 37K fix) | — | 0 | BUILDING_EXCLUDE entry, pinned tests, guide chapter 5; a second pass fixed models.test.ts after the re-cut; 29 tool uses |
| 047 re-cut | lead-architect | agent default | 16K total (one figure in the readout) | — | 0 | Allowed models.test.ts and recorded the two facing.test.ts edits |
| 047 | gate (main session) | — | — | — | 0 | tsc clean, 88 files, 1681 passed on a checkout without pack files |
| 047 | playtester | agent default | 16K total (one figure in the readout) | — | 0 | regressions 0; stopped early (harness never imports render3d) |
| 047 | code-reviewer | agent default | 26K total (one figure in the readout) | — | 0 | meets, must-fix 0; judged the extra facing.test.ts edits and that no variety limit was loosened |
| 048 | renderer | sonnet | 144K total (one figure in the readout) | — | 0 | Town Pack houses on small and house lots with the SIMPLE Town per-type fallback; 14 fronts promoted from Josh's file; 24 new tests (commit 8dbcde8); 53 tool uses, 5 min |
| 048 | gate (main session) | — | — | — | 0 | tsc clean, 89 files, 1705 passed on a checkout without pack files |
| 048 | code-reviewer | agent default | 52K total (one figure in the readout) | — | 0 | meets, must-fix 0; checked the 14 fronts against the saved file |
| 048 | playtester | agent default | 16K total (one figure in the readout) | — | 0 | regressions 0; stopped early (harness never imports render3d) |
| 050 cut | lead-architect | agent default | 103K total (one figure in the readout) | — | 0 | Cut ticket 050 (City Pack assembly) for the overnight city-style goal; 16 tool uses, 5 min |
| 051, 052, 053 cut | lead-architect | agent default | 142K total (one figure in the readout) | — | 0 | Cut the terrace rows, dressing and procedural-city-guide tickets; 27 tool uses, 11 min |
| 050 section A | renderer | sonnet | 125K total (one figure in the readout) | — | 0 | stacks.ts recipes and pure assembly, 24 tests (commit 41e37ed); 33 tool uses, 9 min |
| 050 section A | gate (main session) | — | — | — | 0 | tsc clean, 90 files, 1728 passed on a checkout without pack files |
| 050 section A | code-reviewer | agent default | 64K total (one figure in the readout) | — | 0 | meets, must-fix 0; raised the open-precedence risk for section B |
| 050 section A | playtester | agent default | 15K total (one figure in the readout) | — | 0 | regressions 0; stopped early (harness never imports render3d) |
| 051 section A | renderer | sonnet | 129K total (one figure in the readout) | � | 0 | Dev-only street camera, 26 tests (commit 4fb83c8); 42 tool uses, 8 min |
| 051 section A | gate (main session) | � | � | � | 0 | tsc clean, 90 files, 1731 passed; production build: no street camera or gallery code in dist |
| 051 section A | code-reviewer | agent default | see 050 A row style: figure not shown | � | 0 | meets, must-fix 0 |
| 051 section A | playtester | agent default | 22K total (one figure in the readout) | � | 0 | regressions 0; stopped early (harness never imports render3d) |
| 050 section B | renderer | sonnet | 197K total (one figure in the readout) | � | 0 | Stack gallery (stackgallery.ts, gallery wiring, loadModels stackKeys), 32 new tests (commit 88e8865); 87 tool uses, 10 min |
| 050 section B | gate (main session) | � | � | � | 0 | tsc clean, 92 files, 1786 passed on a checkout without pack files |
| 050 section B | playtester | agent default | 16K total (one figure in the readout) | � | 0 | regressions 0; stopped early (harness never imports render3d) |
| 050 section B | code-reviewer | agent default | 80K total (one figure in the readout) | � | 0 | meets, must-fix 0; all section A follow-ups applied |
| 050 section C | renderer | sonnet | 228K total (one figure in the readout) | � | 0 | Three-step chain, stacks placed in the town, 34 provisional fronts, guide updated, 35 new tests (commit 59a1044); 63 tool uses, 12 min |
| 050 section C | gate (main session) | � | � | � | 0 | tsc clean, 93 files, 1821 passed on a checkout without pack files |
| 050 section C | code-reviewer | agent default | 91K total (one figure in the readout) | � | 0 | meets, must-fix 0; tall street-repeat deviation (2 in 2203) left for Josh |
| 050 section C | playtester | agent default | 17K total (one figure in the readout) | � | 0 | regressions 0; stopped early (harness never imports render3d) |
| 051 section B | renderer | sonnet | 277K total (one figure in the readout; three passes: build 255K, then two gate-fix passes) | � | 0 | Terrace rows in town.ts, parking lots and plazas, 21 new tests (commit 7677aa0), then four stacktown tests, the terrace skip and the debug3d stand-in fixed after the gate (ac30ad5, ac9fd3e); 95 tool uses, 22 min |
| 051 section B | gate (main session) | � | � | � | 0 | Three runs: 4 failures (stacktown, after merging 050 C), then 1 (debug3d), then green: tsc clean, 94 files, 1843 passed |
| 051 section B | playtester | agent default | 17K total (one figure in the readout) | � | 0 | regressions 0; stopped early (harness never imports render3d) |
| 051 section B | code-reviewer | agent default | 116K total (one figure in the readout) | � | 0 | meets, must-fix 0; re-hashed the old town.ts layout to prove terraces:false equals today's |
| 052 section A | renderer | sonnet | 169K total (one figure in the readout; build 158K, then the must-fix pass) | � | 0 | Pure dressing slots, 20 tests (commits 8a7a7e1, 4fc0822); 35 tool uses, 12 min |
| 052 section A | gate (main session) | � | � | � | 0 | Two runs, both green: 95 files, 1860 then 1863 passed |
| 052 section A | code-reviewer | agent default | 103K total (two rounds: 70K, then 33K) | � | 0 | Round 1 must-fix 1 (billboard face past the roof inset); round 2 meets, must-fix 0 |
| 052 section A | playtester | agent default | 17K total (one figure in the readout) | � | 0 | regressions 0; stopped early (nothing imports dressing.ts) |
| 051 section C | renderer | sonnet | 164K total (one figure in the readout) | � | 0 | Terrace packer terrace.ts, 16 tests (commit 7b7501d); 55 tool uses, 12 min; 90% far-gap closure unreachable with the real piece widths |
| 051 section C | gate (main session) | � | � | � | 0 | tsc clean, 95 files, 1859 passed |
| 051 section C | playtester | agent default | 18K total (one figure in the readout) | � | 0 | regressions 0; stopped early |
| 051 section C | renderer | sonnet | 269K total (build 164K, then the re-cut pass) | � | 0 | Packer with the seam-or-alley rule, 27 terracepack tests, townClears, Numbers rows (commits 7b7501d, 2ce5648) |
| 051 section C re-cut | lead-architect | agent default | 38K total (one figure in the readout) | � | 0 | Re-cut criterion 12 (seam, or alley, never a slit) after the reviewer proved the 90% closure unreachable |
| 051 section C | code-reviewer | agent default | 171K total (two rounds: 88K, then 83K) | � | 0 | Round 1 must-fix 1 (criterion lowered without a re-cut); round 2 must-fix 1 (far gap not measured to the real corner wall); taken to Josh as it stands |
| 051 section C | gate (main session) | � | � | � | 0 | Two runs, both green: 95 files, 1859 then 1870 passed |
| 051 section C | playtester | agent default | 34K total (two rounds: 18K, 16K) | � | 0 | regressions 0 both times |
| 052 section B | renderer | sonnet | 185K total (one figure in the readout) | � | 0 | Dressing drawn with InstancedMesh in the town and the stack gallery, planDressPieces, 20 tests (commit aae3816); 86 tool uses, 9 min |
| 052 section B | gate (main session) | � | � | � | 0 | tsc clean, 98 files, 1920 passed on a checkout without pack files; looked at in the browser via the street camera on map 64 |
| 052 section B | code-reviewer | agent default | see note: figure not shown | � | 0 | meets, must-fix 0 |
| 052 section B | playtester | agent default | 18K total (one figure in the readout) | � | 0 | regressions 0; stopped early |
| 052 section B | code-reviewer | agent default | 79K total (one figure in the readout) | � | 0 | meets, must-fix 0 |
| 052 section C | renderer | sonnet | 257K total (one figure in the readout) | � | 0 | furniture.ts (pavement furniture, parking lots, plazas, alleys), 16 tests (commit b260874); 61 tool uses, 17 min |
| 052 section C | gate (main session) | � | � | � | 0 | tsc clean, 99 files, 1936 passed on a checkout without pack files; plaza looked at in the browser |
| 052 section C | code-reviewer | agent default | see note: figure not shown | � | 0 | meets, must-fix 0 |
| 052 section C | playtester | agent default | 19K total (one figure in the readout) | � | 0 | regressions 0; stopped early |
| 052 section C | code-reviewer | agent default | 85K total (one figure in the readout) | � | 0 | meets, must-fix 0 |
| 053 | renderer | sonnet | 310K total (one figure in the readout) | � | 0 | Chapter 16, evaluation protocol R1 to R12, citymetrics.ts and its tests (commit 9926319); 69 tool uses, 15 min |
| 053 | gate (main session) | � | � | � | 0 | tsc clean, 100 files, 1967 passed on a checkout without pack files |
| 053 | code-reviewer | agent default | 84K total (one figure in the readout) | � | 0 | meets, must-fix 0; three thresholds lowered and documented for Josh |
| 053 | playtester | agent default | 20K total (one figure in the readout) | � | 0 | regressions 0; stopped early |
| 054 cut | lead-architect | agent default (Opus) | 91K total (one figure in the readout) | � | 0 | Cut ticket 054 (colour variety) after finding the 12 colourway atlases; added AssetColourway to src/core |
| 054 section A | grid-simulator | agent default | 95K total (one figure in the readout) | � | 0 | Converter exports the colourway atlases, 20 new tests (commit f566408); 41 tool uses, 4 min |
| 054 section A | code-reviewer | agent default | 43K total (one figure in the readout) | � | 0 | meets, must-fix 0 |
| 054 section A | playtester | agent default | 18K total (one figure in the readout) | � | 0 | regressions 0; stopped early |
| 054 section B | renderer | sonnet | 134K total (one figure in the readout) | � | 0 | Per-block colourways, colourway.ts, 31 tests (commit f34db97); 35 tool uses, 7 min |
| 054 section B | gate (main session) | � | � | � | 0 | tsc clean, 101 files, 1998 passed; checked in the browser with the real atlases |
| 054 section B | code-reviewer | agent default | 60K total (one figure in the readout) | � | 0 | meets, must-fix 0 |
| 054 section B | playtester | agent default | 18K total (one figure in the readout) | � | 0 | regressions 0; stopped early |
| 054 section C | renderer | sonnet | 121K total (one figure in the readout) | � | 0 | Guide colourway block, R13, drift check (commit d56a5c1); 28 tool uses |
| 054 section C | gate (main session) | � | � | � | 0 | tsc clean, 102 files, 2031 passed |
| 054 section C | code-reviewer | agent default | see 054 B: figure not shown | � | 0 | meets, must-fix 0 |
| 054 section C | playtester | agent default | 22K total (one figure in the readout) | � | 0 | regressions 0; stopped early |
| 070 cut | lead-architect | agent default | 173K total (one figure in the readout) | - | 0 | Ticket 070 and src/core/cityplan.ts types; 35 tool uses |
| 070 approval pass | lead-architect | agent default | 51K total (one figure in the readout) | - | 0 | 070 status approved; 064 to 068 superseded; 059 and 063 pointers |
| 070 correction (069 dropped) | lead-architect | agent default | 58K total (one figure in the readout) | - | 0 | D1 moves the 056 allocator as merged; P1 on named cities; Q6 added |
| 070 A1 | planner (general-purpose with planner.md) | sonnet | 159K total (one figure in the readout) | - | 0 | Pipeline skeleton and stage 1 (commit df53211); 42 tool uses |
| 070 A1 | gate (main session) | - | - | - | 0 | tsc clean, 126 files, 2732 passed, 20 skipped |
| 070 A1 | code-reviewer | agent default (opus) | 92K total (one figure in the readout) | - | 0 | meets, must-fix 0 |
| 070 A1 | playtester | agent default (sonnet) | 15K total (one figure in the readout) | - | 0 | regressions 0; stopped early |
| 070 A2 (A1 review fix) | planner (general-purpose with planner.md) | sonnet | 69K total (one figure in the readout) | - | 0 | STREETS_LEGEND "none" dropped (d8e09d4) |
| 070 A2 | renderer (general-purpose with renderer.md) | sonnet | 142K total (one figure in the readout) | - | 0 | tilecity reads stage 1; planview (60b7986); stopped on the purity whitelist |
| 070 A2 ruling | lead-architect | agent default (opus) | 24K total (one figure in the readout) | - | 0 | Josh's "Yes, widen it" recorded in A2 |
| 070 A2 ruling | renderer (general-purpose with renderer.md) | sonnet | 60K total (one figure in the readout) | - | 0 | purity whitelist widened (5ffcbca) |
| 070 A2 | gate (main session) | - | - | - | 0 | tsc clean, 127 files, 2747 passed, 20 skipped |
| 070 A2 | code-reviewer | agent default (opus) | 59K total (one figure in the readout) | - | 0 | meets, must-fix 0 |
| 070 A2 | playtester | agent default (sonnet) | 15K total (one figure in the readout) | - | 0 | regressions 0; stopped early |
| 070 A3 cut | lead-architect | agent default (opus) | 54K total (one figure in the readout) | - | 0 | section A3 (hide the HUD on the plan view); Josh: "Yes, hide it" |
| 070 A3 | renderer (general-purpose with renderer.md) | sonnet | 75K total (one figure in the readout) | - | 0 | planHidesHud + one main.ts line (5e13b97) |
| 070 A3 | gate (main session) | - | - | - | 0 | tsc clean, 127 files, 2757 passed, 20 skipped |
| 070 A3 | code-reviewer | agent default (opus) | 26K total (one figure in the readout) | - | 0 | meets, must-fix 0 |
| 070 A3 | playtester | agent default (sonnet) | 14K total (one figure in the readout) | - | 0 | regressions 0; stopped early |
| 070 B | planner (general-purpose with planner.md) | sonnet | 174K total (one figure in the readout) | - | 0 | stage 2 land, stage-list move (ccc5562) |
| 070 B | gate (main session) | - | - | - | 0 | tsc clean, 129 files, 2834 passed, 20 skipped |
| 070 B | code-reviewer | agent default (opus) | 60K total (one figure in the readout) | - | 0 | partly, must-fix 1 (laneCells quadratic, R-7) |
| 070 B | playtester | agent default (sonnet) | 19K total (one figure in the readout) | - | 0 | regressions 0; stopped early |
| 070 B round 2 | planner (resumed) | sonnet | 180K total, cumulative with round 1 (one figure in the readout) | - | 0 | laneCells Map; silent court fallback throws (4eabf0e) |
| 070 B round 2 | gate (main session) | - | - | - | 0 | with A3 merged in: tsc clean, 129 files, 2844 passed, 20 skipped |
| 070 B round 2 | code-reviewer | agent default (opus) | 22K total (one figure in the readout) | - | 0 | meets, must-fix 0 |
| 070 B round 2 | playtester | agent default (sonnet) | 14K total (one figure in the readout) | - | 0 | regressions 0; stopped early |
| 070 C1 | planner (general-purpose with planner.md) | sonnet | 273K total (one figure in the readout) | - | 0 | stage 3 mass, no courts (aac424b) |
| 070 C1 | gate (main session) | - | - | - | 0 | red: planview.test.ts used "mass" as its unbuilt stage (130/131 files) |
| 070 C1 fix | lead-architect | agent default (opus) | 15K total (one figure in the readout) | - | 0 | C1 Files gains planview.test.ts's unbuilt-stage example |
| 070 C1 fix | renderer (general-purpose with renderer.md) | sonnet | 64K total (one figure in the readout) | - | 0 | unbuilt-stage example follows CITY_STAGES (dc8793c) |
| 070 C1 | gate (main session) | - | - | - | 0 | tsc clean, 131 files, 2957 passed, 20 skipped |
| 070 C1 | code-reviewer | agent default (opus) | 89K total (one figure in the readout) | - | 0 | partly, must-fix 1 (R-7 linearity); five readings judged |
| 070 C1 | playtester | agent default (sonnet) | 14K total (one figure in the readout) | - | 0 | regressions 0; stopped early |
| 070 C1 round 2 | planner (resumed) | sonnet | 276K total, cumulative with round 1 (one figure in the readout) | - | 0 | partById and per-block grouping (c53a2a7) |
| 070 C1 round 2 | gate (main session) | - | - | - | 0 | tsc clean, 131 files, 2957 passed, 20 skipped |
| 070 C1 round 2 | code-reviewer | agent default (opus) | 34K total (one figure in the readout) | - | 0 | meets, must-fix 0 |
| 070 C1 round 2 | playtester | agent default (sonnet) | 14K total (one figure in the readout) | - | 0 | regressions 0; stopped early |
| 070 C2 (stopped) | planner (general-purpose with planner.md) | sonnet | 306K total (one figure in the readout) | - | 0 | stopped on the stop rule: P2 cannot hold (560193a) |
| 070 re-cut | lead-architect | agent default (opus) | 80K total, two passes (one figure in the readout) | - | 0 | B2 added, C2 re-cut, H1 door rule, P2 exception; Josh "Yes, all four" |
| 070 B2 | planner (general-purpose with planner.md) | sonnet | 119K total (one figure in the readout) | - | 0 | lanes only where court parts stay 8+ (ef992c7) |
| 070 B2 | gate (main session) | - | - | - | 0 | tsc clean, 131 files, 2961 passed, 20 skipped |
| 070 B2 | code-reviewer | agent default (opus) | 39K total (one figure in the readout) | - | 0 | meets, must-fix 0 |
| 070 B2 | playtester | agent default (sonnet) | 14K total (one figure in the readout) | - | 0 | regressions 0; stopped early |
| 070 C2 | lead-architect | agent default (opus) | 18K total (one figure in the readout) | - | 0 | CityOpening.mouth becomes a list (960ebf5) |
| 070 C2 | planner (general-purpose with planner.md) | sonnet | 194K total (one figure in the readout) | - | 0 | C2 under the four rulings, ok on 13 cities (cdfb84f) |
| 070 C2 | gate (main session) | - | - | - | 0 | tsc clean, 132 files, 3043 passed, 20 skipped |
| 070 C2 | code-reviewer | agent default (opus) | 109K total (one figure in the readout) | - | 0 | partly, must-fix 1 (frontage lot as a way in) |
| 070 C2 | playtester | agent default (sonnet) | 16K total (one figure in the readout) | - | 0 | regressions 0; stopped early |
| 070 C2 round 2 | planner (general-purpose with planner.md) | sonnet | 107K total (one figure in the readout) | - | 0 | frontage lot is not a way in; Josh "Yes, agreed" (6520b44) |
| 070 C2 round 2 | gate (main session) | - | - | - | 0 | tsc clean, 132 files, 3046 passed, 20 skipped |
| 070 C2 round 2 | code-reviewer | agent default (opus) | 36K total (one figure in the readout) | - | 0 | meets, must-fix 0 |
| 070 C2 round 2 | playtester | agent default (sonnet) | 14K total (one figure in the readout) | - | 0 | regressions 0; stopped early |
| 070 D1 pre-check | pipeline-designer (general-purpose with pipeline-designer.md) | opus | 154K total (one figure in the readout) | - | 0 | P1 fails on 6x4 seeds 1 and 2 as written; first-tile pass recommended |
| 070 D1 re-cut | lead-architect (general-purpose with lead-architect.md) | opus | 148K total (one figure in the readout) | - | 0 | edge-layer types; ticket write blocked by the guard (wrong agent type), edits handed on |
| 070 D1 re-cut | lead-architect | opus | 39K total (one figure in the readout) | - | 0 | applied the D1 re-cut and Q6 (2556ef5) |
| 070 D1 | streetscape (general-purpose with streetscape.md) | sonnet | 207K total (one figure in the readout) | - | 0 | D1 with the first pass, 13 named ok (2bdf6ef) |
| 070 D1 | gate (main session) | - | - | - | 0 | tsc clean, 135 files, 3135 passed, 20 skipped |
| 070 D1 | code-reviewer | opus | 65K total (one figure in the readout) | - | 0 | partly, must-fix 1 (stage threw on a short block) |
| 070 D1 | playtester | sonnet | 18K total (one figure in the readout) | - | 0 | regressions 0; stopped early |
| 070 D1 round 2 | streetscape (general-purpose with streetscape.md) | sonnet | 80K total (one figure in the readout) | - | 0 | a short block leaves the run ok (4b639de) |
| 070 D1 round 2 | gate (main session) | - | - | - | 0 | tsc clean, 135 files, 3135 passed, 20 skipped |
| 070 D1 round 2 | code-reviewer | opus | 29K total (one figure in the readout) | - | 0 | meets, must-fix 0 |
| 070 D1 round 2 | playtester | sonnet | 15K total (one figure in the readout) | - | 0 | regressions 0; stopped early |
| 070 T-junction design | Fable design session (separate session) | fable (first minutes opus) | not in this session's readout | - | 0 | docs/design/070-streets-t-junctions.md; Josh "C, split plan", "Yes, all four" |
| 070 A4 cut | lead-architect | opus | 135K total (one figure in the readout) | - | 0 | A4 cut, street-layer types (f8c9fc5) |
| 070 A4 cut | lead-architect | opus | 40K total (one figure in the readout) | - | 0 | criterion 0 + Q13 recorded (1d35551) |
| 070 A4 | planner (general-purpose with planner.md) | sonnet | 222K total (one figure in the readout) | - | 0 | split plan, 13 named ok (ca4382f) |
| 070 A4 | gate (main session, A4's own gate per Q13) | - | - | - | 0 | tsc clean; streets, pipeline, planview 111 passed |
| 070 A4 | code-reviewer | opus | 80K total (one figure in the readout) | - | 0 | partly, must-fix 1 (R-7 pair scans) |
| 070 A4 | playtester | sonnet | 19K total (one figure in the readout) | - | 0 | regressions 0; stopped early |
| 070 A4 round 2 | planner (general-purpose with planner.md) | sonnet | 90K total (one figure in the readout) | - | 0 | indexed lookups, digests unchanged (76db703) |
| 070 A4 round 2 | gate (main session) | - | - | - | 0 | tsc clean; 111 passed |
| 070 A4 round 2 | code-reviewer | opus | review round 2 (figure not reported) | - | 0 | meets, must-fix 0 |
| 070 A4 round 2 | playtester | sonnet | 15K total (one figure in the readout) | - | 0 | regressions 0; stopped early |
| 070 one-way design | Opus design session (separate session) | opus | not in this session's readout | - | 0 | docs/design/070-streets-one-way.md; Josh's five answers + width + S10 |
| 070 A4b | lead-architect | opus | 103K total (one figure in the readout) | - | 0 | A4b cut + criterion 0 (322b110, a331094) |
| 070 A4b | planner (general-purpose with planner.md) | sonnet | 277K total (one figure in the readout) | - | 0 | one-way streets (dd5c25b) |
| 070 A4b | code-reviewer / playtester | opus / sonnet | 95K / 14K | - | 0 | meets, must-fix 0; regressions 0 |
| 070 A4 pre-check | pipeline-designer (general-purpose) | opus | 342K total (one figure in the readout) | - | 0 | does not hold; four questions (1acb528) |
| 070 re-cut | lead-architect | opus | 129K total (one figure in the readout) | - | 0 | B3, C3, D1b re-cut; A4c added (d9314cf) |
| 070 A4c | planner (general-purpose with planner.md) | sonnet | 119K + 95K | - | 0 | S11; stopped on R-2; T floor 0.30 (aa2aa72, 3ec20e7) |
| 070 A4c stop | pipeline-designer (general-purpose) | opus | 161K total (one figure in the readout) | - | 0 | stop note + T floor measure (2013d85, c0c9042) |
| 070 A4c | lead-architect | opus | 49K total (one figure in the readout) | - | 0 | T floor recorded (2edc38e) |
| 070 A4c | code-reviewer / playtester | opus / sonnet | 46K / 14K | - | 0 | meets, must-fix 0; regressions 0 |
| 070 A4 pre-check re-run | pipeline-designer (general-purpose) | opus | 194K total (one figure in the readout) | - | 0 | holds off; on 11/13 (ec891f7) |
| 070 B3 | planner (general-purpose with planner.md) | sonnet | 141K total (one figure in the readout) | - | 0 | land on the split plan (a08d005) |
| 070 B3 | code-reviewer / playtester | opus / sonnet | 53K / 15K | - | 0 | meets, must-fix 0; regressions 0 |
| 070 C3 | planner (general-purpose with planner.md) | sonnet | 175K total (one figure in the readout) | - | 0 | mass on the split plan (1cddf1d) |
| 070 C3 | code-reviewer / playtester | opus / sonnet | 50K / 14K | - | 0 | meets, must-fix 0; regressions 0 |
| 070 6x6 pre-check | pipeline-designer (general-purpose) | opus | 178K total (one figure in the readout) | - | 0 | 16/20 with M; PB + 128 recommended (b44122f) |
| 070 6x6 re-cut | lead-architect | opus | 138K total (one figure in the readout) | - | 0 | A4d, A2b; D1b gains M and PB (4c1bd2a) |
| 070 A4d | planner (general-purpose with planner.md) | sonnet | 157K total (one figure in the readout) | - | 0 | 6x6 named list, split limit 128 (4d5cdb9, 03797ee) |
| 070 A4d | code-reviewer / playtester | opus / sonnet | 76K / 14K | - | 0 | meets, must-fix 0; regressions 0 |
| 070 D1b | streetscape (general-purpose with streetscape.md) | sonnet | 206K + 78K | - | 0 | edge on the split plan; round 2 cap test (60f6fc2, 7e0e82f) |
| 070 D1b | code-reviewer | opus | 73K + 27K | - | 0 | round 1 must-fix 1; round 2 meets |
| 070 D1b | playtester | sonnet | 14K + 15K | - | 0 | regressions 0 both rounds |
| 070 A2b | renderer (general-purpose with renderer.md) | sonnet | 74K total (one figure in the readout) | - | 0 | plan view default 6x6 (13c3d16) |
| 070 A2b | code-reviewer / playtester | opus / sonnet | 27K / 14K | - | 0 | meets, must-fix 0; regressions 0 |
| 070 group | gate (main session) | - | - | - | 0 | full gate dd8bde1: tsc clean, 139 files, 3348 passed, 20 skipped; merged 41d6cbc |
| 070 D2 re-cut | lead-architect | opus | 135K total (one figure in the readout) | - | 0 | D2 re-cut, kerb types (14d62a7) |
| 070 D2 pre-check | pipeline-designer (general-purpose) | opus | 179K total (one figure in the readout) | - | 0 | holds (ac27ce5) |
| 070 D2 | streetscape (general-purpose with streetscape.md) | sonnet | 309K + 93K | - | 0 | kerb line, ground pieces (26a6fe7); inlet checks (a42dc73) |
| 070 D2 | gate (main session) | - | - | - | 0 | full gate a42dc73: tsc clean, 140 files, 3610 passed, 20 skipped |
| 070 D2 | code-reviewer | opus | 103K + 24K | - | 0 | round 1 must-fix 1; round 2 meets |
| 070 D2 | playtester | sonnet | 14K + 16K | - | 0 | regressions 0 both rounds; merged 86e9e5c |
| 070 E re-cut | lead-architect | opus | 155K total (one figure in the readout) | - | 0 | E re-cut against D2 (de39c42) |
| 070 E | renderer (general-purpose with renderer.md) | sonnet | 343K + 139K | - | 0 | plan 3D (3ec919b); review fixes + blank-view fix (2bc0d00, 682a0d3) |
| 070 E | gate (main session) | - | - | - | 0 | full gate 682a0d3: tsc clean, 141 files, 3634 passed, 21 skipped |
| 070 E | code-reviewer | opus | 94K + 27K | - | 0 | round 1 must-fix 1; round 2 meets |
| 070 E | playtester | sonnet | 15K + 18K | - | 0 | regressions 0 both rounds |
| 070 F1 re-cut | lead-architect | opus | 162K + 57K | - | 0 | F1 re-cut, buildings types; L1 (ca61068, fca1bbc) |
| 070 F1 pre-check | pipeline-designer (general-purpose) | opus | 188K total (one figure in the readout) | - | 0 | 15/20 as cut; L1 fixes 20/20 (2ec3449) |
| 070 F1 | buildings (general-purpose with buildings.md) | sonnet | 252K + 84K | - | 0 | buildings stage (eeda1e6); R-7 + R-4 fixes (c2cc5ca) |
| 070 F1 | gate (main session) | - | - | - | 0 | full gate c2cc5ca: tsc clean, 145 files, 3678 passed, 21 skipped |
| 070 F1 | code-reviewer | opus | 96K + review round 2 | - | 0 | round 1 must-fix 2; round 2 meets |
| 070 F1 | playtester | sonnet | 14K + 15K | - | 0 | regressions 0 both rounds |
| 070 F2 re-cut | lead-architect | opus | 167K total (one figure in the readout) | - | 0 | F2 re-cut, column/piece types (a4810d5) |
| 070 F2 pre-check | pipeline-designer (general-purpose) | opus | 169K total (one figure in the readout) | - | 0 | holds; three questions (993ca7f) |
| 070 F2 | buildings (general-purpose with buildings.md) | sonnet | 212K total (one figure in the readout) | - | 0 | columns, pieces, roofs (05643a6) |
| 070 F2 | gate (main session) | - | - | - | 0 | full gate 05643a6: tsc clean, 148 files, 3707 passed, 22 skipped |
| 070 F2 | code-reviewer / playtester | opus / sonnet | review / 14K | - | 0 | meets, must-fix 0; regressions 0 |
| 070 G re-cut | lead-architect | opus | 132K total (one figure in the readout) | - | 0 | G re-cut against F1/F2 (445eb9c) |
| 070 G | renderer | sonnet | 138K total (one figure in the readout) | - | 0 | buildings drawn piece by piece (d8fd481) |
| 070 G | gate (main session) | - | - | - | 0 | full gate d8fd481: tsc clean, 148 files, 3715 passed, 23 skipped |
| 070 G | code-reviewer / playtester | opus / sonnet | 59K / 18K | - | 0 | meets, must-fix 0; regressions 0 |
| 070 G Q20 + H1 re-cut | lead-architect | opus | 181K total (one figure in the readout) | - | 0 | Q20 recorded; H1 split into H1/H1b/G2; F3 cut (9f711b6) |
| 070 H1 pre-check | pipeline-designer (general-purpose) | opus | 209K total (one figure in the readout) | - | 0 | did not hold; three questions (ff2da41) |
| 070 H1 re-cut | lead-architect | opus | 84K + 38K | - | 0 | Q21 recorded (4ef1779); F3 criterion 4 (962dccd) |
| 070 H1 | facades (general-purpose with facades.md) | sonnet | 301K total (one figure in the readout) | - | 0 | stage 7 ground storeys (5318f5c) |
| 070 F3 | buildings (general-purpose with buildings.md) | sonnet | 82K total (incl. round 2) | - | 0 | BACK_SAME_SHARE Decided; R-4 double by name (28c31a3) |
| 070 H1 + F3 | gate (main session) | - | - | - | 0 | 5318f5c failed 1 (buildings R-4); ba8eac3 failed 1; 80bc0e9: 154 files, 3783 passed, 25 skipped |
| 070 F3 / H1 | code-reviewer x2 / playtester | opus / sonnet | 28K, 89K / 25K | - | 0 | both meet, must-fix 0; regressions 0 |
| 070 H1b re-cut | lead-architect | opus | 189K total | - | 0 | H1b re-cut, CityDressingPiece types (ae39d10); asks for a pre-check |
| 070 G2 | renderer (general-purpose with renderer.md) | sonnet | 176K total | - | 0 | ground storeys drawn (a5d0730) |
| 070 G2 | gate (main session) | - | - | - | 0 | a5d0730: 154 files, 3788 passed, 25 skipped |
| 070 G2 | code-reviewer / playtester | opus / sonnet | 56K / 17K | - | 0 | meets, must-fix 0; regressions 0 |
| 070 H1b pre-check | pipeline-designer (general-purpose with pipeline-designer.md) | opus | 222K total | - | 0 | T1, X1, W1+LG need Josh (387b9bf) |
| 070 H1b re-cut 2 | lead-architect | opus | 65K total | - | 0 | Q22 recorded; T1, X1, W1+LG (bd6f438) |
| 070 H1b | facades (general-purpose with facades.md) | sonnet | 307K total | - | 0 | shopfront dressing (3f1a260) |
| 070 H1b | gate (main session) | - | - | - | 0 | 3f1a260: 158 files, 3828 passed, 27 skipped |
| 070 H1b | code-reviewer / playtester | opus / sonnet | 114K / 23K | - | 0 | meets, must-fix 0; regressions 0 |
| 070 H2 re-cut / pre-check | lead-architect / pipeline-designer (general-purpose) | opus / opus | 211K / 263K | - | 0 | H2 + H2b split (9d173c5); pre-check holds at 0.4, 7 questions |
| 070 H2 re-cut 2 | lead-architect | opus | 88K total | - | 0 | Q23 recorded (1d3d4f7) |
| 070 H2 | facades (general-purpose with facades.md) | sonnet | 344K total | - | 0 | fire escapes and wall props (6afc055) |
| 070 H2 | gate (main session) | - | - | - | 0 | 6afc055: 162 files, 3863 passed, 28 skipped |
| 070 H2 | code-reviewer / playtester | opus / sonnet | 100K / 25K | - | 0 | meets, must-fix 0; regressions 0 |
| 070 H2b re-cut (PW7) | lead-architect | opus | 64K total | - | 0 | H2's checks read H2's kinds only (e93632d) |
| 070 H2b | facades (general-purpose with facades.md) | sonnet | 278K total (2 rounds) | - | 0 | party-wall kit (150ab12 stopped; c5b67f0) |
| 070 H2b | gate (main session) | - | - | - | 0 | c5b67f0: 166 files, 3898 passed, 29 skipped |
| 070 H2b | code-reviewer / playtester | opus / sonnet | 75K / 21K | - | 0 | meets, must-fix 0; regressions 0 |
| 070 H3 re-cut / pre-check | lead-architect / pipeline-designer (general-purpose) | opus / opus | 180K / 224K | - | 0 | H3 re-cut with roofs field (55aba63); pre-check: 5 questions |
| 070 H3 re-cut 2 + H1c cut | lead-architect | opus | 138K total | - | 0 | Q24 recorded; H1c first cut (7d0fba1) |
| 070 H3 | facades (general-purpose with facades.md) | sonnet | 310K total | - | 0 | roofs and the roof exit (12f8959) |
| 070 H3 | gate (main session) | - | - | - | 0 | 12f8959: 170 files, 3941 passed, 31 skipped |
| 070 H3 | code-reviewer / playtester | opus / sonnet | 101K / 27K | - | 0 | meets, must-fix 0; regressions 0 |
| 070 H3b cut / pre-check | lead-architect / pipeline-designer (general-purpose) | opus / opus | 107K / 195K | - | 0 | H3b cut (b8ba0be); pre-check: per block, X 16, option (c) |
| 070 H3b re-cut | lead-architect | opus | 130K total | - | 0 | Q25 recorded (65fa9d3) |
| 070 H3b | facades (general-purpose with facades.md) | sonnet | 205K total | - | 0 | water-tower cap (4308d88) |
| 070 H3b | gate (main session) | - | - | - | 0 | 4308d88: 170 files, 3948 passed, 31 skipped |
| 070 H3b | code-reviewer / playtester | opus / sonnet | 48K / 21K | - | 0 | meets, must-fix 0; regressions 0 |
| 070 H1c pre-check | pipeline-designer (general-purpose) | opus | 260K total | - | 0 | holds; 4 questions; sketches in scratchpad h1cprobe |
| 070 H1c re-cuts | lead-architect | opus | 162K + 40K | - | 0 | Q26 (4df6a00); Q27 criterion 3 and rulings (79fef73) |
| 070 H1c | facades (general-purpose with facades.md) | sonnet | 338K total (2 rounds) | - | 0 | shop kinds and novelty signs (322f205 stopped; 97fb0f8) |
| 070 H1c | gate (main session) | - | - | - | 0 | 97fb0f8: 174 files, 3981 passed, 32 skipped |
| 070 H1c | code-reviewer / playtester | opus / sonnet | 92K / 22K | - | 0 | meets, must-fix 0; regressions 0 |
| 070 I re-cut / pre-check | lead-architect / pipeline-designer (general-purpose) | opus / opus | 269K / 291K | - | 0 | I re-cut (4f57528); pre-check: fails as cut, holds with Q5; 5 questions |
| 070 I re-cut 2 | lead-architect | opus | 69K total | - | 0 | Q28 recorded (ff47cce) |
| 070 I | landscape (general-purpose with landscape.md) | sonnet | 400K total | - | 0 | ground dressing (4ae2a41) |
| 070 I | gate (main session) | - | - | - | 0 | 4ae2a41: 183 files, 4147 passed, 33 skipped |
| 070 I | code-reviewer / playtester | opus / sonnet | 128K / 28K | - | 0 | meets, must-fix 0; regressions 0 |
| 070 J re-cut | lead-architect | opus | 232K total | - | 0 | J re-cut, no pre-check (9ae060c) |
| 070 J | renderer (general-purpose with renderer.md) | sonnet | 266K total | - | 0 | stages 7 and 8 drawn, R12 audit (f799495) |
| 070 J | gate (main session) | - | - | - | 0 | f799495: 183 files, 4163 passed, 35 skipped |
| 070 J | code-reviewer / playtester | opus / sonnet | 77K / 21K | - | 0 | meets, must-fix 0; regressions 0 |
| 070 L re-cut (L1/L2, K outline) | lead-architect | opus | 97K total | - | 0 | 12fc1f9 |
| 071 cut | lead-architect | opus | 118K total | - | 0 | pack power lines first cut (b816d97) |
| 070 L1 | renderer (general-purpose with renderer.md) | sonnet | 255K total | - | 0 | the switch, guide and grammar (6a8eb65) |
| 070 L1 | gate (main session) | - | - | - | 0 | 6a8eb65: 183 files, 4190 passed, 35 skipped |
| 070 L1 | code-reviewer / playtester | opus / sonnet | 79K / 20K | - | 0 | meets, must-fix 0; regressions 0 |
| 073 cut | lead-architect | opus | 203K total | - | 0 | city transformations first cut, from docs/design/073-transformations.md |
| 073 F0 | grid-simulator | sonnet | 35K total | - | 0 | apocalypse-ruin converted: 89 models, 0 failures, scale 1, one run |
| 073 A | lead-architect | opus | 101K total | - | 0 | era types in src/core/cityera.ts; re-cut A2, D1g, X-11 (252838b) |
| 073 A | gate (main session) | - | - | - | 0 | 252838b: 193 files, 4391 passed, 1 failed (powerkit fitLine, also on base 45baf20) |
| 073 A | code-reviewer / playtester | opus / sonnet | 66K / 15K | - | 0 | meets, must-fix 0; regressions 0 (merged 4a5077f) |
| 073 D1 kit check | pipeline-designer (general-purpose with pipeline-designer.md) | opus | 95K total | - | 0 | D1 kit against the intended-use note (98762a2) |
| 073 answers logged, B C1 D1 cut in full | lead-architect | opus | ~110K total | - | 0 | 82948fb |
| 073 B | planner (general-purpose with planner.md) | sonnet | 164K total | - | 0 | history stage (0e8f4f5) |
| 073 C1 | planner (general-purpose with planner.md) | sonnet | 207K total | - | 0 | resolver, era runner, T-1 and T-2 (0cefac1) |
| 073 E2 pre-check | pipeline-designer (general-purpose with pipeline-designer.md) | opus | 304K total | - | 0 | barricades by option C hold 20/20 (6ddffae) |
| 073 A3 | lead-architect | opus | 111K total | - | 0 | pass kinds, E2 cut (3b4a6d7) |
| 073 B r1 | code-reviewer / playtester | opus / sonnet | 64K / 19K | - | 0 | partly, must-fix 1 (era stage shape); regressions 0 |
| 073 C1 r1 | code-reviewer / playtester | opus / sonnet | 70K / 20K | - | 0 | partly, must-fix 1 (runner stop); regressions 0 |
| 073 B, C1 | gate (main session) | - | - | - | 0 | 0e8f4f5: 4407 passed; 0cefac1: 4480 passed; 1 failed each (powerkit fitLine, on base) |
| 073 C1 r2 | planner / code-reviewer / playtester | sonnet / opus / sonnet | ~7K / 31K / 17K | - | 0 | runner fix; meets, must-fix 0; regressions 0 (merged 5a0ad0f) |
| 073 B r2 | planner / code-reviewer / playtester | sonnet / opus / sonnet | ~16K / 35K / 15K | - | 0 | era stage shape; meets, must-fix 0; regressions 0 (merged 62b7cd2) |
| 073 A3 fix | planner (general-purpose with planner.md) | sonnet | 69K total | - | 0 | resolver keeps each pass kind (c91b148) |
| 073 C2 | renderer (general-purpose with renderer.md) | sonnet | 137K total | - | 0 | era switch, stage=history (60e2370) |
| 073 C2 | gate (main session) | - | - | - | 0 | 60e2370: 4510 passed, 1 failed (powerkit fitLine, on base) |
| 073 C2 | code-reviewer / playtester | opus / sonnet | ~60K / 17K | - | 0 | meets, must-fix 0; regressions 0 |
| 073 A3 | code-reviewer / playtester | opus / sonnet | 41K / 19K | - | 0 | meets, must-fix 0; regressions 0 (merged ba9cc62) |
| 073 D1 | tech-pass (general-purpose with tech-pass.md) | sonnet | 370K total | - | 0 | tech walls and pavement (838d90d) |
| 073 D1 eraview fix | renderer (general-purpose with renderer.md) | sonnet | 75K total | - | 0 | 3b92526 |
| 073 E2 | holdout-pass (general-purpose with holdout-pass.md) | sonnet | ~400K total | - | 0 | camps, farms, markets, barricades (e4864d0) |
| 073 F1 pre-check | pipeline-designer (general-purpose with pipeline-designer.md) | opus | 265K total | - | 0 | growth; option G for T-2 (63b3f36) |
| 073 D1 r1 | code-reviewer / playtester | opus / sonnet | ~70K / 22K | - | 0 | partly, must-fix 1 (free-third test); regressions 0 |
| 073 D1 | gate (main session) | - | - | - | 0 | e89a8a7: eraview premise failure (fixed 3b92526); 3b92526: 4547 passed, 1 failed (powerkit, on base) |
| 073 F1 cut, A4 cut | lead-architect | opus | 129K total + amend | - | 0 | b377c1e, fc13df8 |
| 073 D1 r2 | tech-pass / code-reviewer / playtester | sonnet / opus / sonnet | ~7K / ~40K / 17K | - | 0 | free-third test; meets, must-fix 0; regressions 0 |
| 073 A4 | lead-architect / code-reviewer / playtester | opus / opus / sonnet | 34K / ~30K / 20K | - | 0 | ruin kinds; meets, must-fix 0; regressions 0 |
| 073 E2 merge-in | holdout-pass | sonnet | ~8K | - | 0 | ERA_STAGES conflict; settle pins re-taken (bbaf67b) |
| 073 E2 | gate (main session) | - | - | - | 0 | bbaf67b: 4604 passed, 1 failed (powerkit, on base) |
| 073 D1g | renderer (general-purpose with renderer.md) | sonnet | ~250K total | - | 0 | tech drawn per key, 30 calls (f9d93b5) |
| 073 E2 | code-reviewer / playtester | opus / sonnet | ~60K / 18K | - | 0 | meets, must-fix 0; regressions 0 |
| 073 D1g r1 | code-reviewer / playtester | opus / sonnet | ~70K / 18K | - | 0 | partly, must-fix 1 (swap test); regressions 0 |
| 073 D1g | gate (main session) | - | - | - | 0 | f9d93b5: 4558 passed, 1 failed (powerkit, on base) |
| 073 D1g r2 | renderer | sonnet | ~7K | - | 0 | swap test, plan-view keys (d96304a); gate 4559 passed, 1 failed (powerkit, on base) |
| 073 F1 | ruin-pass (general-purpose with ruin-pass.md) | sonnet | 401K total | - | 0 | ruin growth, option G (9284f14) |
| 073 D1g r2 | code-reviewer / playtester | opus / sonnet | 30K / 18K | - | 0 | meets, must-fix 0; regressions 0 |
| 073 F1 r1 | code-reviewer / playtester | opus / sonnet | ~80K / 21K | - | 0 | partly, must-fix 1 (facade obstacles); regressions 0 |
| 073 F1 | gate (main session) | - | - | - | 0 | 9284f14: 4695 passed, 1 failed (powerkit, on base) |
| 073 F1 r2 | ruin-pass / code-reviewer / playtester | sonnet / opus / sonnet | ~30K / ~50K / 17K | - | 0 | facade obstacles; gate 4698 passed; meets, must-fix 0; regressions 0 |
| 073 goal head | gate (main session) | - | - | - | 0 | 9be274a: 4709 passed, 1 failed (powerkit, on base) |
| 073 E2 facade probe | general-purpose | sonnet | 79K total | - | 0 | found 30 to 45 hold-out pieces through facade pieces a city |
| 073 E2b | holdout-pass / ruin-pass re-pin | sonnet / sonnet | 166K / ~10K | - | 0 | hold-out keeps 0.3 m from facades (91da32c); F1 pins re-taken (e97b3f9) |
| 073 E2b | code-reviewer / playtester | opus / sonnet | ~60K / 16K | - | 0 | gate e97b3f9 4712 passed; meets, must-fix 0; regressions 0 |
| 073 Josh rulings re-cut | lead-architect | opus | ~90K | - | 0 | four rulings logged; F1b1, F1b2 cut (9052b0c) |
| 073 F1b1 | planner / gate / code-reviewer / playtester | sonnet / - / opus / sonnet | 97K / - / ~45K / 19K | - | 0 | 3296013: 4717 passed, 1 failed (powerkit, on base); partly, must-fix 1 (era in assertEraReadable); regressions 0 |
| 073 F1b1 r2, F1b2 | planner / ruin-pass / gate / code-reviewer / playtester | sonnet / sonnet / - / opus / sonnet | ~9K / ~46K / - / ~60K / 21K | - | 0 | 75f4171: 4720 passed, 1 failed (powerkit, on base); meets, must-fix 0 each; regressions 0 |
| 073 F1b3 | lead-architect / ruin-pass / gate / code-reviewer / playtester | opus / sonnet / - / opus / sonnet | ~80K / ~125K / - / ~60K / 22K | - | 0 | 4964d8b: 4726 passed, 1 failed (powerkit, on base); meets, must-fix 0; regressions 0 |
| 073 E2g | lead-architect / renderer / gate / code-reviewer / playtester | opus / sonnet / - / opus / sonnet | 119K / 212K / - / 50K / 17K | - | 0 | 1220431: 4743 passed, 1 failed (powerkit, on base); meets, must-fix 0; regressions 0 |
| 073 F1g | renderer / gate / code-reviewer / playtester | sonnet / - / opus / sonnet | 187K / - / 47K / 17K | - | 0 | b4595bd: 4759 passed, 1 failed (powerkit, on base); meets, must-fix 0; regressions 0 |
| 074 cut | lead-architect | opus | 127K total | - | 0 | asset gallery ticket and types (399c1ad) |
| 074 A | renderer / gate / code-reviewer / playtester | sonnet / - / opus / sonnet | 157K / - / ~45K / 20K | - | 0 | 05b2168: 4773 passed, 1 failed (powerkit, on base); meets, must-fix 0; regressions 0 |
| 073 E2g/F1g cut | lead-architect | opus | 119K total | - | 0 | 5a040b1 |
| 074 log | lead-architect | opus | 27K | - | 0 | a9f9e3b |
| 074 B | renderer (r1-r2) | sonnet | ~180K | - | 0 | viewer; lightrig fix (350be20) |
| 074 C | ui | (agent default) | 146K | - | 0 | page and dev switch (bceacc4) |
| 074 B+C r1 | gate / code-reviewer / playtester | - / opus / sonnet | - / ~70K / 26K | - | 0 | 7b4d979 gate: 2 lightrig failures (fixed); B partly (2 must-fix), C meets; regressions 0 |
| 074 B r2-r3 | renderer / code-reviewer | sonnet / opus | ~40K / 64K | - | 0 | notes in full, exposure (19d0716); meets, must-fix 0 |
| 074 gate | gate (main session) | - | - | - | 0 | 87a3e8c: gallery.test.ts main.ts word check tripped by the asset gallery (fixing) |
| 074 B+C | gate (main session) | - | - | - | 0 | 3c35cd6: 4866 passed, 1 failed (powerkit, on base) |
| 073 E2c | holdout-pass | sonnet | ~10K | - | 0 | barricade check: no bug; regression tests (917a67f) |
| 073/074 cleanup | lead-architect | opus | 174K | - | 0 | statuses, answer labels, intended-use note (a043b1f) |
| 074 notes sync | renderer (general-purpose with renderer.md) | sonnet | ~110K | - | 0 | PIECE_NOTES in step with the note; crowns row (d7ea58d, ba175be) |
| 07x cleanup | gate / code-reviewer / playtester | - / opus / sonnet | - / ~45K / 16K | - | 0 | 9741c6f: 4869 passed, 1 failed (powerkit, on base); meets, must-fix 0; regressions 0 |
| 076 cut + G1 log | lead-architect | opus | 101K + 24K | - | 0 | 6929473, b6f3de0 |
| 076 A+B | planner (general-purpose with planner.md) | sonnet | 188K | - | 0 | shared city cache; 8 folders switched (597decc..fb8392a) |
| 076 | gate (main session) | - | - | - | 0 | before c46827b 852.9 s / 4877; after fb8392a 665.5 s / 4908, all pass |
| 076 | code-reviewer / playtester | opus / sonnet | ~70K / 18K | - | 0 | meets, must-fix 0; regressions 0 |
| 080 cut | lead-architect | opus (agent default) | 42K total (one figure in the readout) | - | 0 | Cut the ticket; 8 tool uses, 2 min; not yet committed, waits for G1 |
| 080 A | renderer | sonnet (agent default) | 76K total (one figure in the readout) | - | 1 | Verbatim split into docs/city-style/ (9d37242); 47 tool uses, 4.5 min |
| 080 A | gate (main session) | - | - | - | 1 | 30bd09f: tsc clean; guide tests 139 passed, 1 skipped; changed-tests gate 593 passed, 26 skipped |
| 080 A | code-reviewer / playtester (general-purpose with playtester.md) | opus / sonnet | 39K / 65K | - | 1 | meets, must-fix 0 (05d82fe); regressions 0, no replay (21051d3) |
| 080 B1 | renderer | sonnet (agent default) | 141K + a short fix round (figure not in the readout) | - | 1 | STANDARD.md, checks, 112-row mapping table, exclusions and packs condensed (e2fe703, dd2576f); 74 tool uses, 10 min |
| 080 B1 | gate (main session) / code-reviewer | - / opus | - / 117K | - | 1 | tsc clean, changed-tests gate 543 passed, 26 skipped; meets, must-fix 0 (b5ba7fe); playtester not run (docs and tests only) |
| 080 B2a | renderer / code-reviewer | sonnet / opus | 175K / 69K | - | 1 | scale-and-lots, parking, light-and-accessibility condensed, testing-daylight split out (3d85dbd); meets, must-fix 0 (d32f6de) |
| 080 B2b | renderer / code-reviewer | sonnet / opus | 192K (build and one fix round) / 85K + 28K (round 2) | - | 2 | streets-and-blocks and buildings condensed into seven files (a639251, e6bbb01); round 1 partly, must-fix 1 (02c9c11); round 2 must-fix 0 (9dfd141) |
| 079 | lead-architect | opus (agent default) | 112K total (one figure in the readout) | - | 0 | Cut the ticket in 3 PRs; 26 tool uses, 7 min |
| 079 | planner (all sections, Q3 waiver) | sonnet (agent default) | 187K total over five resumes (PR 1, the split, PR 2, PR 3, PR 4) | - | 2 on PR 1 | 97 tool uses; PR 3 stopped at the 15-case cap and became PR 3 + PR 4 |
| 079 | code-reviewer | opus (agent default) | 62K (PR 1, two rounds) / 50K / 45K / 33K | - | 2 / 1 / 1 / 1 | All meets, must-fix 0 |
| 079 | gate (main session) | - | - | - | - | PR 1 whole suite 218 files, 4,181 passed (package.json changed); PRs 2-4 scoped: 82 s, 77 s, 45 s |
| cleanup 23 Nov | branch-cleaner (general-purpose on haiku) | haiku | 74K total | - | - | First cleanup pass, 5 tool uses |
| 080 B2c | renderer / code-reviewer | sonnet / opus | 231K (build and fix rounds) / 139K + 49K (round 2) | - | 2 | facades and frontage-and-interiors condensed into nine files (d0c0ed0, c6809d7, 4a9cc12); round 1 partly, must-fix 1; round 2 partly, must-fix 1 (the D-057o promotions, reverted in 4a9cc12, checked by the main session) |
| 081 N3 | lead-architect (cut and Q1) | opus (agent default) | 118,629 total (subagent total; the input/output split is not available) | - | 0 | Re-cut N3 in full and N3-Q1 |
| 081 N3 | puzzle-designer | Fable 5.2 | 550,942 total (subagent total; the input/output split is not available) | - | 1 | Built s11 to s15; PR #119, merged ef60db7 |
| 081 N3 | code-reviewer | opus | 119,658 total (subagent total; the input/output split is not available) | - | 1 | must-fix 0 |
| 081 N3 | branch-cleaner | haiku | 21,776 total (subagent total; the input/output split is not available) | - | - | Cleanup after the N3 merge |
| 081 NB | lead-architect (cut, G1 answers) | opus (agent default) | 163,532 total (subagent total; the input/output split is not available) | - | 0 | Cut NB (deliberate blow; reuse is free) |
| 081 BC | lead-architect (answers, BC0) | opus (agent default) | 45,720 total (subagent total; the input/output split is not available) | - | 0 | BC0 types |
| 081 BC1 | grid-simulator | sonnet (agent default) | 43,427 total (subagent total; the input/output split is not available) | - | 1 | Battery preview entry |
| 081 BC2 | ui | sonnet (agent default) | 53,494 total (subagent total; the input/output split is not available) | - | 1 | Preview key |
| 081 BC0-BC2 | code-reviewer | opus | 43,768 total (subagent total; the input/output split is not available) | - | 1 | PR #122 |
| 081 BC3 | renderer | sonnet (agent default) | 39,629 total (subagent total; the input/output split is not available) | - | 1 | Battery cue drawn; PR #123 |
| 081 BC3 | code-reviewer | opus | 37,863 total (subagent total; the input/output split is not available) | - | 1 | PR #123 |
| 081 N3 | lead-architect (mark done, usage) | opus (agent default) | 38,756 total (subagent total; the input/output split is not available) | - | - | Marked N3 done |
| 081 N4 | lead-architect (re-cut, Q1/Q2) | opus (agent default) | 218,393 total (subagent total; the input/output split is not available) | - | 0 | Re-cut N4 for build |
| 081 N4 | puzzle-designer | Fable 5.2 | 463,838 total (subagent total; the input/output split is not available) | - | 1 | Built s16 (NB1) to s20; PR #124 |
| 081 N4 | code-reviewer | opus | 102,522 total (subagent total; the input/output split is not available) | - | 1 | PR #124 |
| 081 N5 | lead-architect (re-cut, Q1) | opus (agent default) | 162,321 total (subagent total; the input/output split is not available) | - | 0 | Re-cut N5 for build |
| 081 N5 | puzzle-designer | Fable 5.2 | 585,869 total (subagent total, after the round 1 fix; the input/output split is not available) | - | 2 | Built s21 to s25 after the first run was interrupted; s24 fifth layer in round 1; PR #125, merged 5987ba4 |
| 081 N5 | code-reviewer | opus | 136,725 + 54,542 (round 2) (subagent totals; the input/output split is not available) | - | 2 | Round 1 must-fix 1 (s24 layer floor); round 2 must-fix 0 |
| cleanup 26 Nov (after N5) | branch-cleaner | haiku | 22,261 total (subagent total) | - | - | candidates 0 (all within 2 days) |
| 084 (cut) | lead-architect | opus | 226,958 total (subagent total; the input/output split is not available) | - | - | Cut ticket 084 first-play readability; 2 reports (resumed by message) |
| 084 A1 | lead-architect | opus | 54,131 total (subagent total; the input/output split is not available) | - | - | Build 084 A1 names and guide check |
| 084 A1 | code-reviewer | opus (agent default) | 41,002 total (subagent total; the input/output split is not available) | - | - | Review 084 A1 |
| 084 A2 | ui | haiku (agent default) | 58,069 total (subagent total; the input/output split is not available) | - | - | Build 084 A2 goal names |
| 084 A3 | puzzle-designer | sonnet | 27,013 total (subagent total; the input/output split is not available) | - | - | Build 084 A3 fixtures copy |
| 084 D1 | puzzle-designer | Fable 5.2 | 106,034 total (subagent total; the input/output split is not available) | - | - | Build 084 D1 guides s01-s03; 2 reports (resumed by message) |
| 084 T (cut) | lead-architect | opus | 148,519 total (subagent total; the input/output split is not available) | - | - | Add tips box section to 084; 2 reports (resumed by message) |
| 084 A2 | code-reviewer | opus (agent default) | 51,764 total (subagent total; the input/output split is not available) | - | - | Review 084 A2 |
| 084 A3 | code-reviewer | opus (agent default) | 38,984 total (subagent total; the input/output split is not available) | - | - | Review 084 A3 |
| 084 A4 | renderer | sonnet (agent default) | 21,754 total (subagent total; the input/output split is not available) | - | - | Build 084 A4 renderer off pilots |
| 084 M1 | lead-architect | opus | 47,946 total (subagent total; the input/output split is not available) | - | - | Build 084 M1 core fixtures; 2 reports (resumed by message) |
| 084 M3 | interaction | sonnet (agent default) | 20,719 total (subagent total; the input/output split is not available) | - | - | Build 084 M3 play fixtures |
| 084 A1b | grid-simulator | sonnet (agent default) | 31,871 total (subagent total; the input/output split is not available) | - | - | Build 084 A1b convert drops guide |
| 084 T1 | lead-architect | opus | 49,263 total (subagent total; the input/output split is not available) | - | - | Record T answers, build T1 |
| 084 M3 | code-reviewer | opus (agent default) | 27,958 total (subagent total; the input/output split is not available) | - | - | Review 084 M3 |
| 084 A4 | code-reviewer | opus (agent default) | 46,330 total (subagent total; the input/output split is not available) | - | - | Review 084 A4 |
| 084 M1 | code-reviewer | opus (agent default) | 36,673 total (subagent total; the input/output split is not available) | - | - | Review 084 M1 |
| 084 A1b | code-reviewer | opus (agent default) | 26,954 total (subagent total; the input/output split is not available) | - | - | Review 084 A1b |
| 084 T1 | code-reviewer | opus (agent default) | 43,850 total (subagent total; the input/output split is not available) | - | - | Review 084 T1 |
| 084 D1 | code-reviewer | opus (agent default) | 63,531 total (subagent total; the input/output split is not available) | - | - | Review 084 D1 |
| 084 A5 + M2 | grid-simulator | sonnet (agent default) | 50,256 total (subagent total; the input/output split is not available) | - | - | Build 084 A5 + M2; 2 reports (resumed by message) |
| 084 B | renderer | sonnet (agent default) | 123,053 total (subagent total; the input/output split is not available) | - | - | Build 084 B markers and pulse; 3 reports (resumed by message) |
| 084 T2b | puzzle-designer | Fable 5.2 | 86,000 total (subagent total; the input/output split is not available) | - | - | Build 084 T2b tips for 12-20; 3 reports (resumed by message) |
| 084 A5 + M2 | code-reviewer | opus (agent default) | 58,223 total (subagent total; the input/output split is not available) | - | - | Review 084 A5 + M2 |
| 084 A5 + M2 | code-reviewer | opus (agent default) | 26,474 total (subagent total; the input/output split is not available) | - | - | Re-review 084 A5 + M2 |
| 084 D1 | code-reviewer | opus (agent default) | 37,389 total (subagent total; the input/output split is not available) | - | - | Re-check 084 D1 fix |
| 084 T2b | code-reviewer | opus (agent default) | 78,839 total (subagent total; the input/output split is not available) | - | - | Review 084 T2b |
| 084 B | code-reviewer | opus (agent default) | 82,673 total (subagent total; the input/output split is not available) | - | - | Review 084 B |
| 084 M4 | ui | sonnet | 18,321 total (subagent total; the input/output split is not available) | - | - | Build 084 M4 ui fixtures |
| 084 M5 | renderer | sonnet | 27,158 total (subagent total; the input/output split is not available) | - | - | Build 084 M5 render fixtures |
| 084 A6 | puzzle-designer | sonnet | 31,739 total (subagent total; the input/output split is not available) | - | - | Build 084 A6 old puzzles out |
| 084 TI1 | lead-architect | opus | 76,307 total (subagent total; the input/output split is not available) | - | - | Record TI G1, build TI1; 2 reports (resumed by message) |
| 084 M4 and M5 | code-reviewer | opus (agent default) | 31,377 total (subagent total; the input/output split is not available) | - | - | Review 084 M4 and M5 |
| 084 B | code-reviewer | opus (agent default) | 36,232 total (subagent total; the input/output split is not available) | - | - | Re-review 084 B |
| 084 T2b | code-reviewer | opus (agent default) | 31,929 total (subagent total; the input/output split is not available) | - | - | Re-review 084 T2b |
| 084 A6 | code-reviewer | opus (agent default) | 45,242 total (subagent total; the input/output split is not available) | - | - | Review 084 A6 |
| 084 M6 | puzzle-designer | sonnet | 44,615 total (subagent total; the input/output split is not available) | - | - | Build 084 M6 panels out |
| 084 C | ui | haiku (agent default) | 115,537 total (subagent total; the input/output split is not available) | - | - | Build 084 C first-time callouts |
| 084 TI1 | code-reviewer | opus (agent default) | 48,690 total (subagent total; the input/output split is not available) | - | - | Review 084 TI1 |
| 084 TI2 | renderer | sonnet (agent default) | 77,584 total (subagent total; the input/output split is not available) | - | - | Build 084 TI2 tip icons draw |
| 084 T2a | puzzle-designer | Fable 5.2 | 70,250 total (subagent total; the input/output split is not available) | - | - | Build 084 T2a tips for 01-03 |
| 084 W | lead-architect | opus | 67,116 total (subagent total; the input/output split is not available) | - | - | Cut and build HUD 'Power source' |
| 084 C | code-reviewer | opus (agent default) | 71,964 total (subagent total; the input/output split is not available) | - | - | Review 084 C callouts |
| 084 M6 | code-reviewer | opus (agent default) | 56,090 total (subagent total; the input/output split is not available) | - | - | Review 084 M6 panels out |
| 084 T2a | code-reviewer | opus (agent default) | 66,946 total (subagent total; the input/output split is not available) | - | - | Review 084 T2a |
| 084 TI2 | code-reviewer | opus (agent default) | 55,727 total (subagent total; the input/output split is not available) | - | - | Review 084 TI2 |
| 084 D2 | ui | haiku (agent default) | 131,478 total (subagent total; the input/output split is not available) | - | - | Build 084 D2 guided start; 2 reports (resumed by message) |
| 084 E1 | ui | haiku (agent default) | 71,211 total (subagent total; the input/output split is not available) | - | - | Build 084 E1 why lines |
| 084 W | code-reviewer | opus (agent default) | 47,354 total (subagent total; the input/output split is not available) | - | - | Review 084 W |
| 084 D2 | code-reviewer | opus (agent default) | 67,613 total (subagent total; the input/output split is not available) | - | - | Review 084 D2 |
| 084 E1 | code-reviewer | opus (agent default) | 52,311 total (subagent total; the input/output split is not available) | - | - | Review 084 E1 |
| 084 D2 | code-reviewer | opus (agent default) | 28,848 total (subagent total; the input/output split is not available) | - | - | Re-review 084 D2 |
| 084 E2a | puzzle-designer | Fable 5.2 | 193,183 total (subagent total; the input/output split is not available) | - | - | Build 084 E2a re-lay s04-s07 |
| 084 T3 | ui | haiku (agent default) | 123,819 total (subagent total; the input/output split is not available) | - | - | Build 084 T3 tips box |
| 084 T3 | code-reviewer | opus (agent default) | 71,623 total (subagent total; the input/output split is not available) | - | - | Review 084 T3 tips box |
| 084 E2a | code-reviewer | opus (agent default) | 100,437 total (subagent total; the input/output split is not available) | - | - | Review 084 E2a |
| 084 TI3 | ui | haiku (agent default) | 78,283 total (subagent total; the input/output split is not available) | - | - | Build 084 TI3 tip icons; 2 reports (resumed by message) |
| 084 TI4 | puzzle-designer | opus (agent default) | 33,124 total (subagent total; the input/output split is not available) | - | - | Build 084 TI4 tip tokens |
| 084 TI4 | code-reviewer | opus (agent default) | 40,642 total (subagent total; the input/output split is not available) | - | - | Review 084 TI4 |
| 084 TI3 | code-reviewer | opus (agent default) | 44,291 total (subagent total; the input/output split is not available) | - | - | Review 084 TI3 |
| 084 TI2b (re-cut) | lead-architect | opus (agent default) | 57,008 total (subagent total; the input/output split is not available) | - | - | Re-cut 084 for wide reading icons |
| 084 TI2b | renderer | sonnet (agent default) | 32,984 total (subagent total; the input/output split is not available) | - | - | Build 084 TI2b reading width |
| 084 TI2b | code-reviewer | opus (agent default) | 44,747 total (subagent total; the input/output split is not available) | - | - | Review 084 TI2b |
| 084 TI3 | code-reviewer | opus (agent default) | 49,991 total (subagent total; the input/output split is not available) | - | - | Re-review 084 TI3 criterion 4 |
| 085 | lead-architect | opus (agent default) | 36,972 total (subagent total; the input/output split is not available) | - | - | Cut ticket: remove Day/Night toggle |
| 085 | renderer | sonnet (agent default) | 25,195 total (subagent total; the input/output split is not available) | - | - | Build 085 remove day toggle |
| 085 | code-reviewer | opus (agent default) | 24,803 total (subagent total; the input/output split is not available) | - | - | Review 085 |
| cleanup 28 Nov | branch-cleaner | haiku (agent default) | 44,315 total (subagent total; the input/output split is not available) | - | - | #160 |
| cleanup 29 Nov | branch-cleaner | haiku (agent default) | 34,491 total (subagent total; the input/output split is not available) | - | - | #172 |
| 084 E2b | puzzle-designer | Fable 5.2 | 189,381 total (subagent total; the input/output split is not available) | - | - | Build 084 E2b, s08 to s10 |
| 084 E2b | code-reviewer | opus (agent default) | 99,122 total (subagent total; the input/output split is not available) | - | - | Review 084 E2b |
| 084 F (re-cut) | lead-architect | opus (agent default) | 140,953 total (subagent total; the input/output split is not available) | - | - | Re-cut 084 F for Alice's device; 5 reports (resumed by message) |
| 084 F1 | renderer | sonnet (agent default) | 46,941 total (subagent total; the input/output split is not available) | - | - | Build 084 F1 low quality tier |
| 084 F1 | code-reviewer | opus (agent default) | 49,899 total (subagent total; the input/output split is not available) | - | - | Review 084 F1 |
| 084 F2a | renderer | sonnet (agent default) | 102,232 total (subagent total; the input/output split is not available) | - | - | Build 084 F2a chunked instancers |
| 084 F2a | code-reviewer | opus (agent default) | 73,852 total (subagent total; the input/output split is not available) | - | - | Review 084 F2a |
| 084 F2b | renderer | sonnet (agent default) | 100,035 total (subagent total; the input/output split is not available) | - | - | Build 084 F2b low-tier reach |
| 084 F2b | code-reviewer | opus (agent default) | 66,524 total (subagent total; the input/output split is not available) | - | - | Review 084 F2b |
| 084 F3 | ui | haiku (agent default) | 99,083 total (subagent total; the input/output split is not available) | - | - | Build 084 F3 graphics setting |
| 084 F3 | code-reviewer | opus (agent default) | 50,546 total (subagent total; the input/output split is not available) | - | - | Review 084 F3 |
| 084 I (cut) | lead-architect | opus (agent default) | 78,087 total (subagent total; the input/output split is not available) | - | - | Cut s04 inventory tip; 2 reports (resumed by message) |
| 084 I | ui | haiku (agent default) | 90,494 total (subagent total; the input/output split is not available) | - | - | Build 084 I parts callout |
| 084 L (cut) | lead-architect | opus (agent default) | 126,912 total (subagent total; the input/output split is not available) | - | - | Cut lamp-per-building section; 2 reports (resumed by message) |
| 086 | lead-architect | opus (agent default) | 72,773 total (subagent total; the input/output split is not available) | - | - | Cut ticket 086 level locking; 2 reports (resumed by message) |
| 084 I | code-reviewer | opus (agent default) | 43,780 total (subagent total; the input/output split is not available) | - | - | Review 084 I parts callout |
| 084 L | renderer | sonnet (agent default) | 48,879 total (subagent total; the input/output split is not available) | - | - | Build 084 L scenery lamps |
| 086 | ui | haiku (agent default) | 63,036 total (subagent total; the input/output split is not available) | - | - | Build ticket 086 locked levels |
| 084 L | code-reviewer | opus (agent default) | 49,525 total (subagent total; the input/output split is not available) | - | - | Review 084 L scenery lamps |
| 086 | code-reviewer | opus (agent default) | 45,655 total (subagent total; the input/output split is not available) | - | - | Review ticket 086 |
| 093 | lead-architect | opus (agent default) | 132,051 total (subagent total; the input/output split is not available) | - | - | Cut ticket 093 menus, items 1 to 10, answers and rules coverage (resumed by message) |
| 093 R1 | renderer | sonnet (agent default) | 58,846 total (subagent total; the input/output split is not available) | - | - | Build 093 R1 splash moon |
| 093 U1-U4 | ui | haiku (agent default) | 208,818 total (subagent total; the input/output split is not available) | - | - | Build 093 U1 to U4 menus, gear, tips, HUD |
| 093 | code-reviewer | opus (agent default) | 89,176 total (subagent total; the input/output split is not available) | - | - | Review 093 menus |
| 093 | branch-cleaner | (agent default) | 21,559 total (subagent total; the input/output split is not available) | - | - | Cleanup after #190 |
| 096 | lead-architect | opus (agent default) | 27,033 total (subagent total; the input/output split is not available) | - | - | Cut ticket 096 no stage box |
| 096 | ui | haiku (agent default) | 32,856 total (subagent total; the input/output split is not available) | - | - | Build 096, then the left-edge alignment (resumed twice) |
| 096 | code-reviewer | opus (agent default) | 50,257 total (subagent total; the input/output split is not available) | - | - | Review 096 and a fresh review after the alignment |
| 096 | branch-cleaner | (agent default) | 22,216 total (subagent total; the input/output split is not available) | - | - | Cleanup after #193 |
| 098 | lead-architect | opus (agent default) | 116,022 total (subagent total; the input/output split is not available) | - | - | Cut ticket 098, then the answers and the renumbering from 094; 3 reports (resumed by message) |
| 098 A | sound | (agent default) | 63,502 total (subagent total; the input/output split is not available) | - | - | Build 098 A quiet batteries, then the round-1 must-fix (resumed once) |
| 098 B | renderer | sonnet (agent default) | 45,188 total (subagent total; the input/output split is not available) | - | - | Build 098 B lamp loads |
| 098 B | code-reviewer | opus (agent default) | 38,481 total (subagent total; the input/output split is not available) | - | - | Review 098 B |
| 098 A | code-reviewer | opus (agent default) | 43,925 total (subagent total; the input/output split is not available) | - | - | Review 098 A round 1 |
| 098 A | code-reviewer | opus (agent default) | 32,900 total (subagent total; the input/output split is not available) | - | - | Review 098 A round 2 (fresh) |
| 098 | branch-cleaner | (agent default) | 23,469 total (subagent total; the input/output split is not available) | - | - | Cleanup after #200 |
| 099 | lead-architect | (agent default) | 76,268 total (subagent total; the input/output split is not available) | - | - | Cut 099 and record Josh's G1/Q1 answers |
| 099 A | interaction | (agent default) | 52,786 total (subagent total; the input/output split is not available) | - | - | Build 099 A |
| 099 A | code-reviewer | (agent default) | 40,126 total (subagent total; the input/output split is not available) | - | 1 | Review 099 A, must-fix 0 |
| 099 | branch-cleaner | (agent default) | 22,725 total (subagent total; the input/output split is not available) | - | - | Cleanup after #205, 0 candidates |
| 099 B | renderer | (agent default) | 39,422 total (subagent total; the input/output split is not available) | - | - | Build 099 B |
| 099 B | code-reviewer | (agent default) | 33,798 total (subagent total; the input/output split is not available) | - | 1 | Review 099 B, must-fix 0 |
| 0.2.2 | itch-release | (agent default) | 44,277 total (subagent total; the input/output split is not available) | - | - | Plan release 0.2.2 |
| 0.2.2 | itch-release | (agent default) | 59,835 total (subagent total; the input/output split is not available) | - | - | Apply release 0.2.2: butler push, rows, devlog published |
| 099 | branch-cleaner | (agent default) | 22,553 total (subagent total; the input/output split is not available) | - | - | Cleanup after #206 |
| 100 | lead-architect | (agent default) | 152,599 total (subagent total, cut and all re-cuts of 100 and 101; the input/output split is not available) | - | - | Cut 100 and 101, record Josh's answers and changes |
| 100 | ui | (agent default) | 153,100 total (subagent total; the input/output split is not available) | - | - | Build 100, rework layout, plain text, review fixes |
| 100 | code-reviewer | (agent default) | 55,181 total (subagent total; the input/output split is not available) | - | 1 | Review 100 round 1, must-fix 2 |
| 100 | code-reviewer | (agent default) | 38,503 total (subagent total; the input/output split is not available) | - | 2 | Review 100 round 2, must-fix 0 |
| 101 | ui | (agent default) | 97,363 total (subagent total; the input/output split is not available) | - | - | Build 101, Goal indent fix |
| 101 | code-reviewer | (agent default) | 43,272 total (subagent total; the input/output split is not available) | - | 1 | Review 101, must-fix 0 |
| 100/101 | branch-cleaner | (agent default) | 23,919 total (subagent total; the input/output split is not available) | - | - | Cleanup after #210, #211 |
| 0.2.3 | itch-release | (agent default) | 46,428 total (subagent total; the input/output split is not available) | - | - | Plan release 0.2.3 |
| 0.2.3 | itch-release | (agent default) | 67,590 total (subagent total; the input/output split is not available) | - | - | Apply release 0.2.3: butler push build 2574781, rows, devlog 1826226 published |
