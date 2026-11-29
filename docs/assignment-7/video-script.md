# Assignment 7: pipeline run video — shot list

About 5 minutes. Record the screen with OBS or the Windows Snipping Tool's video mode (Win+Shift+R), upload it unlisted to YouTube or Google Drive, and put the link in the submission.

The point the grader checks: content in the game was **traceably produced by the pipeline**. So each shot shows an agent writing a file, then the same file playing in the game.

## 1. The crew (30 s)
- Open `.claude/agents/` in the editor. Say: one instruction file per agent, each owns a folder; the hook in `.claude/hooks/pipeline_guard.py` keeps them in it.
- Open `CLAUDE.md` at *The loop for a ticket*: cut → build → CI → review → merge.

## 2. A live run: the puzzle-designer makes a level (2 min)
- In Claude Code, from `D:\rest-prototype`, ask for a small trial puzzle, for example: *"Spawn the puzzle-designer: design a trial puzzle `x01-demo` on a 6x6 city, seed 1, teaching one breaker and one switch, and run its checks."*
- Let it run on camera (speed up the dull middle in the edit). Show it writing `puzzles/city/x01-demo.city.json` and `x01-demo.md`, then running `npm run analyze` / `npm run check` and reading the numbers.
- Open the JSON it wrote: point at `city` (blocksX, blocksZ, seed), `nodes` placed on named poles and buildings, `capacity`, `target`.

## 3. It lands in the engine with no reformatting (1 min)
- `npm run dev`, open http://localhost:5173. The new puzzle is in the Map menu straight away (it is picked up by `import.meta.glob` in `src/main.ts`).
- Open it and solve it: click the breaker, click the switch, the target lights.
- Delete the trial files afterwards (`puzzles/city/x01-demo.*`); they are not part of the game.

## 4. The shipped content came from the same pipeline (1 min)
- Show `puzzles/city/s01-first-light.city.json` and its design note, then `reviews/` and one review with its `must-fix: 0`.
- On GitHub, one merged pull request with its green `test` check.
- Run `npm run build:itch` (or show its last output) and the zip in `D:\rest-itch\`.
- Open https://uronacid.itch.io/rest-circuts, enter the password, play stage 01 for 20 seconds.

## 5. Cost (30 s)
- Show `docs/assignment-7/audit.md`, the cost table: $1,935.44 measured from the transcripts, and the before/after table ($8.72 → $4.19 per merged change).
