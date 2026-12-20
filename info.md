# PROJECT: TRAIN SURF RUSH — a 3D Sri Lankan train-roof runner (browser game)

Build a complete, polished, production-ready, mobile-first 3D browser game called **Train Surf Rush**. The player runs along the roof of a moving train through Sri Lankan hill-country scenery (tea estates, tunnels, bridges, stations, jungle, coast). It must run at a smooth 60 FPS on low-end phones, look sharp and beautiful, load fast, be easy to share, and feel addictive. Work phase by phase; after each phase make sure `npm run build` passes and the game runs before continuing.

## 0. LEGAL / ORIGINALITY RULES
- Original game, original art, original names. Do NOT copy any existing game's characters, assets, UI, or branding (e.g., Subway Surfers). Do NOT use Sri Lanka Railways logos or official branding.
- Fictional train line name: **"Island Line"**. Fictional stations and characters only.
- All art is procedural/low-poly code-generated or CC0. All audio is synthesized. List any third-party assets and licenses in `CREDITS.md`.

## 1. TECH STACK (use exactly this)
- **Build:** Vite + TypeScript (strict), vanilla (NO React, NO game engine)
- **3D:** Three.js (import only what's needed, tree-shaken)
- **Physics/collision:** custom lightweight lane-based collision (no physics engine)
- **Audio:** Web Audio API (synthesized music + SFX, no audio files)
- **Backend:** Supabase (Postgres + RLS) for leaderboards, profiles, and daily runs
- **Server logic:** Vercel Serverless Functions (`/api/*.ts`) for validation; service key never exposed to the browser
- **Hosting:** Vercel
- **Local persistence:** IndexedDB wrapper (or localStorage) for progress, coins, unlocks, settings
- **PWA:** manifest + versioned service worker (installable, offline-capable after first load)
- **Testing:** Vitest for logic; Playwright for one smoke test (loads, starts a run, crashes, shows score card)
- **Lint/format:** ESLint + Prettier
- **Runtime deps only:** `three`; server-side only: `@supabase/supabase-js`
- Env vars: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (server only), `VITE_SITE_URL`, optional `VITE_ANALYTICS_ID`. Provide `.env.example`.

## 2. GAME CONCEPT
The player is a young runner on top of a speeding train. The train has 3 parallel "lanes" across the roof width. Carriages are in sequence; gaps between carriages, low bridges, tunnel mouths, signal gantries, tree branches, and moving hazards force the player to jump, slide, and switch lanes. Collect coins, power-ups, and letters; survive as the train accelerates through changing Sri Lankan regions.

### Controls (mobile-first)
- Swipe left/right: switch lane
- Swipe up (or tap): jump
- Swipe down: slide/duck
- Keyboard: A/D or ←/→ lanes, W/↑/Space jump, S/↓ slide, P/Esc pause
- Input buffering (~120 ms), swipe threshold tuned for thumbs, no accidental double-triggers
- Pause on tab blur or app switch

### Core loop (60–180 s per run)
Start screen → tap to run → run → crash/caught → slow-motion replay of the last ~2 s → score card with Share + Retry + "Revive" option (spend coins or watch nothing, no ads) → **one-tap instant retry**. No menus between runs unless the player wants them.

### Obstacles and mechanics
- Carriage gaps (jump), low bridges and tunnel ceilings (slide), signal gantries (slide or lane switch), tall cargo containers on carriages (lane switch), tree branches (slide), moving hazards (monkeys swinging, a flock of crows crossing, falling rocks in cuttings)
- Carriages of different heights: stepping up/down between carriages (jump to climb, drop to descend)
- **Station sections:** the train passes through a station; platform signs and people on the platform are decorative, with extra coins on the platform edge
- **Overtaking trains:** a parallel train passes on the adjacent track; no collision, a visual thrill with wind and sound effects
- **Tunnels:** darker, with lantern-like lights; fog and sound change
- **Curved track sections:** the world visually curves (shader-free "curved world" trick done on CPU or with a lightweight vertex shader) to look dynamic without heavy cost
- **The chaser:** after a stumble (first hit), a "railway inspector" chaser appears close behind; a second hit within ~10 s ends the run. This gives a recover-from-mistakes mechanic. Surviving 10 s makes the chaser fall back.
- Difficulty ramps with speed and pattern complexity; guarantee a survivable path always (validator)

### Power-ups (pickups on the roof, 8–12 s duration)
- **Magnet:** pulls coins in
- **Jet Umbrella:** brief glide over a section
- **Double Score**
- **Shield:** absorbs one hit
- **Tea Boost:** short invincible dash with a speed burst and screen-edge streak effect
- Upgradeable duration in the shop

### Scoring and economy
- Score = distance × multiplier; multiplier up to ×10 from coin streaks, near-misses, and mission completion
- Coins collected persist; spend in the shop
- **Collectible letters** spelling a word per region (e.g., "KANDY"); completing it gives a bonus and unlocks cosmetics
- **Missions:** 3 active missions at a time (e.g., "Collect 150 coins in one run", "Slide under 10 low bridges"); completing missions raises the player's level and gives rewards
- **Player levels / XP** with unlock rewards

## 3. WORLD / LEVELS (regions change with distance)
Each region changes palette, scenery, weather, hazards, and music layer. Transitions are smooth (blend palettes, fog colors, and light):
1. **Coastal line (Galle-style):** ocean on one side, palm trees, fishermen, bright sunrise colors
2. **Jungle cutting:** dense trees, vines (slide), humid mist, monkeys
3. **Hill-country tea estates (Nuwara Eliya-style):** terraced green hills, tea pluckers' silhouettes, cool fog, **a Nine-Arch-Bridge–inspired viaduct section** (original design, not a copy)
4. **Tunnel series:** darker, rhythm-based obstacle patterns
5. **Night run:** stars, lantern glow, fireflies, a thunderstorm event
6. **Festival section:** colorful lanterns/bunting, a Vesak-lantern–inspired glow, fireworks
- Day/night and weather (rain, mist) with cheap effects (particle pools, fog tweaks), no heavy post-processing
- Progression: regions loop with increasing difficulty ("lap 2, lap 3")

## 4. VISUAL STYLE
- Stylized low-poly, flat colors with vertex colors and simple gradients; **no textures, no image assets** (a tiny texture atlas is OK only if justified)
- Rich silhouettes: palm trees, tea bushes, hills, bridges, signal posts, station sheds, power lines, distant mountains, a sun disc, clouds
- Emissive accents for coins and power-ups; fake glow with additive sprites; **no real-time shadows** (use a simple blob shadow under the player and carriages), **no bloom or post-processing passes**
- Player character: simple low-poly runner with animated states (run, jump, slide, stumble, glide, celebrate) done via procedural bone-less animation (transform tweening)
- Cosmetics: outfits/hats/scarves, train skins/colors (unlockable via coins, levels, letters)
- Camera: third-person behind and above; slight lateral lag on lane switch, FOV widening with speed, subtle shake on hits, tilt on curves
- HUD in HTML/CSS (score, coins, multiplier, power-up timers, mission toast); large readable type; safe-area insets for notched phones; minimal and unobtrusive

## 5. PERFORMANCE REQUIREMENTS (critical)
- Target 60 FPS on a budget Android phone; gzipped production bundle under **3 MB** (aim under 1.5 MB); first playable in under ~3 s on mid-range 4G
- **InstancedMesh** for repeated geometry (tiles, coins, trees, poles, hill chunks); merged static geometry; 1–3 shared materials total; keep draw calls low (target under ~120)
- **Object pooling** for everything: carriages, obstacles, coins, scenery chunks, particles; **zero allocations in the render loop** (reuse Vector3/Color/Matrix4, no per-frame arrays/closures)
- **World streaming** with chunked track sections spawned ahead and recycled behind; floating-origin or recycled-position approach to avoid precision issues at high distance
- Fixed-timestep game logic (60 Hz) with interpolated rendering; clamp delta after tab switches
- `renderer.setPixelRatio(Math.min(devicePixelRatio, 2))` for sharpness
- **Adaptive quality manager:** rolling FPS average; if below ~45 FPS, step down: lower pixel ratio (toward 1) → shorter view distance and fewer scenery instances → disable weather particles/trail → simplify the sky; step back up only if FPS stays high. Settings: Auto (default) / Low / Medium / High
- Antialiasing off on low tiers; `powerPreference: 'high-performance'`
- Level-of-detail for distant scenery (simpler or culled)
- Frustum culling on, manual culling of behind-camera chunks
- Respect `prefers-reduced-motion` and provide a "Reduce effects" toggle (less shake, no streaks)
- Handle WebGL context loss and no-WebGL with a friendly fallback
- Debug overlay via `?debug=1` (FPS, draw calls, triangles, memory, quality tier)
- Memory hygiene: dispose geometries/materials properly, no leaks across restarts (test 50 consecutive runs)

## 6. GAME MODES
- **Endless:** random seed per run
- **Daily Run:** seed from the UTC date, identical track for everyone, "Daily #N" numbering, countdown to reset, separate daily leaderboard, streak counter for consecutive days played
- **Journey (stages):** 12 handcrafted stages with goals (distance, coins, mission) that unlock regions and cosmetics, giving a sense of progression
- **Ghost Race:** race against a ghost of your best run or a friend's shared run code on the Daily track (store compact input recordings: timestamps of swipe actions, replayable deterministically)
- **Friend Challenge links:** `?challenge=<code>` loads a specific seed and target score so a player can send "beat my 12,400" as a link

## 7. DAILY CHALLENGE + SHARE
- Deterministic PRNG (mulberry32 or sfc32) seeded from the date; all gameplay randomness goes through it so runs are replayable from inputs
- Score card after each run: score, distance, coins, best multiplier, region reached, mode, Daily #N, rank
- **Share button:** Web Share API with files when supported; fallback to clipboard + "Copied!" toast
- Share text: `Train Surf Rush Daily #N — 12,480 pts, reached Hill Country 🚂 Beat me: <VITE_SITE_URL>/?challenge=<code>`
- **Share image (PNG 1200×630)** drawn on an offscreen canvas with score, region, neon/tea-country branding; also a portrait 1080×1920 story-format variant
- **Auto-clip helper:** the crash slow-mo replay can be recorded with `MediaRecorder` on the canvas into a ~6–10 s WebM/MP4 (where supported), downloadable via "Save clip" (watermark: game name + URL in a corner)

## 8. LEADERBOARD + BACKEND (Supabase + Vercel)

### Schema (`supabase/schema.sql`)
```sql
create table public.players (
  id uuid primary key default gen_random_uuid(),
  nickname text not null check (char_length(nickname) between 1 and 16),
  device_token_hash text unique not null,
  created_at timestamptz not null default now()
);

create table public.scores (
  id uuid primary key default gen_random_uuid(),
  player_id uuid references public.players(id) on delete cascade,
  nickname text not null,
  score integer not null check (score >= 0),
  distance_m integer not null check (distance_m >= 0),
  survival_ms integer not null check (survival_ms > 0),
  coins integer not null default 0,
  max_multiplier integer not null default 1,
  mode text not null check (mode in ('daily','endless','journey')),
  daily_date date,
  region_reached smallint not null default 1,
  input_log jsonb,            -- compact action log for plausibility/replay checks
  created_at timestamptz not null default now()
);

create index scores_daily_idx   on public.scores (mode, daily_date, score desc);
create index scores_alltime_idx on public.scores (mode, score desc);
create index scores_weekly_idx  on public.scores (mode, created_at desc);

alter table public.players enable row level security;
alter table public.scores  enable row level security;

create policy "public read scores" on public.scores for select using (true);
-- No public insert/update/delete. Writes only via server functions using the service role key.
```

### API (Vercel functions)
- `POST /api/submit-score`: validate types/ranges, sanitize nickname, profanity filter, **plausibility checks** (score vs. distance vs. time; max possible speed curve; daily date must equal today's UTC date; optional deterministic re-simulation of `input_log` for top scores), IP + device-token rate limiting, insert via service role, return rank
- `GET /api/leaderboard?mode=&scope=today|week|alltime`: top 50 plus the caller's rank (`?score=` or `?player=`)
- `POST /api/player` to register/update a nickname with a random device token (no login or signup)
- Cache responses (`s-maxage=15, stale-while-revalidate=60`)
- **The game never blocks on the network.** Leaderboards load only on demand or after a run; offline mode works fully, and queued scores sync later

## 9. UI / UX SCREENS
- **Loading:** lightweight CSS loader, instant paint
- **Home:** attract mode (a bot runs the track behind the menu), Play, Daily, Journey, Shop, Missions, Leaderboard, Settings; mute button always visible
- **Pre-run:** choose character, train skin, and one equipped power-up boost
- **In-run HUD:** score, coins, multiplier, power-up timers, pause button
- **Game-over:** replay slow-mo → score card → Share / Retry / Revive / Home
- **Shop:** cosmetics and permanent upgrades (power-up duration, coin magnet radius, starting boost)
- **Missions / Achievements:** 30+ achievements (Slide under 100 bridges, Reach the tea estates, 7-day Daily streak, etc.)
- **Settings:** quality (Auto/Low/Med/High), reduce effects, music/SFX volume, swipe sensitivity, left-handed layout, language
- **Localization:** English, Sinhala, Tamil (i18n JSON files with a simple lookup; ensure font fallback stacks for Sinhala/Tamil scripts)
- **Tutorial:** a 20-second interactive first-run tutorial with gesture hints, skippable
- **Accessibility:** colorblind-friendly palette option, high-contrast HUD, large touch targets, haptics via `navigator.vibrate` where available (toggleable)

## 10. AUDIO
- Web Audio synthesis only: layered procedural music (rhythmic percussion + a pentatonic melody inspired by regional scales, adding layers with speed and region), train ambience (rhythmic clickety-clack tied to speed), wind, tunnel reverb (cheap convolution or delay), coin pickups with rising pitch on streaks, jump/slide/hit/stumble/power-up sounds, station announcement chime (synthesized, no speech)
- Audio starts only after the first user gesture; remember mute and volume; keep CPU usage low

## 11. CLIP-FRIENDLY / VIRAL FEATURES
- Crash slow-motion replay (ring buffer of recent state, deterministic) with impact effect
- **Clip mode** (`?clip=1`): hides HUD clutter, steadier camera, cinematic FOV, optional auto-bot to produce a good-looking demo footage for social media
- **Photo mode** at game over: freeze frame with a nice camera angle and a "Save image" button
- Hype moments: near-miss slow-mo flashes, overtaking-train thrill sequence, tunnel exit light burst, fireworks in the festival section
- Dynamic "highlight reel" of the best moments of the run (peak multiplier, closest near-miss) shown on the score card as a short replay

## 12. SEO / SOCIAL / PWA
- Full `index.html` meta: title, description, theme-color, viewport (`viewport-fit=cover`), favicon set, **Open Graph + Twitter Card** with a 1200×630 `og-image.png`
- JSON-LD `VideoGame` schema
- `manifest.webmanifest`, icons (192/512, maskable), service worker with versioned cache and safe update flow ("New version available" toast)
- Optional privacy-friendly analytics (e.g., Plausible via env var, off by default); cookie-free; a short privacy note in Settings

## 13. SECURITY / ABUSE
- RLS as above; service key only on the server; strict input validation (zod or hand-rolled); CORS limited to the site origin; basic rate limiting; nickname profanity filter (EN + simple Sinhala/Tamil transliterations blocklist); never trust client scores; log suspicious submissions to a `flagged_scores` table; add `/api/report-score` for manual moderation

## 14. PROJECT STRUCTURE
```
/src
  main.ts                // bootstrap + state machine
  core/                  // loop, input, time, rng, events, storage
  game/                  // player, track generator, chunks, obstacles, powerups, scoring, missions, difficulty, chaser
  world/                 // regions, scenery builders, weather, sky, curved-world, streaming
  render/                // scene, camera, materials, instancing, quality manager, effects
  ui/                    // hud, screens, shop, missions, leaderboard, settings, share, i18n
  audio/                 // synth engine, music layers, sfx
  net/                   // api client, offline queue
  replay/                // recorder, ghost, deterministic playback
  utils/                 // pools, math, device detection
/api                     // Vercel functions
/supabase/schema.sql
/public                  // icons, og-image, manifest, locales
/tests                   // vitest + playwright
CREDITS.md  README.md  .env.example  vercel.json
```

## 15. QUALITY BAR
- TypeScript strict, no `any` in game code, modular and readable, comments only where non-obvious
- Responsive 320px phones → desktop; portrait primary, landscape supported; touch + keyboard + gamepad (basic)
- No console errors; correct handling of resize, orientation change, visibility change
- Vitest unit tests: seeded RNG determinism, track-generator safe-path validator, score plausibility, replay determinism (same inputs → same result), mission logic
- Playwright smoke test as above
- Lighthouse targets on the landing page: Performance 90+, Accessibility 90+, PWA installable
- Soak test: 50 consecutive runs with stable memory

## 16. DELIVERABLES
1. Complete source per the structure above
2. `README.md`: setup, Supabase project creation + running `schema.sql`, env vars, dev/build commands, Vercel deployment, architecture overview, performance tuning guide
3. **Launch checklist** in the README: test on a low-end Android phone and an older iPhone; verify identical Daily tracks across two devices; test share on Android/iOS; verify OG preview with link debuggers; verify offline mode and PWA install; record clips (landscape + portrait) using clip mode
4. `CREDITS.md`

## BUILD ORDER (follow strictly; stop after each phase and show it running)
1. Scaffold (Vite+TS+Three), render loop, fixed timestep, curved track + train roof with instancing, camera, 60 FPS baseline, debug overlay
2. Player controller (lanes, jump, slide), swipe/keyboard input with buffering, collision, instant retry
3. Track generator: chunks, obstacles, carriage heights/gaps, validator for safe paths, seeded RNG, difficulty ramp
4. Coins, power-ups, multiplier, scoring, chaser mechanic, near-miss detection
5. World regions, scenery (instanced), sky/weather, tunnels, stations, overtaking trains, region transitions
6. Adaptive quality manager, pooling audit, memory leak test
7. Audio engine (music layers, train ambience, SFX)
8. UI: HUD, menus, settings, tutorial, i18n (EN/SI/TA), accessibility options
9. Economy: shop, cosmetics, missions, achievements, XP/levels, persistence (IndexedDB)
10. Modes: Daily, Journey, Ghost Race, Friend Challenge links; deterministic replay system
11. Crash replay, photo mode, clip mode, share text + share image + clip recorder
12. Supabase schema, Vercel API, anti-cheat validation, leaderboard UI, offline score queue
13. PWA, SEO/OG, analytics toggle, security review, tests, README, deploy config, final performance pass on a low-end device

