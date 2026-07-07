# 03 — LOW TIDE Build Spec

Place stones between rhythmic tides to steer floodwater into basins and away from huts. Vanilla TS/Preact, DOM rendering, no backend for MVP.

## 1. MVP scope

**In:** 40 generated levels (4 tiers), single tide source per level, fixed tide count, stones budget, star for stones spared; daily "king tide" level.
**Out:** multi-edge tides, springs (deferred), porous stones, tide heights.

## 2. Data model

```ts
type Terrain = 'sand' | 'basin' | 'hut' | 'rock';       // rock = pre-placed blocker
interface Level {
  w: number; h: number;
  terrain: Terrain[];          // row-major
  source: { edge: 'N'|'S'|'E'|'W' };  // whole edge floods
  tides: number;               // how many flood cycles (MVP: water recedes fully between tides, basins stay filled)
  stones: number;              // budget
  par: number;                 // min stones needed (from generator)
}
interface RunState {
  placed: Set<number>;         // cell indices with player stones
  filledBasins: Set<number>;
  wetHuts: Set<number>;        // any entry = fail
  tidesDone: number;
  phase: 'place' | 'flood' | 'won' | 'lost';
}
```

## 3. Core logic (`src/logic.ts`)

```ts
export function floodOrder(level: Level, placed: Set<number>): { cell: number; dist: number }[]
// Multi-source BFS from every source-edge cell that isn't blocked (rock/stone).
// Water passes through sand and basins; stops at rocks, stones, huts... NO — huts don't block:
// water reaching a hut cell wets it (fail condition). Huts are targets, not walls.
// Returns cells in BFS order with distance (drives the wave animation).
export function applyTide(level: Level, run: RunState): RunState  // updates filledBasins/wetHuts/tidesDone
export function isWon(level: Level, run: RunState): boolean  // all basins filled ∧ no wet huts ∧ tidesDone ≤ tides
export function isLost(run: RunState): boolean               // any wet hut, or tides exhausted with unfilled basins
```

## 4. Generator (`src/generate.ts`) — the long pole

1. Sample terrain: w×h from tier table; scatter 2–5 basins and 1–3 huts with placement rules (huts never on the source edge row; basins reachable from source through sand).
2. Scatter 0–4 rocks (tier ≥2) to create texture.
3. **Solvability search:** iterate stone subsets by increasing size (cap size 6; use the *candidate set* = cells on BFS frontier paths toward huts, not all cells — prune hard). A placement is a solution if `applyTide` × tides yields win.
4. `par` = smallest winning size. Reject if: no solution ≤ budget, or solution with 0 stones exists (too easy), or par < tier minimum.
5. `stones = par + slack` (slack 1–2 by tier).

| Tier | Board | Basins | Huts | Par range |
|---|---|---|---|---|
| 1 | 6×8 | 2 | 1 | 1–2 |
| 2 | 7×9 | 3 | 1–2 | 2–3 |
| 3 | 8×10 | 3–4 | 2 | 3–4 |
| 4 | 8×12 | 4–5 | 2–3 | 4–6 |

Property tests: 200 seeded levels per tier — all solvable within budget, none solvable with 0 stones, par correct (verify by exhaustive check on small boards).

## 5. FSM & timing

`place(timer) → flood(anim) → place | won | lost`

- Place phase: 6s timer shown as a thin draining bar (tier 1: 8s). The wave **always** waits for the timer — never surprise-flood.
- Flood phase: input locked (ship checklist); wave animates ~40ms per BFS-distance step; then water recedes (reverse animation at 2× speed), basins remain filled.
- Between tides is the ad-safe breather.

## 6. Input spec

- **Tap a sand cell** during place phase → stone (if budget left). Tap a stone → remove it (refund). Cells ≥44px via grid sizing (board max-width drives cell size; min 40px cell + padding hit area).
- Stones budget shown as pebble icons in the thumb bar; current tide "wave N of M" in header.

## 7. Rendering & animation

- DOM grid. Terrain colors: sand `#d9c9a3`, basin outline teal, hut = small triangle glyph, rock dark gray, stone slate rounded.
- **The wave trick:** on flood, set each cell's `transition-delay: dist * 40ms` and toggle a `.wet` class — the BFS-ordered stagger reads as a rolling wave with zero canvas. Recede = same, reversed, faster.
- Wet basin: fills solid teal + ripple ring once. Wet hut: flashes red, board shakes 4px, `buzz.fail()`.
- Win: all basins shimmer; stones spared shown as stars.

## 8. Daily & share

Daily "king tide" = tier 4 seeded by `dailySeed('lowtide')`, one attempt, share:

```
LOW TIDE #61 🌊
🏠🏠 dry · 🪣🪣🪣🪣 full
Stones spared: 2 ⭐
```

## 9. Tuning constants

| Constant | Start |
|---|---|
| Place timer | 8s → 6s by tier |
| Wave step | 40ms/dist |
| Recede speed | 2× |
| Stone budget slack | +1–2 over par |
| Solver stone cap | 6 |

## 10. Test plan

- `floodOrder`: table tests on tiny hand-drawn maps (blockers, unreachable pockets, hut wetting).
- `applyTide`/`isWon`/`isLost`: scenario tests.
- Generator property suite (§4).
- One perf test: tier-4 generation < 200ms average (else tighten candidate pruning).

## 11. Milestones

- **Day 1:** flood logic + tests; generator v1 (no par verification).
- **Day 2:** solvability search + par + full property suite (budget most of the day).
- **Day 3:** DOM board, place/flood loop, wave animation, win/lose flow.
- **Day 4:** tiers/level select, daily, share, tuning (place timer + wave feel), PWA.

## 12. AI prompt sequence

1. *"Pure TS multi-source BFS floodOrder + applyTide/isWon/isLost per §3, with §10 table tests. No DOM."*
2. *"Generator per §4: terrain sampling, then a minimal-stone-set search over frontier candidate cells with subset-size iteration capped at 6. Property tests exactly as §4 lists."*
3. *"DOM grid renderer + place-phase input per §6; FSM per §5 with the place timer."*
4. *"Wave animation via per-cell transition-delay = BFSdist × 40ms per §7; recede reversed at 2×; lock input during flood."*
5. *"Daily king tide + share + streak via @core; level select screen."*
