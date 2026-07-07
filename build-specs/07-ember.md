# 07 — EMBER Build Spec

Walk a dot across a dark grid; every cell you touch ignites and fades over your next moves; win the instant every cell is lit simultaneously. Svelte or vanilla TS, CSS Grid rendering, no backend.

## 1. MVP scope

**In:** 50 generated levels (5 tiers, walls from tier 3) + daily; move counter vs par; loss autopsy; streak + share.
**Out:** cold cells, teleports, dual-dot mode.

## 2. Data model

```ts
interface Level {
  w: number; h: number;
  walls: boolean[];        // row-major; wall cells are not part of the board
  start: number;           // cell index
  fade: number;            // moves a cell stays lit after ignition (incl. the ignition move)
  par: number;             // solver's best move count
  budget: number;          // par + slack; exceeding = loss
}
interface RunState {
  pos: number;
  heat: Uint8Array;        // per cell: remaining lit-moves, 0 = dark; walls stay 0
  moves: number;
  phase: 'playing' | 'won' | 'lost';
}
```

## 3. Core logic (`src/logic.ts`)

```ts
export function step(level: Level, run: RunState, dir: 'U'|'D'|'L'|'R'): RunState
// target = neighbor; if wall/out-of-bounds → return run unchanged (UI shakes; NOT a move)
// else: moves++; decrement every heat > 0; heat[target] = fade; pos = target
// win check: every non-wall cell heat > 0  → 'won'
// loss check: moves === budget && !won → 'lost'
export function isWinnable /* not needed at runtime — generator guarantees */
```

Order matters and is the game: decrement **before** igniting the target, so `fade = 9` means a cell survives the ignition move plus 8 more.

## 4. Solver (`src/solve.ts`) — powers par + generation

DFS over `(pos, heatVector, moves)` with pruning:

- **Bound 1:** remaining dark cells > remaining budget → cut.
- **Bound 2:** any lit cell's heat < BFS-distance(pos→that cell will need re-visit? cheaper proxy:) if the *earliest-expiring* lit cell dies before you could possibly return (`heat < bfsDist(pos, cell)`) **and** dark cells remain elsewhere → cut. (Admissible and cheap: precompute all-pairs BFS once per level, boards ≤ 8×8.)
- Memoize on `(pos, quantized heat signature)` — quantize heat to {0, low≤3, high} to keep the table small; memo only prunes provably-dominated states (same pos, all heats ≤). 
- Iterative deepening from a greedy upper bound (nearest-dark-cell walk) down; `par` = best found; cap search at 400ms/level, else reject the level (keeps generation snappy).

## 5. Generator

1. Tier table below → sample walls (0 for tiers 1–2; 2–5 wall cells for 3–5, never disconnecting the board — check with flood fill).
2. Pick start uniformly; run solver.
3. Accept if `par` within tier band and solver didn't time out. `budget = par + slack`.

| Tier | Board | fade | par band | slack |
|---|---|---|---|---|
| 1 | 4×4 | 9 | 15–18 | +6 |
| 2 | 5×5 | 11 | 24–30 | +6 |
| 3 | 5×5 +walls | 10 | 24–32 | +5 |
| 4 | 6×6 +walls | 13 | 34–44 | +5 |
| 5 | 7×7 +walls | 15 | 46–60 | +4 |

Property tests: 100 seeds/tier — board connected, solver solves within budget, par in band.

## 6. Input spec

- **Swipe** anywhere on the playfield: one step in swipe direction (threshold 24px). **Hold-and-slide** continues stepping every 140ms while the finger stays displaced (fast replays need this).
- **D-pad fallback** in the thumb bar (4 buttons ≥44px) — some players prefer taps; costs nothing.
- Wall bump: 4px shake on the dot + `buzz.tick()`; not counted as a move.

## 7. Rendering & animation

- CSS Grid; each cell's glow = one custom property: `style="--heat: 0.66"`, `background: color-mix(in oklab, var(--ember) calc(var(--heat)*100%), var(--dark))`. Updating = one string write per cell per move (≤49 cells — nothing).
- Dot: white-hot circle, 90ms ease hop between cells.
- **Win:** all cells snap to full brightness + one screen-wide brightness pulse (a fixed overlay div, opacity 0→0.5→0, 400ms) + `buzz.thump()`.
- **Loss autopsy (required, see GAME_CONCEPTS):** freeze input 1.5s; dead cells desaturate to gray, surviving cells hold bright orange; the first-expired cell pulses. Then the retry sheet slides up. Instant-retry is one tap.
- Move counter `moves / budget` top center; turns amber at budget−5, red at budget−2.

## 8. Daily & share

Daily = tier ramps through the week, seed `dailySeed('ember')`, unlimited attempts, share your best:

```
EMBER #131 🔥
Lit 6×6 in 41 moves (par 38)
🔥 4 day streak
```

## 9. Tuning constants

| Constant | Start |
|---|---|
| Swipe threshold | 24px |
| Hold-step repeat | 140ms |
| Hop animation | 90ms |
| Autopsy freeze | 1.5s |
| Solver time cap | 400ms/level |

## 10. Test plan

- `step`: table tests — ignition order (decrement-then-ignite), wall bump not a move, win on last-cell ignite, loss at budget.
- Solver: hand-solvable 3×3 fixtures with known par; pruning correctness (same result with pruning on/off on small boards).
- Generator property suite (§5).

## 11. Milestones

- **Day 1:** step + solver + generator, tests green (solver pruning is the day's real work).
- **Day 2:** grid renderer with `--heat` glow, swipe + d-pad input, win/loss/autopsy flows, daily + share + streak, PWA.

## 12. AI prompt sequence

1. *"Pure TS: Level/RunState + step() per §3 with the decrement-before-ignite rule; table tests per §10."*
2. *"DFS solver per §4: all-pairs BFS precompute, the two pruning bounds, iterative deepening from a greedy upper bound, 400ms cap. Verify pruning against brute force on 3×3/4×4 fixtures."*
3. *"Generator per §5 with connectivity check + property tests."*
4. *"CSS Grid renderer with per-cell --heat custom property per §7; swipe/hold/d-pad input per §6."*
5. *"Win pulse + loss autopsy per §7 (freeze, gray/orange split, first-expired pulse); daily + @core share/streak."*
