# 01 — HOARD Build Spec

Split 100 coins across five chests to beat how yesterday's real players split theirs. The only game in the set that **requires a backend** (tiny Cloudflare Worker).

## 1. MVP scope

**In:** one daily round; tap/hold/swipe allocation; chest-by-chest reveal vs one sampled real opponent; percentile vs full cohort; histogram screen; templated insight line; streak + share card; day-0 synthetic seed data.
**Out (post-MVP):** weekday variants, archive, auth (players are anonymous UUIDs), leaderboards.

## 2. Screens & flow

1. **Allocate** — five vertical bars, coin counter "37 / 100", LOCK IN button (disabled until total = 100).
2. **Reveal** — opponent bars rise one chest at a time (600ms apart), win/lose stamp per chest, running tally.
3. **Result** — W/L, percentile ("Beat 84% of yesterday's players"), insight line, histogram (5 small bar charts of the crowd's spend per chest), share button, streak.

FSM: `allocating → locked → revealing → done` (one-way; `done` persists for the rest of the day).

## 3. Data model

```ts
type Alloc = [number, number, number, number, number];  // each ≥ 0, sum === 100

interface RevealResult {
  opponent: Alloc;            // one uniformly sampled real allocation from yesterday
  perChest: ('win'|'lose'|'tie')[];
  won: boolean;               // wins > losses (ties count for neither)
  percentileBeaten: number;   // 0–100 vs ALL of yesterday's allocations
  histogram: number[][];      // [chest][bucket] counts, buckets of 5 coins (0–4, 5–9, … 95–100)
  insight: string;            // templated, see §6
}

interface DayResult { alloc: Alloc; won: boolean; percentile: number }  // → @core storage.history
```

## 4. Core logic (pure, `src/logic.ts`)

```ts
export function compare(mine: Alloc, theirs: Alloc): { perChest: ('win'|'lose'|'tie')[]; won: boolean }
export function beats(mine: Alloc, theirs: Alloc): boolean          // strict: wins > losses
export function percentile(mine: Alloc, cohort: Alloc[]): number     // % of cohort `mine` beats
export function validate(a: number[]): a is Alloc                    // 5 ints ≥0 summing to 100
export function syntheticCohort(rng: () => number, n = 500): Alloc[] // day-0 seed, see below
```

`syntheticCohort` mix (models real naive play): 30% uniform-ish (20±5 each), 25% "big three" (33/33/34 pattern on random chests), 20% single-stack (60–80 on one chest), 25% Dirichlet-random. Property test: every generated alloc validates.

## 5. Backend (Cloudflare Worker + KV, `workers/hoard-api/`)

```
POST /v1/alloc      body { day, playerId, alloc }        → 204   (idempotent per playerId+day)
GET  /v1/reveal?day=YYYY-MM-DD&alloc=20,20,20,20,20      → RevealResult
```

- KV: `allocs:<day>` → append-only JSON array (cap 10 000; beyond that, reservoir-sample).
- `/reveal` for day D reads `allocs:<D-1>`; if missing/empty, generates `syntheticCohort(dailySeed('hoard', D-1))` — deterministic, so all clients see the same synthetic crowd.
- Opponent sampling is seeded by `hash(playerId + day)` → same opponent on refresh (no reroll-scumming).
- `playerId`: client-generated UUID in localStorage. No auth, no PII.
- Rate limit by IP (1 alloc write per day per player; Cloudflare WAF default is fine for MVP).
- CORS locked to the game's origin.

## 6. Insight line (templated, server-side)

Pick the highest-salience true statement, in priority order:

1. Lost overall by one chest → `"Chest ${i} decided it — you lost it by ${diff} coins."`
2. Any chest lost by ≤3 → `"You lost chest ${i} by just ${diff} coins."`
3. Crowd over-concentration → `"${pct}% of players put 30+ on chest ${i}. You ${beat ? 'dodged' : 'walked into'} it."`
4. Fallback → `"The crowd's biggest pile was chest ${i} (avg ${avg} coins)."`

## 7. Input spec (allocate screen)

- **Tap a bar:** +1 coin (from the unallocated pool; if pool empty, steal 1 from the largest other bar? No — buzz + shake the counter instead. Never move coins the player didn't ask to move).
- **Hold a bar:** after 350ms, +1 every 90ms, accelerating to every 40ms after 10 coins. Same in reverse for the −zone (bottom 25% of each bar is a "−" region, visually marked).
- **Swipe from bar A to bar B:** transfers 5 coins (or remainder). Show a floating "+5" chip following the finger.
- All five bars are full-height touch columns ≥ 56px wide → fat-finger safe.

## 8. Rendering & animation

- DOM + CSS only. Bars are divs with `height: calc(coins * 1%)` inside fixed-height wells; `transition: height 120ms ease-out`.
- Reveal: opponent bar animates up from 0 over 500ms per chest; the winning bar gets a glow pulse; chest icon tips toward winner (CSS rotate). 600ms stagger; skippable by tap.
- Near-tie (diff ≤ 2): pause an extra 400ms at equal heights before resolving. This is the slot-machine beat — do not cut it.

## 9. Share card

```
HOARD #142 🪙
⬛🟥⬛🟩🟩  3–2
Beat 84% of yesterday
```
(🟩 win, 🟥 loss, ⬛ tie per chest.)

## 10. Tuning constants

| Constant | Start value |
|---|---|
| Hold repeat initial / floor | 90ms / 40ms |
| Swipe transfer size | 5 coins |
| Reveal stagger | 600ms |
| Near-tie pause | +400ms |
| Histogram bucket size | 5 coins |
| Synthetic cohort size | 500 |

## 11. Test plan

- `compare`/`beats`: table tests incl. all-tie, 2-2-1, sweep.
- `percentile`: known small cohorts.
- `syntheticCohort`: property — 1 000 allocs all valid, distribution sanity (no chest averages <10 or >40).
- Worker: integration test with miniflare — write day D, reveal day D+1, idempotency, missing-day synthetic fallback determinism.

## 12. Milestones

- **Day 1 AM:** `logic.ts` + tests green. Worker endpoints + miniflare tests.
- **Day 1 PM:** Allocate screen with full input spec. LOCK IN wired to POST.
- **Day 2 AM:** Reveal + result screens, histogram, insight, streak/share via `@core`.
- **Day 2 PM:** PWA wrap, shell/ad slot, settings, polish pass on reveal timing.

## 13. AI prompt sequence

1. *"Pure TypeScript, no DOM: implement compare/beats/percentile/validate/syntheticCohort per §4, plus the Vitest suite in §11."*
2. *"Cloudflare Worker with two endpoints per §5, KV-backed, with miniflare tests. Deterministic synthetic fallback using this mulberry32 impl: …"*
3. *"Vanilla TS + CSS allocate screen per §7–8: five touch columns, tap/hold/swipe handlers, pool counter. All state changes through a single `setAlloc(next: Alloc)`."*
4. *"Reveal sequence as a small async runner over the FSM in §2, honoring the stagger/near-tie timings in §10; tap to skip."*
5. *"Wire @core storage/share/streak; result screen per §2.3."*
