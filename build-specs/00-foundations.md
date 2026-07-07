# 00 — Foundations (`@core`)

Shared infrastructure used by all 10 games. Build this once, as a small framework-agnostic TypeScript package; every game spec references these modules as `@core/<module>`.

## Repo layout

```
minigames/
  packages/core/          # this document
    src/rng.ts
    src/daily.ts
    src/storage.ts
    src/share.ts
    src/haptics.ts
    src/audio.ts
    src/fsm.ts
    src/shell.css
  games/
    hush/  echo/  hoard/  ...   # one Vite app each, importing @core
  workers/                # Cloudflare Workers for games that need a backend
    daily-seed/
    hoard-api/
```

- Tooling: Vite + TypeScript (strict) + Vitest everywhere. Framework per game as its spec states (vanilla TS unless noted).
- Each game is independently deployable (its own `dist/`), but shares `@core` via workspace.

## `rng.ts` — deterministic randomness

```ts
// mulberry32: tiny, seedable, good enough for game gen. Never use Math.random in game logic.
export function mulberry32(seed: number): () => number { /* standard impl */ }
export function hashString(s: string): number  // FNV-1a or cyrb53 → 32-bit int
```

Rule: every generator function takes an `rng: () => number` parameter. This makes dailies reproducible and tests deterministic.

## `daily.ts` — daily puzzle seeds

```ts
export function todayKey(): string          // "2026-07-07" in the USER'S local timezone
export function dailySeed(gameId: string, dayKey = todayKey()): number
// = hashString(`${gameId}:${dayKey}`)
```

- Local-timezone dailies (like Wordle): everyone's day rolls at their midnight; no backend needed for the seed itself.
- A backend is only needed where real cross-player data flows (HOARD) or for percentile stats (optional, all games).

## `storage.ts` — localStorage schema

One JSON blob per game under key `mg:<gameId>`, versioned:

```ts
interface SaveData {
  v: 1;
  streak: { current: number; best: number; lastDayPlayed: string };
  history: Record<string, DayResult>;   // dayKey → game-specific result, capped at 365 entries
  settings: { haptics: boolean; sound: boolean; highContrast: boolean };
  progress?: unknown;                    // game-specific (level unlocks etc.)
}
```

Streak rule (shared): `current` increments if `lastDayPlayed` was yesterday, resets to 1 if older, unchanged if today. Never punish timezone travel — compare dayKeys lexicographically, not Date math.

## `share.ts` — share cards

```ts
export function shareResult(text: string): Promise<void>
// navigator.share if available, else clipboard + "Copied!" toast
```

Share text convention (Wordle-proven): title line, day number, emoji grid, no URL shortener, plain URL last line. Each game spec defines its emoji grammar.

## `haptics.ts` / `audio.ts`

```ts
export const buzz = { tick: () => vibrate(10), thump: () => vibrate(35), fail: () => vibrate([20,40,20]) }
export function tone(freqHz: number, durMs: number, type?: OscillatorType): void  // Web Audio, zero assets
```

- All audio is oscillator-generated. One shared `AudioContext`, resumed on first user gesture (iOS requirement).
- Every haptic/audio signal must have a visual twin (ship checklist).

## `fsm.ts` — tiny state machine

```ts
export function createFSM<S extends string>(initial: S, transitions: Record<S, S[]>): {
  state: S; go(next: S): void; on(s: S, fn: () => void): void;
}
```

Illegal transitions throw in dev. Every game spec defines its FSM with this.

## `shell.css` — the portrait shell

Every game renders inside the same shell:

```
┌─────────────────┐
│ header (48px)   │  title · streak flame · settings gear
│                 │
│   PLAYFIELD     │  flex-grow; all gameplay input inside this box only
│                 │
│ thumb bar (opt) │  game-specific action buttons, bottom-anchored, ≥44px
│ ad slot (60px)  │  reserved ALWAYS (empty div pre-monetization) — playfield never overlaps it
└─────────────────┘
```

- `100dvh`, `env(safe-area-inset-*)` padding, `touch-action: none` on the playfield, `user-select: none` globally.
- Hit targets ≥ 44×44 px. Interactive cells smaller than that get padded invisible hit zones.
- Dark theme default; `highContrast` setting swaps the game palette for a WCAG-AA pair defined per game.

## PWA baseline

- `manifest.webmanifest`: standalone display, portrait orientation, theme color per game, maskable icon (generated SVG letterform — zero art).
- Service worker: cache-first for the app shell, network-first for any API. Vite PWA plugin is fine.

## Testing conventions

- Vitest, colocated `*.test.ts`.
- Every generator gets a **property test**: N seeded runs asserting the spec's invariants (solvability, uniqueness, bounds).
- Every reducer gets **table tests**: (state, action) → expected state.
- UI gets smoke tests only; don't burn AI time on DOM testing.

## AI prompting conventions (used by every spec's prompt sequence)

1. One module per prompt. Paste the spec section verbatim; ask for the module + its tests; run tests before the next prompt.
2. Logic prompts say: *"Pure TypeScript, no DOM, no framework imports. Export named functions matching these signatures."*
3. UI prompts say: *"Render from state; all mutations go through the reducer/FSM; never duplicate game rules in the UI layer."*
4. After scaffolding, hand-tune only: animation timings, easing curves, haptic choices, difficulty constants (each spec has a Tuning table — those numbers are starting points, not gospel).
