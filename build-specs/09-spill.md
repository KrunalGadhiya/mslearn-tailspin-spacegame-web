# 09 — SPILL Build Spec

An ink blot spreads each tick; place a budget of wall segments on cell edges, in real time, to seal it in. Vanilla TS/Preact, **DOM grid + SVG wall overlay** (no canvas — per the verified review). No backend for MVP.

## 1. MVP scope

**In:** round-based level mode (30 levels, 4 tiers) with a survey phase; single blot; wall budget; score = cells saved; containment detection; daily blot.
**Out:** endless mode, multi-blot, wall decay, porous ground.

## 2. Data model — walls live on the EDGE GRAPH

```ts
interface Level {
  w: number; h: number;             // 12×16 typical
  origin: number;                   // blot start cell
  bias: { dx: number; dy: number; strength: number };  // growth personality (seeded)
  tickMs: number;                   // spread cadence
  walls: number;                    // budget
  surveyMs: number;                 // pre-spread planning window
}
// Edge id: every edge is BETWEEN two cells (or a cell and the border).
type EdgeId = `${number},${number},${'H'|'V'}`;   // H = edge below cell (x,y); V = edge right of cell (x,y)
interface RunState {
  stained: Set<number>;
  placed: Set<EdgeId>;
  wallsLeft: number;
  phase: 'survey' | 'live' | 'sealed' | 'escaped';
  ticks: number;
}
```

**The classic bug to avoid (stated for the AI):** walls block *edges between cells*, they do not occupy cells. All adjacency checks go through `blocked(a, b): boolean` which looks up the edge id between orthogonal neighbors a,b.

## 3. Core logic (`src/logic.ts`)

```ts
export function edgeBetween(w: number, a: number, b: number): EdgeId   // orthogonal neighbors only
export function spreadStep(level: Level, run: RunState, rng): Set<number>
// each stained cell stains each orthogonal neighbor UNLESS blocked(edge) — with probability:
//   p = 0.55 + bias.strength * alignment(dir, bias)   (clamped [0.25, 0.9])
// probabilistic spread = organic-looking growth; seeded rng keeps dailies fair/deterministic
export function isSealed(level: Level, run: RunState): boolean
// flood-fill from ALL stained cells through unblocked edges; sealed ⇔ the flood never
// reaches a border edge that is unblocked. (Border cells check their outer edge too.)
export function isEscaped(run, level): boolean   // any stained cell's outer border edge unblocked & stained cell on border
export function score(level, run): number        // total cells − stained cells, ×1.25 if sealed area ≤ 15 ("tight seal")
```

Seal check runs after every wall placement and every tick. `sealed` ends the round immediately (the stain may still visually "press" one more tick — render-only).

## 4. FSM & timing

`survey(input: walls placeable, blot frozen, surveyMs countdown) → live(tick every tickMs; walls still placeable) → sealed | escaped → score screen`

- Survey phase is the ad-safe breather (input locked only during an actual interstitial, per ship checklist).
- Escape = stain crosses the border → dramatic bleed-out animation, round lost, autopsy highlights the gap edge it exited through (store the exit edge).

| Tier | Grid | tickMs | walls | surveyMs |
|---|---|---|---|---|
| 1 | 10×12 | 900 | 10 | 5000 |
| 2 | 11×14 | 750 | 9 | 4000 |
| 3 | 12×16 | 650 | 9 | 4000 |
| 4 | 12×16 | 550 | 8 | 3000 |

Level "generation" is just (origin, bias, tier params) from seeded rng — no solvability search needed: the player can always wall a tight ring early (cheap) or gamble on terrain later; every level is winnable by construction with `walls ≥ perimeter of a 2×2 box = 8`.

## 5. Input spec (discrete edge placement — verified-review fix)

- Pointer event → find the nearest edge: compute cell-local coords; if within 14px of a cell boundary line, snap to that edge; otherwise snap to the nearest of the 4 edges of the touched cell **by distance to edge midlines**. Every edge is effectively reachable with a fat finger.
- **Tap** places a wall on the snapped edge. **A short swipe across a boundary** places on the crossed edge (feels like slashing; implement as: line from pointerdown→pointerup, place on the first edge that line crosses).
- Tap an existing wall → remove + refund **during survey only** (live walls are committed — panic is the game).
- Preview: while the finger is down, the candidate edge glows; release commits. `buzz.tick()` on placement.

## 6. Rendering & animation

- **Blot:** DOM grid of divs; a stained cell animates in with `scale(0.3)→1` + `border-radius` 60%→35% over 260ms, easing `cubic-bezier(.3,1.4,.5,1)` (overshoot = wobble). Cluster edges get randomized radii per-cell (seeded) → organic silhouette without canvas.
- **Walls:** SVG overlay; a placed wall strokes itself in (dashoffset, 120ms), brush-red, slightly overlong caps (calligraphic).
- **Seal moment:** stain cells all pulse once toward their center, then desaturate; score counts up; tight-seal bonus stamps "TIGHT SEAL ×1.25".
- **Escape:** exiting cells stretch off-board (scaleY out), board dims, the gap edge flashes; autopsy text: "It slipped the north side."
- Palette: ivory board, ink-black blot, brush-red walls. High-contrast: blot gets a white inner dot per cell.

## 7. Daily & share

Daily blot = tier-4 params + seeded bias/origin, one attempt.

```
SPILL #47 🩸
Sealed · saved 71% (tight ×1.25)
```

## 8. Tuning constants

| Constant | Start |
|---|---|
| Base spread probability | 0.55 (clamp 0.25–0.9) |
| Stain pop-in | 260ms overshoot |
| Edge snap radius | 14px |
| Tight-seal threshold | ≤15 cells, ×1.25 |
| Wall stroke-in | 120ms |

## 9. Test plan

- `edgeBetween` / `blocked`: exhaustive tests on a 3×3 (all 12 internal + 12 border edges) — this is where the cell-vs-edge bug dies.
- `spreadStep`: seeded determinism; walls actually block; bias skews distribution (statistical test over 1 000 steps).
- `isSealed`: fixtures — open board, ring-sealed, sealed-except-one-edge, border-adjacent seal.
- `score`: tight-seal boundary cases.

## 10. Milestones

- **Day 1:** edge graph + spread + seal detection, all tests green (spend the time here).
- **Day 2:** DOM/SVG renderer, survey/live loop, edge-snap input with preview.
- **Day 3:** seal/escape sequences, score screen, tiers, daily + share + streak, PWA, feel pass on pop-in/tick pacing.

## 11. AI prompt sequence

1. *"Pure TS: EdgeId model + edgeBetween/blocked per §2 — walls live on edges between cells, never on cells. Exhaustive 3×3 edge tests per §9."*
2. *"spreadStep with seeded probabilistic bias per §3 + isSealed via flood-fill-to-border per §3; fixture tests per §9."*
3. *"DOM grid + SVG overlay renderer per §6; stain pop-in animation with per-cell seeded radii."*
4. *"Edge-snap input per §5: 14px boundary snap, nearest-midline fallback, swipe-across placement, press-preview/release-commit."*
5. *"Round FSM per §4 with survey countdown; seal/escape/score flows; daily + @core share/streak."*
