# 02 — FOLD Build Spec

Fold a numbered grid like paper so overlapping cells sum to the target. Svelte + CSS 3D. No backend.

## 1. MVP scope

**In:** level mode (60 generated levels across 5 difficulty tiers) + daily fold; fold/undo; star for optimal fold count; streak + share.
**Out:** negative numbers, multipliers, blackout cells (progression tiers 3–5), Order mode (deferred backlog).

## 2. Data model

The board is a rectangle of stacks. Folding halves one dimension.

```ts
interface Board {
  w: number; h: number;
  cells: number[];        // row-major, length w*h; each = current visible SUM of its stack
  target: number;
  foldsLeft: number;
}
type Fold = { axis: 'x'|'y'; index: number };
// axis 'x', index i: fold line between column i-1 and i; the SMALLER side flips onto the larger.
// Only folds where foldedSideSize ≤ remainingSideSize are legal (paper can't overhang).
```

## 3. Core logic (`src/logic.ts`)

```ts
export function legalFolds(b: Board): Fold[]
export function fold(b: Board, f: Fold): Board
// e.g. axis 'x', folding left side (cols 0..i-1) onto cols i..:
//   new width = w - i; for x' in 0..i-1: cells[i + (i-1-x')] += cells[x']  (mirrored), per row.
export function isWon(b: Board): boolean   // every cell === target && (optionally) board is 1×1? NO:
// Win = all visible cells equal target. Board need not be 1×1.
export function unfold(b: Board, f: Fold, rng: () => number): Board  // inverse, splits values
export function generate(tier: 1|2|3|4|5, rng: () => number): { start: Board; optimal: Fold[] }
```

**Generator (reverse construction):**
1. Start from a solved board: dimensions from tier table, every cell = target (target drawn 5–15).
2. Apply `unfold` N times (N = folds for the tier). Each unfold picks a legal inverse fold and splits every affected stack `v → (a, v−a)` with `a ∈ [1, v−1]` (uniform), mirroring one part out to the new region.
3. Constraints: all intermediate and start values in `[1, 99]` (two digits max — reject split otherwise and resample); reject boards solvable in fewer than N folds (run the solver below).
4. `optimal` = the recorded fold sequence reversed.

**Solver (for the star + anti-shortcut check):** brute-force DFS over legal folds to depth `foldsLeft` (branching ≤ w+h−2, depth ≤ 5 → trivial).

| Tier | Board | Folds | Target range |
|---|---|---|---|
| 1 | 2×2–3×2 | 1–2 | 5–9 |
| 2 | 3×3 | 2–3 | 6–12 |
| 3 | 4×3 | 3 | 8–14 |
| 4 | 4×4 | 4 | 10–15 |
| 5 | 5×4 | 4–5 | 10–15 |

Property tests: `fold(unfold(b,f,rng), f) ≡ b` for 1 000 seeded cases; generated levels solvable in exactly N; all values ≤ 99.

## 4. FSM

`idle → folding(anim, input locked) → idle | won | dead` — `dead` = foldsLeft 0 and not won → auto-offer retry. Undo pops a board stack (free in level mode, disabled in daily).

## 5. Input spec

- **Swipe inward from an edge** across the playfield: candidate fold lines highlight as the finger crosses them; release commits the nearest line. Swipe must start within 24px of the board edge (prevents accidental folds while thinking).
- **Tap a fold-line hint chevron** (small arrows on each edge, ≥44px) as the discrete alternative.
- During `folding` all input is dropped.

## 6. Rendering & animation (the craft here)

- Board = CSS Grid of cell divs. Numbers use `font-variant-numeric: tabular-nums`.
- **Fold animation:** clone the folded region into an absolutely-positioned overlay with `transform-origin` on the fold line; animate `rotateY/rotateX` 0→180° over 320ms `cubic-bezier(.2,.7,.3,1)`; backface shows a plain paper color; on completion, swap in the new board state, flash the landed cells, `buzz.thump()`.
- Stack depth: cells with stack >1 get a 2px offset edge shadow per layer (max 3 shown).
- Win: remaining cells pulse once, then merge-scale toward center; show fold count vs optimal (star if equal).

## 7. Daily & share

Daily = tier ramps through the week (Mon tier 2 … Sun tier 5), seeded by `dailySeed('fold')`.

```
FOLD #88 📄
🟦🟦🟦  3 folds (par 3) ⭐
🔥 12 day streak
```

## 8. Tuning constants

| Constant | Start |
|---|---|
| Fold anim duration | 320ms |
| Edge swipe start zone | 24px |
| Value cap | 99 |
| Levels per tier | 12 |

## 9. Test plan

- Table tests for `fold` on hand-computed 3×3 examples (both axes, both sides, odd/even splits).
- Property: fold∘unfold identity; generator solvability & minimality; value bounds.
- Solver: known boards with known optima.

## 10. Milestones

- **Day 1:** logic + generator + solver, all tests green.
- **Day 2:** Svelte board, swipe/tap input, instant (no-anim) folding playable end-to-end.
- **Day 3:** fold animation overlay, stack shadows, win flow, daily + share + streak.
- **Day 4:** level select, tier progression, polish (timings, haptics), PWA.

## 11. AI prompt sequence

1. *"Pure TS: Board/Fold types and fold/unfold/legalFolds/isWon per §2–3, with the §9 table + property tests. No DOM."*
2. *"Generator + DFS solver per §3, seeded by an injected rng; property tests for solvability, minimality, and the 2-digit cap."*
3. *"Svelte component rendering Board as CSS Grid; commit folds through the FSM in §4; input per §5 (discrete chevrons first, then the edge-swipe)."*
4. *"CSS 3D fold overlay per §6 — clone region, rotate about the fold line, swap state on transitionend. Lock input during the animation."*
5. *"Daily mode, streaks, share card via @core."*
