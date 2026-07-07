# 05 — LANDSLIDE Build Spec

Partition a two-color map into equal-size districts so your color wins the majority of them while outnumbered overall. React/Svelte + SVG, Zustand-style store. No backend for MVP.

## 1. MVP scope

**In:** 40 generated levels (4 tiers) + daily map; drag-through-cells and tap-to-add district building; district sealing/locking; win/lose; vote-share stat; streak + share.
**Out:** abstain cells, obstacles, three-party maps, no-ties hard mode (deferred/progression).

## 2. Data model

```ts
type Color = 'A' | 'B';                    // A = player's color
interface Puzzle {
  w: number; h: number;
  cells: Color[];                          // row-major
  districtSize: number;                    // N — every district exactly N cells
  districts: number;                       // D = (w*h)/N, odd so ties in the DISTRICT COUNT are impossible
  parShare: number;                        // generator's minimal winning A-share %, for the brag stat
}
interface RunState {
  assignment: Int16Array;                  // cell → district id, -1 = unassigned
  active: number[];                        // cell indices of the in-progress district (ordered)
  sealed: { id: number; winner: Color | 'tie' }[];
  phase: 'building' | 'won' | 'lost';
}
```

`districtSize` is **odd** in MVP → no district ties (dodges the tie question entirely; even sizes are the deferred hard mode).

## 3. Core logic (`src/logic.ts`)

```ts
export function canAdd(p: Puzzle, run: RunState, cell: number): boolean
// unassigned ∧ (active empty ∨ orthogonally adjacent to an active cell)
export function addCell / removeLast / clearActive(...)      // active district editing
export function sealActive(p: Puzzle, run: RunState): RunState
// requires active.length === districtSize; computes winner by majority; locks cells
export function isStuck(p: Puzzle, run: RunState): boolean
// any unassigned region has size % districtSize !== 0  → guaranteed dead end; surface immediately
export function outcome(p: Puzzle, run: RunState): 'won' | 'lost' | null
// after all D districts sealed: A wins if A-districts > D/2
```

`isStuck` (flood-fill over unassigned regions after every seal) is the quality-of-life kingpin — never let a player grind a map that's already dead. Show a gentle "this can't be completed — undo?" banner.

Undo model: sealing pushes a snapshot; undo pops (unlimited in levels, 3 in daily).

## 4. Generator (reverse construction, `src/generate.ts`)

1. **Partition first:** grow D contiguous districts of exactly N cells via seeded region-growing over the grid (retry until a full partition lands; standard technique, converges fast on rectangles).
2. **Assign votes:** pick `k = ⌈D/2⌉` districts for A to win with margin exactly 1 (⌈N/2⌉ A-cells), the rest are "packed" B wins (A gets 0–1 cells). Compute total A share — tier table drives how low it must be (reject outside range).
3. **Erase boundaries**, keep `cells`; `parShare` = constructed share.
4. **Anti-triviality check:** run a greedy solver (seal best-margin district first); if greedy wins without backtracking on tier ≥2, reject (map too easy).

| Tier | Board (cols×rows) | N | D | A-share target |
|---|---|---|---|---|
| 1 | 5×5 | 5 | 5 | 44–48% |
| 2 | 5×7 | 5 | 7 | 40–44% |
| 3 | 5×9 | 5 | 9 | 37–41% |
| 4 | 5×11 | 5 | 11 | 34–38% |

(Boards grow taller, never wider — 5 columns keeps cells ≥44px on a 360px screen, and D stays odd so the district count can't tie.)

Property tests: 200 seeds/tier — partition covers grid exactly; constructed solution wins; A-share within band; puzzle not greedy-solvable (tier ≥2).

## 5. Input spec

- **Drag through cells:** pointermove hit-tests cell centers; entering a new cell calls `canAdd` → snap-add with a tick. Dragging back over the previous cell = removeLast (Flow Free convention). Never freehand geometry — selection IS cells.
- **Tap** an adjacent unassigned cell = addCell; **tap the last active cell** = removeLast; **double-tap anywhere on the active district** when full = seal. Plus an explicit SEAL button in the thumb bar (≥44px) that lights up at exactly N cells.
- Cell size: board fits width; min 44px cells (tier boards are sized so this holds on 360px-wide screens).

## 6. Rendering & animation

- SVG: cell squares (A = warm amber, B = violet, desaturated), active district = thick ink outline path (recomputed from cell set), assigned districts tinted by winner at 85% opacity with a subtle stamp texture (CSS filter).
- **Seal moment:** outline strokes itself solid (SVG `stroke-dashoffset` animation, 240ms), district flood-tints to winner, `buzz.thump()`, tally chip (A 2 — B 1) bounces.
- Win reveal: districts re-flash in seal order, then "WON 5–2 with 38% of the vote".
- Lost/stuck: offending region pulses gray.
- High contrast: A gets diagonal hatching, B gets dots — pattern, not just hue.

## 7. Daily & share

Daily = tier ramps Mon→Sun, seed `dailySeed('landslide')`, 3 undos.

```
LANDSLIDE #17 🗳️
Won 5–2 with 38% of the vote
🔥 9 day streak
```

## 8. Tuning constants

| Constant | Start |
|---|---|
| Seal stroke animation | 240ms |
| District size N | 5 (odd, fixed for MVP) |
| Daily undos | 3 |
| Greedy-reject threshold | tier ≥ 2 |

## 9. Test plan

- `canAdd`/`sealActive`/`outcome`: table tests on 5×5 fixtures.
- `isStuck`: fixtures with dead regions (size 3 remainder etc.).
- Generator property suite (§4).
- Store: undo/redo snapshot integrity.

## 10. Milestones

- **Day 1:** logic + isStuck + tests; generator v1 (partition + votes).
- **Day 2:** anti-triviality solver + property suite; SVG board rendering with tap input.
- **Day 3:** drag input, seal animation, win/lose flows, daily + share + streak, PWA, tuning.

## 11. AI prompt sequence

1. *"Pure TS: types + canAdd/addCell/removeLast/sealActive/outcome/isStuck per §2–3, table tests per §9. No DOM."*
2. *"Region-growing partition generator + vote assignment per §4, seeded rng; then greedy-solver reject rule; property tests exactly as listed."*
3. *"SVG board component rendering Puzzle+RunState; tap-to-add input per §5 with SEAL button; all mutations through the store."*
4. *"Add drag-through-cells with back-drag removal per §5 (Flow Free convention); outline path recomputation from the active cell set."*
5. *"Seal/win/stuck animations per §6; daily + @core share/streak; high-contrast patterns."*
