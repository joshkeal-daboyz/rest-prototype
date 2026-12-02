# Rest: Circuits

## ▶ Play it: [uronacid.itch.io/rest-circuts](https://uronacid.itch.io/rest-circuts)

1. Open the link and enter the page password (given with the class submission; the page is password-protected because the game ships licensed 3D models).
2. Start the game (click **Run game** if itch.io shows it), then pick stage **01 · First light**. A desktop browser (Chrome, Edge or Firefox) works best.
3. Each stage: light the buildings the priests want lit (listed in the HUD). **Click a breaker** to turn its line on or off, **click a switch** to send power down its other line, and **click a fault** to repair it with a part. The feed has too little power for everything, so choose what stays dark. Right-drag or the arrow keys pan, the wheel zooms, F shows the whole map. The full guide is [HOW-TO-PLAY.md](HOW-TO-PLAY.md).

## Assignment 7 audit (summary)

Full audit with tables: [docs/assignment-7/audit.md](docs/assignment-7/audit.md). Workflow diagrams: [docs/assignment-7/workflows.md](docs/assignment-7/workflows.md). Video shot list: [docs/assignment-7/video-script.md](docs/assignment-7/video-script.md).

- **What the pipeline produced.** A crew of Claude Code agents ([.claude/agents/](.claude/agents/)) wrote the game: 25 puzzle levels (`puzzles/city/s01`–`s25`, by the `puzzle-designer`, each checked by `npm run analyze`), the generated 3D city they sit on (`src/city/`), the power simulator, the Three.js view, input, HUD, onboarding text and sound, the asset converter and the itch.io build script. 84 tickets, 318 reviews, 167 pull requests.
- **Engine integration (WebGL / Three.js, Vite).** A level is a `.city.json` file in `puzzles/city/`; `src/main.ts` loads the folder with `import.meta.glob`, places each node on the city's poles and buildings, and lists it on the stage select. No hand reformatting: a new file is a new stage on the next build. `npm run build:itch` makes the uploaded zip.
- **Manual steps left.** Josh's approval of each ticket, merge and puzzle (kept deliberately, against slop); playing puzzles for fun; building and uploading the zip on his PC, because the licensed models can't be in CI. Removing them: merge on a scored gate (CI green, reviewer must-fix 0, the headless harness solving every stage), a private CI runner holding the models, and itch.io's `butler push` from CI.
- **Architecture I'd change.** One giant ticket per goal (ticket 081 is 4,038 lines, read by every agent on it). Instead: one small file per section plus an index, so an agent reads only its section.
- **Cost (measured from the real transcripts, API rates).** **$1,935.44** for 31,061 messages over 28 Oct–29 Nov 2026. Most expensive: the Opus 5.5 orchestrating sessions ($671); among agents, the `lead-architect` ($280). 63% of the bill is cache reads, i.e. re-reading long context. Sustainable for a small funded team; for a solo developer only on a flat-rate subscription or with the cuts above.
- **Mid-project cost cut (23 Nov 2026).** Before: a local test gate, a playtester replay on every ticket, unlimited tests per PR. After: CI is the only gate, playtests only on releases, at most 15 tests per PR. Cost per merged change **$8.72 → $4.19**; per working day $138 → $88.

---

The power-routing minigame prototype for [*Rest*](https://github.com/joshkeal-daboyz/rest-gdd), a game about a raccoon mechanic relighting a dead city. A top-down map of a town section: the player throws breakers and switches and spends scarce parts to route the failing feed's limited power to what the priests want lit, choosing what stays dark. This repo exists to test that puzzle in 2D before any 3D work, and to produce two things the 3D game takes as-is: the map files and the pure-logic grid simulator.

**Status:** first playable prototype (the shrine circuit). See [docs/prototype-brief.md](docs/prototype-brief.md).

## What is here

| Path | What |
| --- | --- |
| [docs/prototype-brief.md](docs/prototype-brief.md) | What the prototype is, the rules it carries from the GDD, the puzzle set, the folder owners, and "done when" |
| [docs/gdd-review.md](docs/gdd-review.md) | Review of the GDD, 27 Oct 2026; the prototype's questions come from it |
| [docs/pipeline-review.md](docs/pipeline-review.md) | Review of the Forge art pipeline in rest-gdd, and how its shape is reused here for code |
| [puzzles/SCHEMA.md](puzzles/SCHEMA.md) | The grid puzzle format (becomes `levels/*.grid.json` in the 3D game) |
| [puzzles/lamp-row.grid.json](puzzles/lamp-row.grid.json) · [lamp-row.md](puzzles/lamp-row.md) | The GDD's tutorial job as the first puzzle, with its design note |
| [CLAUDE.md](CLAUDE.md) | The rules and the ticket / puzzle loops for the agent crew |
| [.claude/agents/](.claude/agents/) | The crew: lead-architect, grid-simulator, puzzle-designer, renderer, interaction, ui, code-reviewer |
| `tickets/`, `reviews/` | One file per ticket and per review (created by the crew) |

## Running it (once there is code)

Requires Node.js LTS.

```bash
npm install
npm run dev        # the game and the puzzle editor
npm test           # Vitest
npm run analyze puzzles/lamp-row.grid.json
```

## How work happens

Josh asks → the lead-architect cuts a ticket → Josh approves → a builder agent implements on a branch with tests → the code-reviewer reviews independently → Josh plays it and says merge. Puzzles: the puzzle-designer drafts one per element under test → Josh plays it → his verdict goes in the design note → he locks the ones that work. Details in [CLAUDE.md](CLAUDE.md).
