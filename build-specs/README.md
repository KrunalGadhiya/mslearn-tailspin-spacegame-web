# Build Specs

Implementation-ready specifications for the 10 games in [`GAME_CONCEPTS.md`](../GAME_CONCEPTS.md). Each spec is written to be handed to an AI coding assistant (Cursor / Copilot / Claude Code) module-by-module: pure logic first, UI second, juice last.

**Read [`00-foundations.md`](00-foundations.md) first** — it defines the shared core (daily seeds, storage, share cards, PWA shell, layout rules) that every game spec references as `@core`.

## Build order (easiest → hardest)

| # | Spec | Game | MVP est. |
|---|------|------|---------|
| 1 | [04-hush.md](04-hush.md) | HUSH | 1 day |
| 2 | [10-echo.md](10-echo.md) | ECHO | 1–2 days |
| 3 | [01-hoard.md](01-hoard.md) | HOARD | 2 days |
| 4 | [07-ember.md](07-ember.md) | EMBER | 2 days |
| 5 | [08-black-sheep.md](08-black-sheep.md) | BLACK SHEEP | 2–3 days |
| 6 | [05-landslide.md](05-landslide.md) | LANDSLIDE | 3 days |
| 7 | [09-spill.md](09-spill.md) | SPILL | 3 days |
| 8 | [02-fold.md](02-fold.md) | FOLD | 3–4 days |
| 9 | [03-low-tide.md](03-low-tide.md) | LOW TIDE | 3–4 days |
| 10 | [06-the-well.md](06-the-well.md) | THE WELL | 4–5 days |

**First three to actually build:** BLACK SHEEP, HOARD, EMBER (rationale in GAME_CONCEPTS.md).

## Universal rules (apply to every spec)

1. **Logic is pure, UI is thin.** Every game's rules live in dependency-free TypeScript functions that never touch the DOM. The UI renders state and forwards input. This is what makes AI-assisted building reliable: pure functions are testable, and tests catch hallucinations.
2. **Test before UI.** Each spec's "Core logic" section ships with its test plan. Do not start the UI until the logic suite is green.
3. **Ship checklist applies** (see GAME_CONCEPTS.md → Mobile Ship Checklist): discrete ≥44px inputs, reserved banner space, input locks during breathers, visuals as the primary information channel.
4. **Deferred backlog is deferred.** Nothing from GAME_CONCEPTS.md → Deferred Ideas Backlog goes into an MVP.
