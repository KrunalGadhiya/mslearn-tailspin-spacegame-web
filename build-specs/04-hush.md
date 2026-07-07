# 04 — HUSH Build Spec

Tap the silences: a pulse pattern plays, then replays, and you fill the missing beats. Vanilla TS, CSS-only rendering, Web Audio. **Easiest build — do this one first to prove the toolchain.**

## 1. MVP scope

**In:** endless run mode (pattern length/tempo ramp), one-mistake death, best-round tracking, daily pattern with global percentile *stubbed locally* (real percentile needs the shared stats Worker — optional), streak + share.
**Out:** two voices, syncopation, drift mode, holds/long rests (deferred).

## 2. Data model

```ts
interface Pattern { bpm: number; slots: boolean[] }   // true = audible beat, false = silence (player must tap)
interface Round { level: number; pattern: Pattern }
interface Judgment { slot: number; deltaMs: number; verdict: 'hit' | 'miss' | 'falseTap' }
```

Level table (generated, not stored):

| Level | Slots | BPM | Silences |
|---|---|---|---|
| 1 | 4 | 80 | 1 |
| 2 | 6 | 80 | 2 |
| 3 | 8 | 90 | 2 |
| n | min(4+⌈n/2⌉·2, 16) | min(80+ n·4, 160) | ⌈slots/4⌉…⌈slots/3⌉ |

Generator constraints: first slot is always a beat; no 3+ consecutive silences (MVP keeps the musicality rule strict); at least one beat between the last silence and the pattern end. Seeded rng.

## 3. Timing core (the only hard part — get this right first)

**Never use `setTimeout` for musical time.** Use the standard Web Audio lookahead scheduler:

```ts
// clock.ts
export function createClock(ctx: AudioContext) {
  // setInterval every 25ms; schedule all events with ctx time < now + 0.1s ahead
  // schedule(cb: (audioTime: number) => void, atBeat: number)
}
```

- Beat n of a round happens at `roundStart + n * 60/bpm` in **AudioContext time**.
- Beats: `tone(660, 60ms)` scheduled sample-accurately + a visual pulse dispatched via `requestAnimationFrame` matched to `ctx.currentTime` (compute lead: fire visual when `ctx.currentTime >= eventTime - frameBudget`).
- Player taps: judged against slot centers using `ctx.currentTime` captured in the pointer handler. `deltaMs = (tapTime - slotTime) * 1000`.

**Judgment windows:** hit if `|delta| ≤ window`; window starts at 140ms, shrinks 4ms/level, floor 90ms. A tap on an audible-beat slot = `falseTap` (death). A silence slot with no tap inside its window = `miss` (death).

## 4. FSM

`attract → listen(pattern plays, input ignored but NOT locked visually — show "listen…") → respond(same clock restarts; beats auto-play; player fills silences) → resolve(win: next level | die: score screen) → attract`

On a hit, the missing beat's tone **plays at the tap moment** (not quantized) at a lower pitch (520Hz) — the player completes the melody.

## 5. Input spec

- The entire playfield is one giant button. No aiming, ever.
- Pointerdown (not click — saves ~100ms latency) is the tap moment.
- Round-end screens require a 400ms input cooldown so a rhythm tap can't accidentally hit "retry".

## 6. Rendering & animation

- A horizontal row of dots (wrap to two rows ≥ 10 slots), current-slot cursor sweeping beneath.
- Listen phase: beat slots bloom amber (scale 1→1.35→1, 120ms) as they sound; silence slots stay hollow.
- Respond phase: beats bloom amber automatically; a correct player tap blooms the hollow slot cyan + `buzz.tick()`; death = the offending slot flashes red, all dots desaturate, screen does a 6px shake.
- High-contrast mode (`@core` setting): amber→white filled circles, cyan→white rings; shapes differ, not just colors.
- Score screen: level reached, best, daily percentile (if Worker present), share.

## 7. Daily & share

Daily = fixed seed `dailySeed('hush')`, one attempt, ramps from level 3.

```
HUSH #204 🤫
Reached level 11
🔥 6 day streak
```

## 8. Tuning constants

| Constant | Start |
|---|---|
| Judgment window | 140ms → 90ms floor, −4ms/level |
| Beat tone / player tone | 660Hz / 520Hz, 60ms sine |
| Bloom animation | 120ms |
| Input cooldown after death | 400ms |

## 9. Test plan

- Pattern generator: property — constraints of §2 hold for 1 000 seeds; level table math.
- Judgment: pure function `judge(tapTime, pattern, bpm, window)` table tests (early edge, late edge, false tap, double tap).
- Clock: manual test checklist (no automated audio timing tests — not worth it): beats land with metronome app side-by-side; background/foreground tab resume doesn't drift (recreate round on visibilitychange).

## 10. Milestones

- **Day 1 AM:** clock + generator + judge, tests green; ugly but playable loop.
- **Day 1 PM:** visuals per §6, death/score flow, daily + share + streak, PWA. Ship.

## 11. AI prompt sequence

1. *"Pure TS: pattern generator per §2 constraints + judge() per §3, with property/table tests. No DOM, no audio."*
2. *"Web Audio lookahead scheduler per §3 (25ms interval, 0.1s lookahead), exposing schedule(cb, atBeat); beats as 60ms sine tones."*
3. *"One-file game loop: FSM per §4 wiring generator+clock+judge; whole-screen pointerdown input per §5."*
4. *"CSS dot-row renderer per §6 incl. high-contrast variant; death shake; score screen."*
5. *"Daily seed mode + @core share/streak/PWA."*
