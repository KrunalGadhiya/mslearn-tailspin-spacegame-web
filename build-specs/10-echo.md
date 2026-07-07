# 10 — ECHO Build Spec

Navigate a maze while the screen shows only where you were two moves ago. Vanilla TS, CSS Grid, no backend. Second-easiest build; pairs well as the follow-up to HUSH.

## 1. MVP scope

**In:** 40 generated mazes (4 tiers; delay 2 in tiers 1–3, delay 3 in tier 4), wall-bonk feedback, win replay, par (BFS) + move rating, daily maze, streak + share.
**Out:** delay 4+, dark mazes, keys, moving gates.

## 2. Data model

```ts
interface Maze {
  w: number; h: number;
  walls: Uint8Array;      // per cell: 4-bit mask (N,E,S,W) of walls — standard maze representation
  start: number; exit: number;
  delay: number;          // render offset in MOVES
  par: number;            // BFS shortest path length
}
interface RunState {
  buffer: number[];       // position after each move; buffer[0] = start. TRUE pos = buffer.at(-1)
  bonks: number;          // wall hits (cost 1 move each, position unchanged)
  moves: number;          // steps + bonks
  phase: 'playing' | 'replaying' | 'won';
}
```

**The one rule that prevents the desync bug (state it verbatim to the AI):** the true position updates *instantly* in state on every input; the UI renders `buffer[max(0, buffer.length - 1 - delay)]` as a **pure read-side offset**. Inputs are never queued, delayed, or animated-then-applied. A bonk pushes the unchanged position into the buffer (so the echo visibly "stalls" two moves later — that's correct and delicious).

## 3. Core logic (`src/logic.ts`)

```ts
export function move(maze: Maze, run: RunState, dir: 'N'|'E'|'S'|'W'): RunState & { bonked: boolean }
// wall in dir → bonks++, moves++, buffer.push(current)  (bonked: true)
// else → buffer.push(neighbor), moves++; if neighbor === exit → phase 'replaying'
export function echoIndex(run: RunState, delay: number): number   // the render position
export function rating(moves: number, par: number): 0|1|2|3        // ⭐⭐⭐ ≤ par+2, ⭐⭐ ≤ par+6, ⭐ ≤ par+12
```

Win fires on the TRUE position reaching the exit — the player finishes before their echo does. Then `replaying`: the echo animates through the remaining buffer at 140ms/step to the exit (the payoff moment), then `won`.

## 4. Maze generation

- Recursive backtracker (perfect maze, exactly one path between any two cells) on the tier grid; seeded rng.
- `start` = a corner; `exit` = the cell with max BFS distance from start (guarantees a satisfying route); `par` = that distance.
- Tier guardrails: reject if par outside band (regenerate — cheap).

| Tier | Grid | delay | par band |
|---|---|---|---|
| 1 | 4×4 | 2 | 6–9 |
| 2 | 5×5 | 2 | 9–13 |
| 3 | 6×6 | 2 | 12–17 |
| 4 | 6×6 | 3 | 12–17 |

Property tests: 200 seeds/tier — maze perfect (cell count − 1 internal openings… simpler: BFS reaches all cells & no cycles via edge count), par in band, exit ≠ start.

## 5. Input spec

- **Swipe** anywhere: one step (threshold 24px). Deliberate pace — no hold-repeat in MVP (the game is thinking, not sprinting).
- **D-pad** in the thumb bar as the discrete alternative (≥44px).
- Input is accepted during `playing` at any rate — the buffer handles it (see §2 rule).

## 6. Rendering & animation

- CSS Grid maze: wall masks render as cell border segments (2px, slate). Dim overall (the world is "half-seen").
- **Echo marker:** ghost-cyan disc gliding 120ms ease between cells, with two trailing afterimages at buffer indices −1 and −2 from the echo (opacity 0.35 / 0.15). The true position NEVER renders during play.
- **Bonk feedback:** `buzz.fail()` + a white flash ring at the *echo* position (accessibility fallback: the flash is the visual twin; it appears where the player is looking, even though the bonk happened 2 moves "ahead" — this ambiguity is the game).
- Exit: softly pulsing ring. Header: `moves / par` + delay badge ("echo −2").
- **Win replay:** input locks; echo glides the remaining buffer; on arrival, maze brightens to full, the true path draws itself as a light stroke (SVG polyline overlay), stars pop. This 2-second sequence is the whole reward — polish it.

## 7. Daily & share

Daily = tier ramps Mon→Sun, seed `dailySeed('echo')`, unlimited attempts, best shared:

```
ECHO #58 👻
6×6 · 19 moves (par 15) ⭐⭐
🔥 11 day streak
```

Stats page charts your average (moves − par) over time — the "memory horizon" brag from GAME_CONCEPTS.

## 8. Tuning constants

| Constant | Start |
|---|---|
| Echo glide | 120ms |
| Replay step | 140ms |
| Swipe threshold | 24px |
| Star bands | par+2 / +6 / +12 |
| Afterimage opacities | 0.35 / 0.15 |

## 9. Test plan

- `move`: table tests — normal step, bonk (moves++ + unchanged push), win detection on true pos, buffer integrity under rapid sequences (10 inputs in one tick).
- `echoIndex`: boundary cases (fewer moves than delay → clamps to start).
- Maze gen property suite (§4).
- Manual: mash-swipe test — echo must never teleport or reorder.

## 10. Milestones

- **Day 1 AM:** maze gen + move/echoIndex + tests.
- **Day 1 PM:** grid renderer, echo marker + afterimages, swipe/d-pad input, playable.
- **Day 2:** win replay + path draw, bonk feedback, stars, daily + stats + share + streak, PWA, glide tuning.

## 11. AI prompt sequence

1. *"Pure TS: recursive-backtracker maze gen with wall bitmasks, BFS par, farthest-cell exit per §4; property tests per §4/§9."*
2. *"move()/echoIndex() per §2–3. CRITICAL RULE, verbatim: true position updates instantly in state; the UI renders buffer[len−1−delay] as a pure offset; never queue inputs; bonks push the unchanged position. Table tests per §9 including a 10-rapid-input case."*
3. *"CSS Grid maze renderer from wall masks; ghost echo marker with two afterimages per §6; the true position must have no DOM representation during play."*
4. *"Swipe + d-pad input per §5; bonk flash + haptic per §6."*
5. *"Win replay sequence + SVG path draw per §6; stars, daily, stats chart, @core share/streak."*
