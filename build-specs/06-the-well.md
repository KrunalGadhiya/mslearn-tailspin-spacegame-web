# 06 — THE WELL Build Spec

Anti-Tetris: pieces fall on their own; you spin a wrap-around cylindrical floor so they land flush. Vanilla TS + **Canvas 2D** (kept deliberately — wrapping camera + spin inertia; see GAME_CONCEPTS review notes). Hardest build in the set; do it after two or three others.

## 1. MVP scope

**In:** endless mode with floors (breather every 10 rings), 1×1/1×2/2×1 pieces, ring clears with cascade, depth score, daily seeded run, leaderboard-less (local best).
**Out:** L-pieces, greedy sliding pieces, wider cylinders, online leaderboard.

## 2. Data model

```ts
const C = 12;                       // columns around the cylinder
const R = 14;                       // visible rows
interface World {
  grid: Uint8Array;                 // C*R bits, 1 = filled; row 0 = floor
  rot: number;                      // continuous rotation in COLUMNS (float); rendered offset
  rotV: number;                     // rotation velocity (columns/sec) for inertia
  piece: { cells: {dc: number; dr: number}[]; col: number; y: number; vy: number } | null;
  rings: number; floor: number; state: 'falling' | 'breather' | 'dead';
}
```

**Key insight that keeps this tractable:** the piece always falls straight down in *screen space*; spinning the floor changes which columns pass beneath it. Landing column = `mod(piece.col - round(rot), C)`.

## 3. Core loop (fixed timestep)

```
accumulator pattern: logic at 120Hz, render each rAF.
tick:
  rot += rotV*dt; rotV *= friction; rotV snaps toward nearest integer alignment when |rotV| small (magnet)
  piece.y -= vy*dt (vy from floor level: base 3 rows/s, +6% per floor, cap 9)
  landing: for each piece cell, targetCol = mod(col + dc - round(rot), C);
           if y + dr <= heights[targetCol] → land: write cells, spawn next
  ring check: for each row r: if all C columns filled at r → clear row, shift above down, rings++
              (cascade: re-check after shift)
  every 10 rings → state 'breather' (3s, input locked, tally overlay, ad-safe), then floor++
  death: any landed cell with row ≥ R
```

Pieces from a seeded 5-bag of {1×1, 1×1, 1×2 vertical, 2×1 horizontal, 1×1}; daily mode uses `dailySeed('thewell')`.

Pure-logic split: `step(world, input, dt): World` is a pure function (grid math, collisions, clears) — fully unit-testable without canvas.

## 4. Input spec

- **Horizontal drag** anywhere: `rotV` follows finger velocity (1:1 while touching — direct manipulation; inertia + magnet only on release).
- **Tap left/right thirds** of the playfield: nudge exactly ±1 column (discrete fallback, ship-checklist compliant).
- No input during `breather`.

## 5. Rendering (Canvas 2D)

- Column i renders at `x = centerX + wrapDelta(i, rot) * colW * squash(wrapDelta)`, where `wrapDelta ∈ (-C/2, C/2]` and `squash(d) = cos(d/C * π) * 0.9 + 0.1` — fakes the cylinder; columns near the edges compress and fade (alpha ∝ squash). Back half isn't drawn.
- Cells: flat rounded rects, two alternating tones; falling piece is the only saturated color.
- Ring clear: white flash sweeping the row (one lerped rect), rows above drop with 90ms ease. Multi-ring: flashes stagger 60ms, `buzz.thump()` per ring.
- Floor breather: whole well translates down over 600ms, "FLOOR 4 — 38 rings" overlay.
- DPR-aware canvas sizing; target 60fps on a mid-range phone (this is ~200 rects/frame — trivial).

## 6. Feel tuning (this is the actual work — budget a full day)

| Constant | Start | Notes |
|---|---|---|
| friction | 0.92/frame @120Hz | lower = icier |
| magnet strength | snap when `|rotV|<0.8` col/s, ease 120ms | must never fight an active finger |
| base fall speed | 3 rows/s | +6%/floor, cap 9 |
| tap nudge anim | 100ms ease-out | |
| breather | 3s | ad slot lives here |
| landing haptic | tick; perfect notch-fill (piece exactly fills a gap) = thump | detect: landed cells complete a local height plateau |

## 7. Share & persistence

Local best depth + daily run result via `@core`.

```
THE WELL #33 🕳️
Floor 6 · 61 rings
```

## 8. Test plan

- `step`: table tests — landing on flat/uneven heights, wrap-around landing (col 11 piece onto col 0 gap), ring clear, cascade double-clear, death row.
- `wrapDelta`/`squash`: pure math tests incl. the C/2 boundary.
- Bag randomizer: property — every 5-piece window contains the bag distribution.
- Manual feel checklist: drag 1:1 fidelity; release inertia; magnet never fights finger; no tunneling at max fall speed (120Hz logic makes this safe).

## 9. Milestones

- **Day 1:** pure `step` + all logic tests (grid, wrap, clears, cascade).
- **Day 2:** canvas renderer with static world; drag/tap input driving `rot` live.
- **Day 3:** full loop integrated (fall, land, clear, death), floors + breathers.
- **Day 4:** feel day — friction/magnet/speed tuning against §6, ring-clear juice, haptics.
- **Day 5:** daily mode, share, score screens, PWA, perf pass.

## 10. AI prompt sequence

1. *"Pure TS: World type + step(world, input, dt) per §2–3 — grid as Uint8Array, wrap-around landing math, ring clears with cascade. Vitest table tests per §8. No canvas."*
2. *"Canvas renderer per §5: cylinder projection via wrapDelta/squash, DPR handling, render(world) only reads state."*
3. *"Input: pointer drag → rotV 1:1 while touching, inertia+magnet on release per §6; tap-thirds nudges. Feed into a fixed-timestep runner (120Hz accumulator + rAF render)."*
4. *"Ring flash / row drop / breather sequences per §5; wire haptics."*
5. *"Seeded 5-bag, daily mode, local best + @core share; death + score screens."*
