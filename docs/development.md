# Development and deployment

[Back to Train Surf Rush](../README.md)

## Checks

```sh
npm run build
npm run lint
npm test
npx playwright install chromium
npm run e2e
npx vite preview
```

The build type-checks the client and API, creates the static site in dist and fingerprints the offline cache. Playwright starts its own preview on port 4180. For manual checks, run the dev server on localhost port 5173 in another terminal and use these commands.

```sh
node tests/layout.mjs
node tests/missions.mjs
node tests/passport.mjs
node tests/preferences.mjs
node tests/mobile-tilt.mjs
node tests/finish.mjs
node tests/recovery.mjs
node tests/memory.mjs
node tests/render-budget.mjs
node tests/regions.mjs
node tests/island.mjs
node tests/railway.mjs
node tests/street.mjs
node scripts/postcards.mjs
node scripts/branding.mjs
```

The render check compares fixed route samples at the highest and lowest Auto tiers and verifies that the paused screen stops drawing. Its timings include synchronous GPU readback and are useful for comparisons on the same machine. Measure actual FPS separately on target devices.

The finish check simulates a short One Life crash followed by Coin Rush and checks that clips and revives stay with the correct run. The recovery check starts with malformed settings and then with both local storage and IndexedDB blocked. In that case, progress lasts for the current tab session only.

The postcard script captures six regional WebP images from the game for the loader and passport. Rebuild after regenerating them to refresh the offline cache. The last command regenerates the icons and Open Graph screenshot. The memory check measures post-GC JavaScript heap across 50 pause/retry cycles. Vitest separately simulates 50 extended runs, checks seeded routes across laps, verifies recorded actions, tests missions and rejects altered leaderboard submissions. Run npm run format before committing.

## Supabase and Vercel

1. Create a Supabase project in your preferred region. In its SQL Editor, run [schema.sql](../supabase/schema.sql) once in an empty project. It defines players, scores, moderation flags, per-minute rate limits, indexes, grants and RLS. Restrict access to the SQL Editor to trusted maintainers.
2. Copy .env.example to .env.local. Set SUPABASE_URL to the project URL and SUPABASE_SERVICE_ROLE_KEY to its private service role key. Keep both on the server. Never give the service key a VITE_ prefix.
3. Set VITE_SITE_URL to the exact HTTPS origin of the deployed game, without a path. It controls CORS, absolute social images, share links and score syncing. Leave it blank for static local play. For API development, use the Vercel CLI with npx vercel dev and set the origin to the URL it serves. Plain Vite only serves the game.
4. Optionally set VITE_ANALYTICS_ID to the Plausible domain. The cookie-free script is off by default and respects Do Not Track. Review data collection and update the privacy notice for your deployment.
5. Import the GitHub repository into Vercel with the root directory as the project root. Configure the variables in the appropriate environment, select the Vite preset and deploy. vercel.json sets the build command and output. Use a matching origin for each preview. Rebuild whenever public environment variables change.
6. Test nickname registration, a completed run, the three leaderboard windows, player rank, offline reconnect and manual reporting. Inspect flagged_scores for reports or rejected replays. Schedule cleanup of expired request_limits records and old moderation data according to your retention policy.

POST /api/player registers or renames the browser's random device ID. POST /api/submit-score checks origin, request limits, dates, numeric bounds and inputs, replays the run, then upserts by run ID. Ranked attempts end at the first game over. Free revives continue locally. Ghost, challenge and clip sessions are unranked. Daily runs expire at UTC midnight even when queued. GET /api/leaderboard accepts mode (daily, endless or journey), scope (today, week or alltime) and optional player UUID or score. POST /api/report-score flags a score ID. Server validation checks gameplay consistency. Local inventory ownership, genuine human input and the device clock cannot be established from a client recording alone.

## Architecture and performance

* src/main.ts owns the state machine and fixed 60 Hz simulation. src/core handles input and storage. src/game defines seeded chunks, collision, progression and power-ups. src/replay records input ticks and a reusable two-second frame history.
* src/render and src/world draw camera-relative chunks through shared instanced geometry. A simple gradient sky and additive light planes complement the low-poly meshes. src/audio synthesizes notes, train beats and effects with Web Audio.
* src/ui provides controls, localized strings and canvas exports. src/net queues submissions. The server directory shares replay validation with the Vercel handlers in api.
* Open /?debug=1 to see FPS, draw calls, triangles, geometry count and quality tier. Auto progressively reduces pixel ratio, distance, weather and sky complexity. Compare Low and High on the same Daily track. Inspect GPU time and heap on real hardware before raising scenery density. The main JavaScript chunk includes Three.js and may trigger Vite's 500 KB uncompressed warning.
* Use /?clip=1 for a steady, uncluttered camera or /?clip=1&bot=1 for autonomous play. Save clip records the slow-motion crash via MediaRecorder where available. Share exports 1200 × 630 PNGs on file-share capable devices. Story saves 1080 × 1920. Photo saves a camera view at the current canvas resolution.
* The production worker precaches the shell and hashed files, skips API traffic and offers an update button. Verify offline play from a production preview over localhost or HTTPS.

## Launch checklist

- [ ] Measure sustained FPS, battery use and first playable time on a budget Android phone and older iPhone, including portrait and landscape.
- [ ] Confirm identical Daily placement on two devices and verify UTC rollover and streaks.
- [ ] Validate Supabase writes, RLS, throttling, rank, reporting and queue recovery in staging.
- [ ] Test file sharing and clipboard fallback on Android and iOS. Review Sinhala and Tamil with native readers.
- [ ] Verify the absolute social image URL in link debuggers after deployment.
- [ ] Install the PWA, reload offline and test an update during a run.
- [ ] Record landscape and portrait clips, verify the watermark and inspect downloaded PNGs.
- [ ] Run Lighthouse on the deployed origin and check accessibility with keyboard and screen readers.

### Trips and save transfer

With the dev server running, use `node tests/journey.mjs` to check the station map, trip setup, profile export and import, and controls across three viewport sizes and languages.

For an existing Supabase installation, apply `supabase/expansion.sql` before deploying the new endpoints. Fresh installs use the complete schema. The Sri Lanka board uses voluntary profile selection. Cloud uploads create separate snapshots. Keep the recovery code private because anyone with it can retrieve that snapshot. The server stores a hash of the code. File transfers work offline without an account.

### Weekly Cup

Existing databases also need `supabase/cup.sql` to allow Cup scores. New installations can use `supabase/schema.sql` directly. Cup courses use the UTC Monday week. The server replays the same fixed runner, loadout and activation tick and rejects older courses. Test the wheel and Cup controls with `node tests/cup.mjs` while the development server is running.
