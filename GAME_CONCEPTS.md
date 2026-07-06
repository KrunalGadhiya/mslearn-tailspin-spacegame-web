# 10 Minimalist Game Concepts (v2)

Ten original, ultra-minimal, deeply addictive game concepts in the spirit of Flow Free, 2048, Threes!, Mini Metro, and Wordle. Zero art assets — only shapes, colors, numbers, and geometry. Each is buildable by one person + AI in under a week.

> **v2 revision notes.** After external review, three v1 concepts were cut and replaced:
> - **ZERO SUM** (cut): a 2048 fork at heart, and subtractive merging converges to small numbers fast — flat difficulty curve, no visible growth.
> - **TINT** (cut): repeated color-averaging is convergent (boards drift to indistinguishable mud), near-matches are perceptually unjudgeable, and the core verb excludes colorblind players.
> - **SYZYGY** (cut): alignments are pure clock math — once the period is internalized there's no new information per run; a one-note timing test.
>
> Replaced by **HOARD**, **LANDSLIDE**, and **ECHO** — chosen to add daily/social hooks, accessibility-safe core verbs, and per-run information depth. Keepers were tuned: **THE WELL** gains floor-based round breaks; **FOLD** gains explicit streaks.

---

### Game #1: HOARD

**🎯 Elevator Pitch:**
Split 100 coins across five chests to beat how yesterday's real players split theirs.

**🧠 Core Mechanic:**
Once a day, allocate exactly 100 coins across 5 chests — tap a chest for +1, hold to pour, swipe between chests to transfer — then lock in. Your split is matched against allocations actually submitted by yesterday's cohort — you win each chest where you bid more, and you need 3 of 5. Afterward you see the full crowd histogram, which is exactly the intel you'll scheme over for tomorrow.

**🔄 Addiction Loop:**
This is Colonel Blotto — a game-theory classic — casualized. There is no stable winning strategy, only outguessing the crowd, and the crowd *adapts daily* because everyone sees the same histogram you do. The meta breathes on its own with zero content authoring. Streaks, percentile scores ("your split beat 84% of yesterday's players"), and a share card do the Wordle work.

**😌 Satisfaction Triggers:**
The reveal is paced chest-by-chest like a slot machine — bid bars unmask one at a time, with near-ties (51 vs 50) landing as gasps. Beating the crowd with a weird asymmetric split (0/0/34/33/33) feels like a heist. Post-game, seeing your exact split sitting in a sparse region of the histogram = "I read them perfectly." A templated insight line computed from the histogram ("you lost chest 3 by two coins; 61% of players over-bid chest 1") turns every loss into tomorrow's plan.

**🎨 Visual Language:**
Five vertical bars on a dark field, one gold coin counter, a single drag gesture to pour coins between bars. Reveal: opponent bars rise from below each of yours, the higher bar glows, the chest tips toward the winner. All CSS transitions.

**📈 Progression System:**
Weekday variants keep the single mechanic fresh: weighted chests (win the 5-pointer, lose the 1-pointers), a 4-chest sudden-death Friday, "lowest unique bid wins" Sundays. Difficulty is emergent — the crowd itself gets sharper over time.

**🏆 Monetization-Ready Hook:**
The strongest possible fit for ads and light IAP: exactly one round per day (guaranteed daily impression), archive access to past days, streak insurance, and a percentile-history stats page behind a one-time unlock.

**🛠️ Recommended Tech Stack (AI-Buildable):**
- Frontend Framework: Svelte or React — one screen, five bars
- Rendering: DOM + CSS transitions (nothing else needed)
- Game Logic / State: Trivial — an array of 5 integers summing to 100; comparison is 5 comparisons
- Procedural Generation: None — yesterday's players *are* the content
- Backend (if needed): **Required but tiny** — store each day's allocations, serve (a) one sampled opponent or the aggregate, (b) the histogram. Supabase or a single Cloudflare Worker + KV
- AI-Assisted Build Path: The entire client is a v0/Bolt one-shot; have the AI write the Worker with a daily-bucket KV schema and a percentile function; seed day one with a synthetic distribution so the first players have opponents
- Deployment: Cloudflare Pages + Workers
- Mobile Wrapping: PWA (the share card is the growth engine — stay in the browser)
- Estimated Build Time with AI: MVP in 2 days

**⚡ Why It's Unique:**
Blotto has never been casualized, and "versus yesterday's humanity" delivers real multiplayer stakes with no live infrastructure, no matchmaking, and no bots. It is also the rare daily game whose difficulty is set by the players themselves — a self-balancing metagame.

---

### Game #2: FOLD

**🎯 Elevator Pitch:**
Fold a numbered grid like a piece of paper so the overlapping cells sum to the target.

**🧠 Core Mechanic:**
Swipe inward from any edge to fold the board over a row or column line — the folded half flips onto the rest, and stacked numbers add together. You get a limited number of folds (2–5) to make every remaining visible cell equal the target number.

**🔄 Addiction Loop:**
Pure puzzle escalation with a spatial "aha" — solutions are short (a 3-fold puzzle is 3 taps) so failure costs seconds, and the fix always feels *visible in hindsight*. The retention spine is a **daily fold with a streak counter and fold-count share card** (🟦🟦🟦 = solved in 3); level chains with a star for optimal fold count keep completionists grinding between dailies.

**😌 Satisfaction Triggers:**
The fold animation itself — a CSS 3D `rotateX/rotateY` flap slapping down, numbers rewriting on impact with a haptic thump. A perfect solve collapses a big messy grid into one glowing cell. Paper-crease sound, done with a single sample.

**🎨 Visual Language:**
Off-white "paper" cells with ink-blue numerals, subtle crease shadows on fold lines. Folded stacks show a slim edge highlight so you can read depth. Everything is one `transform-origin` trick — no engine.

**📈 Progression System:**
3×3 grids with 2 folds → 5×5 with 5 folds → negative numbers (subtractive cells) → multiplier cells (×2 on overlap) → "blackout" cells that must end covered.

**🏆 Monetization-Ready Hook:**
Daily fold + streaks (see loop above), hint system that shows the *first* fold only, cosmetic paper textures. Short levels (<90s) give frequent natural ad slots.

**🛠️ Recommended Tech Stack (AI-Buildable):**
- Frontend Framework: Svelte (reactive grid state is a natural fit)
- Rendering: CSS 3D transforms for the fold flap; DOM cells, no canvas
- Game Logic / State: Immutable `fold(grid, axis, index) → grid` function; a small custom FSM for animation phases
- Procedural Generation: Reverse generation — start from the solved single-target state and *unfold* N times with random splits; guarantees solvability by construction, with splits capped so no stack ever exceeds two digits (cells stay readable at thumb size)
- Backend (if needed): Supabase for daily puzzle + streaks
- AI-Assisted Build Path: Have the AI write and unit-test the fold/unfold matrix math first (pure functions, easy to verify), then generate the Svelte UI around it; v0 for the level-select chrome
- Deployment: Vercel
- Mobile Wrapping: PWA
- Estimated Build Time with AI: MVP in 3–4 days (fold math is quick; animation feel takes the time)

**⚡ Why It's Unique:**
Paper-folding puzzles exist as *shape* games (fold to match a silhouette); nobody has fused folding with *arithmetic overlap*. The mechanic is one sentence, but the combinatorics of fold order × sums go surprisingly deep.

---

### Game #3: LOW TIDE

**🎯 Elevator Pitch:**
The tide floods the board on a fixed rhythm — place stones during low tide to steer the water into the basins before your stones run out.

**🧠 Core Mechanic:**
A grid shore floods from one edge every few seconds (water spreads like liquid, filling anything not blocked). Between tides you tap cells to drop a limited supply of stones. Fill all the marked basins with water while keeping the marked huts dry.

**🔄 Addiction Loop:**
The rhythm creates urgency without twitch skill — you always *see* the wave coming and have 3–4 seconds to commit. Failures are legible ("it leaked through THAT gap"), which makes retry irresistible. Levels are 20–40 seconds long: perfect toilet-break granularity, and the between-wave lull is an explicit calm pause (also a clean ad slot).

**😌 Satisfaction Triggers:**
Watching the flood wash exactly where you channeled it — a BFS fill animated cell-by-cell in a blue wave is hypnotic. A perfect solve where the water kisses every basin and stops one cell short of a hut is a chef's-kiss moment. Wave whoosh + soft haptic on each tide.

**🎨 Visual Language:**
Sand-tan grid, deep-teal water that sweeps in with a staggered CSS transition (cells fill in BFS order with 30ms delays — reads as a wave for free), slate-gray rounded stones, tiny triangle huts. Dark mode: night beach, moonlit water.

**📈 Progression System:**
One tide → multiple tides from different edges → porous stones (block only one tide, then erode) → rising tide levels that overtop single-height stones → simultaneous fill-this / protect-that goals.

**🏆 Monetization-Ready Hook:**
Stone-skin cosmetics, a "king tide" daily challenge, undo tokens.

**🛠️ Recommended Tech Stack (AI-Buildable):**
- Frontend Framework: Vanilla TS or Preact
- Rendering: DOM grid + CSS transition-delay waves (the killer trick: no canvas needed for fluid *feel*)
- Game Logic / State: BFS flood-fill per tide tick; simple turn/timer FSM
- Procedural Generation: Constraint check via solver — generate terrain, run BFS with 0 stones (must fail) and with optimal stones (must succeed); reject unsolvable seeds
- Backend (if needed): None; Firebase later for daily levels
- AI-Assisted Build Path: BFS flood fill + solvability checker are classic algorithms AI one-shots; prompt for "grid flood fill where cells animate in BFS-distance order" to get the wave aesthetic immediately
- Deployment: Netlify
- Mobile Wrapping: PWA, Capacitor if haptics matter
- Estimated Build Time with AI: MVP in 3–4 days (level generator tuning is the long pole)

**⚡ Why It's Unique:**
Pipe/flow games are static; tower defense is frantic. LOW TIDE sits in an unoccupied middle: *turn-based pressure* — a metronomic threat you can see coming but never pause. Terraforming-against-a-rhythm doesn't exist in minimal form.

---

### Game #4: HUSH

**🎯 Elevator Pitch:**
A rhythm memory game where you tap the *silences* — the beats that were missing.

**🧠 Core Mechanic:**
A pulse pattern plays out on a steady grid of beats (circles flash/click on some slots, stay dark on others). Then the pattern replays — and you must tap exactly on the *empty* slots, filling the negative space. Get all the gaps, and a longer, faster pattern begins.

**🔄 Addiction Loop:**
Classic Simon escalation but inverted, which makes your brain itch in a new way — you're memorizing absence, not presence. Runs die in one mistake, take under a minute, and the streak counter is right there. Daily pattern with a global "how far did everyone get" percentile.

**😌 Satisfaction Triggers:**
When you nail a gap, the missing beat *plays* — so a perfect round means you and the game complete the melody together. That's an unusually musical reward for a memory game. Each correct tap: circle blooms + haptic + tone.

**🎨 Visual Language:**
A single row (later ring) of dots on black. Beats pulse warm amber; your filled silences bloom cool cyan; a completed round does a full-ring shimmer. Works fully muted — the visuals carry the rhythm — but audio (Web Audio oscillator, zero assets) doubles the pleasure. A high-contrast mode (WCAG-AA color pair plus distinct dot shapes for the two voices) ships at launch, since muted play makes the visuals the sole channel.

**📈 Progression System:**
Longer patterns → faster tempo → two interleaved voices (amber and violet, fill only one voice's gaps) → syncopation (half-beat slots) → "drift" mode where the tempo subtly accelerates mid-pattern.

**🏆 Monetization-Ready Hook:**
Daily pattern with shareable streak, sound-pack cosmetics (each is just different oscillator settings — free to make).

**🛠️ Recommended Tech Stack (AI-Buildable):**
- Frontend Framework: Vanilla TypeScript (a state array and a clock — a framework is overkill)
- Rendering: CSS only — scaled/glowing divs; optional SVG ring layout
- Game Logic / State: `AudioContext.currentTime`-driven scheduler (never `setTimeout` for rhythm); pattern is just a boolean array
- Procedural Generation: Random boolean patterns with musicality constraints (no 4+ consecutive silences, density ramps with level)
- Backend (if needed): Cloudflare Worker for daily seed + percentile
- AI-Assisted Build Path: Ask the AI for a "Web Audio lookahead scheduler" (a famously documented pattern) then layer the trivial game state on top; whole game is <300 lines
- Deployment: Cloudflare Pages
- Mobile Wrapping: PWA
- Estimated Build Time with AI: MVP in 1 day — the easiest build on this list

**⚡ Why It's Unique:**
Every rhythm and memory game rewards tapping *on* the signal. HUSH is the first to make negative space the play surface — you perform the rests. Memorizing what *didn't* happen is a genuinely different cognitive load, and completing the melody by filling its holes has no existing analog.

---

### Game #5: LANDSLIDE

**🎯 Elevator Pitch:**
Carve a two-color map into equal-sized districts so your color wins the most of them — even when it has fewer cells.

**🧠 Core Mechanic:**
A grid of amber and violet cells. Paint a contiguous district of exactly N cells by dragging through cells (the selection snaps whole-cell-by-whole-cell, Flow Free-style — never free-drawn) or tapping them one at a time; when a district reaches size N, it seals, votes for whichever color holds its majority, and locks in. Win a majority of districts. The kicker: your color is usually outnumbered overall, so you must pack the opponent's cells into a few throwaway districts and spread yours thin — gerrymandering as pure abstract puzzle.

**🔄 Addiction Loop:**
"I won 4–1 with 38% of the vote" is an inherently shareable, slightly wicked brag — the daily map's share card writes itself. Losses are legible (that one district flipped by a single cell), pars reward winning with the *smallest possible* vote share, and the forbidden-strategy theme gives it built-in talkability that no neutral puzzle gets.

**😌 Satisfaction Triggers:**
A district sealing and flash-filling with its winner's color is the core dopamine tick. The endgame reveal — a map that's mostly violet turning majority-amber district by district — lands like a magic trick. "Cracking" a big enemy cluster across three districts and watching all three flip is the expert-level thrill.

**🎨 Visual Language:**
A dot-grid map in two desaturated tones on off-white; your boundary strokes are thick ink lines that "snap" cell-by-cell as you drag. Sealed districts tint to their winner with a paper-stamp thunk. Zero chrome — the map is the whole screen.

**📈 Progression System:**
Small maps with generous margins → tighter minorities (45% → 38% → 34%, approaching the theoretical floor) → lakes and mountains (uncarvable cells that break easy shapes) → gray "abstain" cells → three-party maps where pluralities win.

**🏆 Monetization-Ready Hook:**
Daily map with vote-share leaderboard ("who won with the least support?"), archive access, hint = reveal one optimal district. The theme is press-bait — a gerrymandering puzzle gets written about.

**🛠️ Recommended Tech Stack (AI-Buildable):**
- Frontend Framework: React or Svelte
- Rendering: SVG grid (boundary strokes between cells are native line segments)
- Game Logic / State: Zustand; district = set of cell ids; contiguity + size checked with flood-fill on each drag step
- Procedural Generation: Reverse generation — construct a winning districting first (partition the grid, assign colors so your side wins each target district by exactly 1–2 cells), then erase the boundaries and present the raw map; winnable by construction with a known optimal
- Backend (if needed): Supabase for daily map + streaks + vote-share leaderboard
- AI-Assisted Build Path: Have the AI build the flood-fill contiguity validator and the reverse generator as pure tested functions first; the drag-to-partition SVG interaction is a well-trodden pattern Cursor scaffolds cleanly
- Deployment: Vercel
- Mobile Wrapping: PWA
- Estimated Build Time with AI: MVP in 3 days

**⚡ Why It's Unique:**
Grid-partition puzzles exist, but none make *minority-wins* the goal. Playing the villain's math — legally stealing an election with geometry — is a fantasy no minimal mobile game offers, it doubles as accidental civics education, and the two colors are also pattern/texture-codeable, so the core verb (drawing boundaries) is fully colorblind-safe.

---

### Game #6: THE WELL

**🎯 Elevator Pitch:**
Anti-Tetris — the pieces fall on their own, and you move the *ground*.

**🧠 Core Mechanic:**
Simple shapes drop from the top at a fixed cadence, always straight down, never rotating. You swipe left/right to spin the floor — a cylindrical stack of columns that wraps around — so each piece lands flush. Complete a full ring around the cylinder and it collapses, lowering the pile.

**🔄 Addiction Loop:**
The Tetris line-clear dopamine hit, relocated into a fresh control scheme your hands haven't automated yet. Runs are chaptered into **floors**: every 10 rings cleared, the well "descends a floor" — a 3-second breather with a score tally that gives the endless mode natural pause points (and clean ad slots) without breaking flow. Speed ramps per floor; topping out is sudden; depth reached is the brag stat.

**😌 Satisfaction Triggers:**
Ring collapses with a satisfying cinch animation; multi-ring collapses cascade; a floor descent slams the whole well downward with a heavy haptic. The flow state of continuously micro-adjusting the floor under a rain of pieces feels like juggling. Snap haptic when a piece seats perfectly into a notch.

**🎨 Visual Language:**
Flat rectangles in two alternating tones on dark; the cylinder is faked with subtle horizontal squash toward the screen edges (pure CSS transform — no 3D). Falling piece is the only saturated color on screen. Ring clear: a white flash sweeping the row.

**📈 Progression System:**
Faster drops per floor → wider cylinders (more to track off-screen) → shaped pieces (dominoes, L's) → "greedy" pieces that slide downhill after landing → daily fixed-sequence run.

**🏆 Monetization-Ready Hook:**
Depth leaderboard, daily seeded piece sequence, color-theme cosmetics; floor breaks are the interstitial slot.

**🛠️ Recommended Tech Stack (AI-Buildable):**
- Frontend Framework: Vanilla TS
- Rendering: Canvas 2D (many moving rects; DOM would jank)
- Game Logic / State: Fixed-timestep loop; board = ring buffer of column heights — the wrap-around is free with modulo
- Procedural Generation: Bag-random piece sequences (7-bag style) with daily seeds
- Backend (if needed): Cloudflare Worker leaderboard
- AI-Assisted Build Path: Prompt for "falling-block game where the board is a ring buffer and input rotates the board, not the piece" — collision on a height-map is simpler than real Tetris (no rotation system!), so AI handles it cleanly; spend saved time on game feel
- Deployment: Cloudflare Pages
- Mobile Wrapping: PWA; Capacitor for App Store arcade positioning
- Estimated Build Time with AI: MVP in 4–5 days (feel-tuning the spin inertia is the craft)

**⚡ Why It's Unique:**
Fifty years of falling-block games all move the piece. Inverting agency — you are the terrain, gravity is the opponent's hand — is an unclaimed twist, and the wrap-around cylinder adds hidden-information depth (what's behind the curve?) that flat boards can't offer.

---

### Game #7: EMBER

**🎯 Elevator Pitch:**
Walk a dot across a dark grid where every cell you touch ignites and slowly fades — light the whole board *at the same moment*.

**🧠 Core Mechanic:**
Swipe to move your dot one cell at a time. Each visited cell catches fire with a countdown (say, 9 moves of glow, ticking down each step you take). Revisiting refreshes it. You win the instant every cell is lit simultaneously — so it's route planning against your own trail's decay.

**🔄 Addiction Loop:**
The end of every attempt is a visible near-miss: "the whole board was lit except that one corner that died two moves ago." Because the failure is spatial and legible, the improved route is always *almost* in your grasp. Move-count par ratings drive optimization replays.

**😌 Satisfaction Triggers:**
The board breathing between orange and black as your trail decays behind you is inherently beautiful. The win moment — final cell ignites and the whole grid flares to full brightness at once — is a screen-wide payoff earned by pure planning. Warm haptic crescendo. On a loss, the board freezes for 1.5 seconds — dead cells dim to gray, surviving cells hold bright orange — a visual autopsy that shows exactly how close you were and loads the next attempt.

**🎨 Visual Language:**
Black grid; visited cells glow ember-orange and dim through a 9-step gradient (opacity mapping — one CSS variable per cell). Your dot is white-hot. Victory flare is a single full-screen brightness pulse.

**📈 Progression System:**
Bigger grids → shorter fade timers → walls and gaps → "cold" cells that burn twice as fast → teleport pairs → dual-dot mode (two trails, alternate control).

**🏆 Monetization-Ready Hook:**
Daily grid with shareable move count, par-based stars, hint shows the first 3 moves of a valid route.

**🛠️ Recommended Tech Stack (AI-Buildable):**
- Frontend Framework: Svelte or Vanilla TS
- Rendering: CSS Grid, brightness via custom properties — zero canvas
- Game Logic / State: Tiny reducer: move → decrement all timers → ignite current cell → check win
- Procedural Generation: DFS/backtracking solver proves a winning route exists within the move budget; tune difficulty by (grid size, fade length, par slack)
- Backend (if needed): None for MVP
- AI-Assisted Build Path: The solver is a textbook DFS with pruning — AI writes it plus property tests in one pass; UI is a 100-line grid component
- Deployment: Netlify
- Mobile Wrapping: PWA
- Estimated Build Time with AI: MVP in 2 days

**⚡ Why It's Unique:**
"Visit every cell" puzzles (Hamiltonian paths) exist, but adding *decay* transforms the question from "can you cover it" to "can you cover it in a tight enough loop that the start is still warm when you finish" — a time-overlap constraint no minimal puzzle game uses. Your enemy is your own past.

---

### Game #8: BLACK SHEEP

**🎯 Elevator Pitch:**
Twenty-five tiles obey one secret rule — except one; find the impostor tile in as few taps as possible.

**🧠 Core Mechanic:**
A 5×5 grid of abstract tiles varying in shape, color, count, and orientation. A hidden rule (e.g., "every tile's dot count matches its side count") holds for 24 of them. Tap the tile you think breaks the rule; each wrong tap costs a point but reveals a categorical hint ("the rule doesn't involve color"). Deduce, don't guess.

**🔄 Addiction Loop:**
Wordle's engine, ported from vocabulary to *pure logic*: one shared daily puzzle, a shareable score (🟥🟥🟩 = found in 3), and the social sting of a friend solving in one tap. Streaks, percentile stats, and an unlimited practice mode with rated rule difficulty.

**😌 Satisfaction Triggers:**
The click of insight when the rule crystallizes — 24 tiles suddenly reorganize from noise into pattern, which is one of the strongest known cognitive pleasures. First-tap solves feel telepathic. The reveal animates the rule across all tiles so even losers get the "ohhh."

**🎨 Visual Language:**
Crisp geometric tiles (regular polygons, dots, rotations) in a 4-color palette on white/dark. The reveal sweep highlights the rule attribute tile-by-tile. Everything is generated SVG — infinite tiles, zero assets.

**📈 Progression System:**
Rule complexity tiers: single-attribute rules → relational rules ("color matches the neighbor above") → compound rules ("odd dot counts are warm colors"). Daily difficulty ramps Mon→Sun like crosswords.

**🏆 Monetization-Ready Hook:**
The strongest on this list: daily + streaks + share-grid is a proven viral flywheel; archive access and stat history behind a one-time unlock.

**🛠️ Recommended Tech Stack (AI-Buildable):**
- Frontend Framework: React
- Rendering: Generated SVG tiles
- Game Logic / State: Rules as predicate functions `(tile) → bool` in a registry; generator picks a rule, samples 24 satisfying tiles + 1 violator, then *verifies no other tile accidentally violates a simpler rule* (the uniqueness check is the secret sauce)
- Procedural Generation: Constraint sampling + rejection; property-test that exactly one tile is a violator under the chosen rule and no rule in the registry gives an ambiguous answer
- Backend (if needed): Supabase (daily seed, streaks, share stats)
- AI-Assisted Build Path: AI excels at writing predicate libraries and property tests; prompt for 30 rule predicates + an ambiguity checker, and demand a concrete test suite: "generate 1,000 boards; assert exactly 1 tile violates the target rule and 0 tiles violate any other rule in the registry." Then v0 the Wordle-style shell (stats modal, share sheet) which is a fully commoditized UI
- Deployment: Vercel
- Mobile Wrapping: PWA (share-sheet is the growth engine — stay in the browser)
- Estimated Build Time with AI: MVP in 2–3 days

**⚡ Why It's Unique:**
Daily-puzzle games are almost all *knowledge* games (words, trivia, geography). BLACK SHEEP is a daily *induction* game — infer the rule from evidence — which is Zendo's brilliance compressed to a 60-second, single-tap, shareable format that doesn't exist on phones.

---

### Game #9: SPILL

**🎯 Elevator Pitch:**
A stain spreads across the grid every second — draw a handful of walls to trap it before it reaches the edge.

**🧠 Core Mechanic:**
An ink blot grows each tick (cellular automaton: every stained cell stains its neighbors). You have a budget of wall segments — place one by tapping or swiping *across* the boundary between two cells (every edge has a generous invisible hit zone; walls snap discretely, never traced), mid-spread, in real time. The round ends when the stain is sealed (score = cells saved) or it bleeds off the board (bust).

**🔄 Addiction Loop:**
It's the firefighter fantasy in 30-second sips. Every loss is a visible autopsy — the exact gap it slipped through stays highlighted — so retries feel like unfinished business. Endless mode keeps spawning new blots while old walls decay: a plate-spinning score chase. A short "survey phase" before each blot starts (see the terrain, plan your stand) doubles as the natural break between rounds.

**😌 Satisfaction Triggers:**
The moment of *containment* — the stain surges against your final wall, presses, and stills — reads like catching something alive. Sealed regions drain with a satisfying slurp animation. Tight seals (small enclosed area) score multipliers, rewarding daring, close-quarters walls.

**🎨 Visual Language:**
Ivory board, ink-black blot that expands with a soft blob wobble (CSS `border-radius` jitter on cluster edges), brush-red wall strokes. High-contrast, print-like, almost calligraphic. One accent color total.

**📈 Progression System:**
Faster ticks → diagonal-leaking stains → two blots that merge into a faster super-blot → porous ground cells walls can't attach to → decaying walls in endless mode.

**🏆 Monetization-Ready Hook:**
Daily blot (seeded growth pattern, compare cells-saved), ink/paper cosmetic themes, "slow-motion" consumable.

**🛠️ Recommended Tech Stack (AI-Buildable):**
- Frontend Framework: Vanilla TS or Preact
- Rendering: DOM grid for the blot (a casual-sized CA is a few hundred divs; the ink wobble is CSS `border-radius` + `scale` on active cells), SVG overlay for wall placement — no canvas, keeping the whole build in AI-strongest DOM/CSS territory
- Game Logic / State: CA step function on a 2D array; walls live on the *edge graph* (the one design subtlety); fixed-tick loop
- Procedural Generation: Seeded growth-bias noise so each blot has personality (leans left, spirals, splits)
- Backend (if needed): None; Workers KV for daily seeds later
- AI-Assisted Build Path: CA spread + flood-fill containment check are classic; prompt AI to model "walls on edges between cells, blocking CA propagation" explicitly — that phrasing avoids the common cell-based-wall bug
- Deployment: Cloudflare Pages
- Mobile Wrapping: PWA
- Estimated Build Time with AI: MVP in 3 days

**⚡ Why It's Unique:**
Tower defense is about attrition along a path; puzzle games about pre-planned containment are turn-based. SPILL is *real-time drawing against a living automaton* — the enemy is a growth process, your weapon is a pen stroke, and no minimal mobile game occupies that square.

---

### Game #10: ECHO

**🎯 Elevator Pitch:**
Guide a dot through a maze while the screen only shows where it was two moves ago.

**🧠 Core Mechanic:**
Swipe to step through a short grid maze — but your marker renders your position from two turns earlier, so present-you exists only in your head. Bumping a wall costs a move and answers with a haptic "bonk" (information arrives through touch, not sight). Reach the exit; par is the shortest blind-safe route.

**🔄 Addiction Loop:**
This is working-memory training disguised as a maze — blindfold chess in 20-second sips. The skill curve is *felt*: within days you go from flailing at delay-2 to comfortably simulating delay-4, and that visible growth of your own head is the hook. Turn-based pacing keeps it strategic rather than frustrating; daily maze with move-count share card and streaks.

**😌 Satisfaction Triggers:**
Finishing "blind" and then watching the echo marker glide the rest of your remembered route to the exit, confirming your mental model was perfect — a delayed-gratification payoff no other game has. Wall-bonks are comedy, clean runs feel telepathic. On win, the true path draws itself in light.

**🎨 Visual Language:**
A dim slate maze; the echo marker is ghost-cyan with two fading afterimages trailing it (pure CSS opacity steps). No "true" marker ever renders until the win replay. The exit pulses softly. It looks like sonar.

**📈 Progression System:**
Delay 2 → 3 → 4 moves → longer mazes → "dark" mazes where walls are revealed only as the echo passes them → keys that must be collected in order → moving gates that open on a (delayed-view) rhythm.

**🏆 Monetization-Ready Hook:**
Daily maze + streaks, a stats page charting your "memory horizon" over time (a brain-training brag that markets itself), hint = flash your true position once.

**🛠️ Recommended Tech Stack (AI-Buildable):**
- Frontend Framework: Vanilla TypeScript
- Rendering: CSS Grid maze + one absolutely-positioned marker div; afterimages are two extra divs at older buffer indices
- Game Logic / State: Comically simple — a position ring-buffer; render `buffer[now − delay]`; true position lives only in state
- Procedural Generation: Standard maze generation (recursive backtracker) + BFS for par; difficulty = maze length × delay
- Backend (if needed): None; Worker KV for daily seeds
- AI-Assisted Build Path: Maze generation and BFS are the most AI-reliable algorithms that exist; the delay buffer is five lines. Prompt precisely to avoid the one likely bug: "the true position updates instantly in state; the UI renders `buffer[now − delay]` as a pure offset — never queue inputs" — so rapid swipes can't desync logic from render. Remaining effort goes into haptic/audio feedback tuning
- Deployment: Netlify
- Mobile Wrapping: PWA; Capacitor if haptics prove core (they will)
- Estimated Build Time with AI: MVP in 1–2 days

**⚡ Why It's Unique:**
Games have hidden the *map* for decades (fog of war) but never hidden *you in time*. Latency-as-mechanic is unclaimed design space, and because the challenge is simulation in working memory, it earns the "makes you smarter" positioning that brain-training apps charge for — with one five-line trick.

---

## 📱 Mobile Ship Checklist

Cross-cutting rules that apply to every game at ship time — none of them change any design, all of them prevent uninstalls:

- **Discrete inputs only.** Every touch interaction snaps to cells, edges, or slots with hit zones of at least ~44px. No free-drawing, no precision tracing — if a gesture can be replaced by a tap or a snapped swipe, it must be.
- **Banner ads get reserved layout space.** The banner lives in its own container outside the playfield (playfield sized to the remaining viewport) — never overlaid on gameplay, never a "dead zone" that silently eats taps.
- **Input locks during breathers.** In real-time games (SPILL, THE WELL, LOW TIDE), touch input is disabled for the moment an interstitial loads or the banner refreshes during a break phase — a run must never die to an ad appearing mid-swipe.
- **Haptics and audio are enhancements, never information channels of last resort** — every signal they carry also appears visually (ECHO's wall-bonk is the deliberate exception, and it gets a visual-flash accessibility fallback in settings).

---

## 🧊 Deferred Ideas Backlog

Advanced variants vetted from external review and deliberately kept **out** of the base designs. Ship every game with its simple core first; promote an idea from this list only when player data earns it — the trigger is retention analytics showing a meaningful cohort exhausting the base progression (or churning with "too easy" feedback), never a hunch.

| Game | Deferred idea | Why deferred | Promote when |
|---|---|---|---|
| HOARD | Restricted boards — bid on only 4 of 5 chests (network-Blotto) | New rule to teach; the base meta already self-refreshes daily | The weekday-variant rotation feels stale in retention data |
| FOLD | **Order mode** — ignore sums, fold panels into a 1→8 stack (classic map-folding); later, non-repeating-digit stacks | A second win condition doubles the tutorial surface | Base players routinely earn all optimal-fold stars |
| LOW TIDE | Underground springs opening mid-level flood origins (telegraphed one tide ahead) | More generator + solver complexity in the game that already has the hardest level-gen | Level packs with existing mechanics stop challenging top players |
| HUSH | Long rests (3+ silent beats counted on internal metronome); sustained holds | Holds add a second input verb; long rests spike difficulty sharply | Streak distribution shows a big skilled cohort maxing out current tiers |
| LANDSLIDE | No-ties rule for even-sized districts (absolute majority or the district voids) | Marginal depth; odd-sized districts avoid ties for free | Hard-mode demand appears (players chasing minimum vote-share records) |

---

## 🧪 Quality Scores

| # | Game | Simplicity | Uniqueness | Addictiveness | AI-Buildability |
|---|------------|:---:|:---:|:---:|:---:|
| 1 | HOARD | 10 | 9 | 9 | 10 |
| 2 | FOLD | 9 | 9 | 8 | 8 |
| 3 | LOW TIDE | 9 | 9 | 8 | 8 |
| 4 | HUSH | 10 | 9 | 8 | 10 |
| 5 | LANDSLIDE | 9 | 9 | 9 | 9 |
| 6 | THE WELL | 9 | 9 | 9 | 8 |
| 7 | EMBER | 9 | 9 | 8 | 10 |
| 8 | BLACK SHEEP | 9 | 9 | 10 | 9 |
| 9 | SPILL | 10 | 9 | 9 | 8 |
| 10 | ECHO | 9 | 10 | 8 | 10 |

All ten clear the 8+ bar on every axis.

---

### 🗺️ Recommended Build Order

Easiest → hardest:

1. **HUSH** — a boolean array, a Web Audio clock, and CSS pulses; shippable in a day.
2. **ECHO** — maze gen + BFS + a five-line delay buffer; the mechanic IS the render trick.
3. **HOARD** — the client is one screen; the tiny Worker backend is the only real work.
4. **EMBER** — one reducer + a textbook DFS solver; the CSS-variable glow does all the art.
5. **BLACK SHEEP** — simple UI, but the rule registry + ambiguity checker needs careful property testing.
6. **LANDSLIDE** — flood-fill validation is easy; the reverse map generator needs margin tuning.
7. **SPILL** — real-time CA + edge-graph walls introduces the first genuinely fiddly data model.
8. **FOLD** — fold/unfold matrix math plus convincing 3D-flap animation is two crafts, not one.
9. **LOW TIDE** — BFS is easy but multi-goal level generation (fail-without / succeed-with) takes tuning.
10. **THE WELL** — continuous-time collision, spin inertia, and cascade clears: the most game-feel engineering.

**Prototype these 3 first:**

- **BLACK SHEEP** — highest viral ceiling (daily + share grid is a proven flywheel) and it validates the daily-seed plumbing every other game reuses.
- **HOARD** — 2-day build that tests the boldest bet on the list (crowd-vs-crowd dailies); if the meta loop works, it's a category of one.
- **EMBER** — visually self-marketing (perfect for short-form video clips), pure client, and proves the puzzle-generator workflow used by FOLD, LANDSLIDE, and LOW TIDE.

Together they cover the three core loops — daily deduction, competitive daily, and score-chase puzzle — so early player data tells you which lane to double down on.
