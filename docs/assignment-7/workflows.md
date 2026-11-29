# Assignment 7: the pipeline's workflows

Diagrams of the workflows in [CLAUDE.md](../../CLAUDE.md). GitHub draws them; the full audit is in [audit.md](audit.md).

Shapes used throughout: rounded boxes are agents, diamonds are gates, and **Josh** marks every step that waits on Josh's own words in chat.

## 1. The whole pipeline

```mermaid
flowchart LR
    J1["Josh: a request"] --> LA("lead-architect<br/>cuts a ticket")
    LA --> G1{"Josh approves<br/>the ticket"}
    G1 -- yes --> B("builder agent<br/>code + tests on a branch")
    B --> CI{"GitHub Actions CI<br/>typecheck + tests"}
    CI -- red --> B
    CI -- green --> CR("code-reviewer<br/>reviews/NNN.md")
    CR -- "must-fix > 0" --> B
    CR -- "must-fix 0" --> G2{"Josh plays it<br/>and says merge"}
    G2 -- yes --> M["merge into main<br/>by pull request"]
    M --> BC("branch-cleaner<br/>orphaned branches")
    M --> REL["npm run build:itch"]
    REL --> ITCH["itch.io page<br/>(password-protected)"]

    PD("puzzle-designer") --> LV["puzzles/city/*.city.json"]
    LV --> CI
```

## 2. The loop for a ticket

```mermaid
flowchart TD
    A["Josh's request"] --> B("lead-architect writes<br/>tickets/NNN-slug.md:<br/>goal, owner, criteria, files")
    B --> C{"G1: Josh approves<br/>in his own words"}
    C -- no --> B
    C -- yes --> D["main session makes<br/>branch ticket/NNN-slug"]
    D --> E("owner agent builds it<br/>and writes its tests")
    E -- "needs another folder" --> B
    E --> F["main session merges origin/main,<br/>counts tests, opens the PR"]
    F --> G{"CI green and<br/>at most 15 tests?"}
    G -- no --> E
    G -- yes --> H("code-reviewer<br/>writes reviews/NNN-slug.md")
    H --> I{"must-fix items<br/>agreed?"}
    I -- "yes, round 1 or 2" --> E
    I -- "none left, or 2 rounds done" --> J["Show Josh: what it did,<br/>how to try it, the review"]
    J --> K{"Josh plays it:<br/>merge?"}
    K -- no --> E
    K -- yes --> L["merge into main with<br/>Josh's words in the commit"]
    L --> N["cleanup step"]
    L --> O{"PR number a<br/>multiple of 10?"}
    O -- yes --> P["one manual CI run,<br/>times into docs/ci-times.md"]
```

## 3. From the puzzle-designer to a playable stage

This is the engine integration: nothing between the agent's file and the game is done by hand.

```mermaid
flowchart LR
    I["Josh's idea, or an element<br/>from the brief"] --> PD("puzzle-designer")
    PD --> F1["puzzles/city/sNN-name.city.json<br/>city seed, nodes on named poles<br/>and buildings, capacity, target"]
    PD --> F2["sNN-name.md<br/>intended read, trap, numbers"]
    F1 --> T["npm run check / analyze / fit<br/>solvable, one intended solution"]
    T -- fails --> PD
    T -- passes --> V["Vite build:<br/>import.meta.glob loads<br/>puzzles/city/**/*.city.json"]
    V --> CITY["src/city regenerates the city<br/>from blocksX, blocksZ, seed"]
    CITY --> P["nodes placed on its poles<br/>and buildings"]
    P --> S["stage on the stage select<br/>(Three.js / WebGL)"]
    S --> PLAY{"Josh plays it"}
    PLAY --> W["his verdict under<br/>'What it taught us'"]
    W -- "he says lock" --> L["copied to puzzles/locked/"]
```

## 4. The loop for a release

Only when Josh calls something a release in chat.

```mermaid
flowchart TD
    A{"Josh: 'this is a release'"} --> B["npm run gate:full<br/>whole suite, detached worktree"]
    B -- red --> FIX("builders fix it")
    FIX --> B
    B -- green --> C("playtester replays every map<br/>npm run playtest")
    C --> D["playtests/release-name.md<br/>regressions: N"]
    D --> E{"regressions agreed?"}
    E -- "yes, round 1 or 2" --> T["fix tickets<br/>(ticket loop, no playtest)"]
    T --> C
    E -- "none, or 2 rounds done" --> F["show Josh the verdict"]
    F --> G{"Josh: done?"}
    G -- yes --> H["npm run build:itch<br/>zip in D:/rest-itch"]
    H --> I["Josh uploads to itch.io"]
```

## 5. The cleanup step

After every merge into main.

```mermaid
flowchart TD
    A["a merge into main"] --> B("branch-cleaner writes<br/>cleanups/YYYY-MM-DD.md")
    B --> C{"any candidates?"}
    C -- no --> Z["one line: nothing to clean"]
    C -- yes --> D["one card per branch to Josh:<br/>Delete or Keep"]
    D -- Keep --> K["left alone, named<br/>in the report"]
    D -- Delete --> E["tag archive/branch, unlink junctions,<br/>remove worktree, delete branch"]
    E --> R["Josh's answers recorded,<br/>report committed on main"]
    K --> R
    A --> O["main session stops its own<br/>finished tasks and servers"]
    O --> Q{"stray vitest / vite /<br/>blender processes?"}
    Q -- "not this session's" --> CARD["card to Josh: Stop or Leave"]
```

## 6. The mid-project cost cut (23 Nov 2026)

```mermaid
flowchart LR
    subgraph before ["Before: $8.72 per merged change"]
        direction TB
        b1["builder: unlimited tests"] --> b2["local full gate on the PC"]
        b2 --> b3["code-reviewer runs every test"]
        b3 --> b4["playtester replays every map<br/>on every ticket"]
    end
    subgraph after ["After: $4.19 per merged change"]
        direction TB
        a1["builder: at most 15 tests per PR"] --> a2["CI is the only gate"]
        a2 --> a3["code-reviewer runs<br/>only the branch's tests"]
        a3 --> a4["playtester only on a release"]
    end
    before --> after
```
