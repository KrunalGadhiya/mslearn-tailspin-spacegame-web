# 08 — BLACK SHEEP Build Spec

25 generated tiles obey one hidden rule; one violates it; find the impostor in as few taps as possible. React + generated SVG. The daily flagship — its share loop carries the whole portfolio.

## 1. MVP scope

**In:** daily puzzle (tap-to-guess, categorical hints on misses, 4 guesses max), practice mode (unlimited, rated tiers 1–2 rules), reveal animation, stats + streak + share.
**Out:** relational/compound rules (tiers 2–3), archive, server percentiles.

## 2. Tile & rule model

```ts
interface Tile {
  shape: 3 | 4 | 5 | 6;            // polygon sides
  color: 0 | 1 | 2 | 3;            // palette index
  dots: 1 | 2 | 3 | 4;             // dot count drawn inside
  rot: 0 | 1 | 2 | 3;              // orientation quarter-turns
}
type Attr = 'shape' | 'color' | 'dots' | 'rot';

interface Rule {
  id: string;
  attrs: Attr[];                    // which attributes the rule involves (drives hints)
  test: (t: Tile) => boolean;
  describe: string;                 // human text for the reveal, e.g. "dot count equals side count − 2"
}
```

**MVP rule registry (~24 rules, tier 1 = single/double attribute):** examples —
`dots === shape - 2`, `color is warm (0|1) ⇔ dots is even`, `rot === 0 for triangles`, `dots ≥ 3 ⇒ shape ≥ 5`, `color !== 3`, `shape is even`, `dots !== color + 1`, … Each rule must accept **≥ 40% of the full 4×4×4×4 = 256 tile space** (else boards look homogeneous and the rule is guessable by sight alone).

## 3. Generator with the uniqueness guarantee (`src/generate.ts`) — the secret sauce

```ts
export function generate(registry: Rule[], rng): { tiles: Tile[]; answer: number; rule: Rule }
```

1. Pick target rule `R` (seeded).
2. Sample 24 distinct tiles satisfying `R` (rejection-sample from the 256-space; enforce variety: no attribute value occupying >60% of the board).
3. Sample 1 violator tile `v` (fails `R`), distinct from all 24.
4. **Ambiguity check (brute force — do NOT reach for a CSP library):** for every rule `R'` in the registry, count violators on the full 25-tile board. Reject the board unless: for all `R'` with exactly-1 violator, that violator is tile `v`. (A player reasoning with any consistent rule still lands on the same answer.)
5. Also reject if `v` violates `R` "loudly" — i.e. `v` differs from a satisfying tile in ≥3 attributes (too easy to spot as an outlier without deducing anything).
6. Shuffle positions; `answer` = index of `v`.

**The mandated property test (from GAME_CONCEPTS):** *generate 1 000 boards; assert exactly 1 tile fails the target rule and 0 other registry rules single out a different tile.* Plus: all tiles distinct; variety constraint holds; generation p95 < 50ms.

## 4. Guess & hint logic (`src/logic.ts`)

```ts
interface GameState { guesses: number[]; hints: Hint[]; solved: boolean; failed: boolean }  // 4 guesses max
type Hint = { kind: 'not-attr'; attr: Attr } | { kind: 'attr-involved'; attr: Attr }
export function guess(state, tileIdx, puzzle): GameState
```

Hint on wrong guess, priority order (each given once):
1. An attribute **not** in `rule.attrs` → "The rule doesn't involve **color**."
2. An attribute in `rule.attrs` → "The rule involves **dots**."
3. Last resort → "The impostor is in row N" (only possible on guess 3).

4 wrong guesses = failed → full reveal anyway (always show the "ohhh").

## 5. Reveal animation

Whether solved or failed: sweep the grid row-by-row; each tile briefly enlarges its rule-relevant attribute (e.g. dots pulse) with a ✓; the impostor gets an ✗ and a shake; then `rule.describe` types out beneath. This is the retention moment — budget real polish time.

## 6. Rendering

- Tiles are generated SVG: regular polygon path (rotated by `rot`), `dots` laid out on a small ring inside, palette from `@core` (high-contrast mode swaps palette AND adds per-color inner strokes — color is rule-relevant, so patterns must disambiguate).
- 5×5 grid, tiles ≥ 56px, gap 8px; selected tile lifts (scale 1.06 + shadow); guessed-wrong tiles dim 40%.
- Header: guess pips (🟩⬜⬜⬜ style); hint banner slides in under the grid.

## 7. Daily, stats, share

- Daily seed `dailySeed('blacksheep')`; puzzle number = days since epoch date.
- Stats modal (Wordle-standard): played, win %, streak, best, guess distribution 1–4.

```
BLACK SHEEP #71 🐑
🟥🟥🟩 3 guesses
🔥 23 day streak
```

## 8. Tuning constants

| Constant | Start |
|---|---|
| Max guesses | 4 |
| Rule acceptance floor | 40% of tile space |
| Board variety cap | attr value ≤ 60% of tiles |
| Loud-violator cutoff | ≥3 attrs different |
| Reveal sweep | 60ms/tile |

## 9. Test plan

- Registry: each rule's acceptance rate within [40%, 90%] of tile space (computed exhaustively over 256).
- Generator: the mandated 1 000-board property suite (§3) — this test IS the game's correctness.
- `guess`/hints: table tests (hint priority, once-each, fail at 4).
- Reveal: smoke only.

## 10. Milestones

- **Day 1:** tile/rule model + full registry + generator + the 1 000-board suite green. (If this takes the whole day, that's correct — everything else is commodity UI.)
- **Day 2:** SVG tiles, grid, guess flow with hints, reveal animation v1.
- **Day 3:** daily + stats modal + share + streak, high-contrast, PWA, reveal polish.

## 11. AI prompt sequence

1. *"Pure TS: Tile/Rule types + a registry of 24 rules per §2 with describe strings; exhaustive acceptance-rate test over the 256-tile space."*
2. *"Generator per §3 — rejection sampling with the brute-force ambiguity check over the whole registry (no external solver libs). Write the 1 000-board Vitest property suite verbatim from §3."*
3. *"guess() + hint priority per §4, table tests."*
4. *"React: SVG tile component (polygon + dot ring + rotation), 5×5 grid, guess interaction, hint banner. State via a single reducer."*
5. *"Reveal sweep per §5; stats modal, daily seed, @core share/streak; high-contrast pattern strokes."*
