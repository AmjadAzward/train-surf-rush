<div align="center">

<a href="https://train-surf-rush.vercel.app/"><img src="docs/assets/banner.svg" alt="Train Surf Rush on the Island Line in Sri Lanka" width="100%" /></a>

[**Play now**](https://train-surf-rush.vercel.app/) · [How to play](#how-to-play) · [Tilt steering](#tilt-steering) · [Interface](#interface) · [Shortcuts](#shortcuts-and-gold-rush) · [Gear](#gear-and-settings) · [Passport](#passport-and-rewards) · [Modes](#modes) · [Power-ups](#power-ups) · [Local setup](#local-setup) · [Deployment](#leaderboard-and-deployment)

![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-WebGL_2-6741BD?style=for-the-badge&logo=threedotjs&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-B43A91?style=for-the-badge&logo=vite&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Leaderboards-087F66?style=for-the-badge&logo=supabase&logoColor=white)

[![Vercel](https://img.shields.io/badge/Vercel-Play_live-11122E?style=for-the-badge&logo=vercel&logoColor=white)](https://train-surf-rush.vercel.app/)

</div>

# Train Surf Rush

Run across moving train roofs on the **Island Line**, a fictional railway inspired by Sri Lanka. Follow coin trails past coastal villages and tea estates, jump between carriages, and duck under signals. A first hit puts the inspector on your heels. Stay clear for ten seconds to escape.

A full day lasts **72 seconds** of running time. Watch the coastal lighthouse sweep across the water as sailboats drift past the palms. At dusk the trackside lamps come on, then the stars fade as morning returns. Pausing the run also pauses the cycle.

![the Galle coast in daylight, at sunset and under the moon with trackside lamps](docs/assets/daylight.png)

## Interface

<p align="center">
  <a href="docs/assets/home.png"><img src="docs/assets/home.png" width="32%" alt="Home menu with Play, Daily, Journey and Ghost modes" /></a>
  <a href="docs/assets/loadout.png"><img src="docs/assets/loadout.png" width="32%" alt="Midnight Express selected with an animated runner portrait and gear controls" /></a>
  <a href="docs/assets/run.png"><img src="docs/assets/run.png" width="32%" alt="Ravi following a coin trail around a cargo barrier on the Galle coast" /></a>
</p>

## How to play

Select **Play**, choose a mode and your gear, then press **Start**. The first run includes a short tutorial you can skip.

| Action | Touch | Keyboard | Gamepad |
| --- | --- | --- | --- |
| Change lanes | Swipe left or right, or enable tilt | A / D or left / right arrows | D-pad left / right |
| Jump | Tap or swipe up | W, up arrow or Space | A |
| Slide or dive mid-jump | Swipe down | S or down arrow | B |
| Pause or resume | Pause or Resume button | P or Escape | Start |

Collect eight coins in a row to raise your score multiplier. A close dodge can also raise it, up to **×10**. Collect the letters of the region’s word for 30 bonus coins.

### Endless railway tickets

Choose **Play → Endless** to earn up to 125 bonus coins per run. The ticket below the Fever meter shows the next target. Jump again early in a jump and land cleanly to complete a flip.

| Ticket | Regular coin pickups | Clean tricks | Distance | Bonus |
| --- | ---: | ---: | ---: | ---: |
| Coast | 8 | 1 | 100 m | 15 coins |
| Hill | 25 | 3 | 320 m | 35 coins |
| Island | 55 | 5 | 700 m | 75 coins |

Meet all three targets in any order. Progress carries across tickets in the same run. A multiplied coin still counts as one pickup. Bonuses go to your wallet at the finish and leave the leaderboard score unchanged. Reviving keeps your progress and pays each ticket once.

### Tilt steering

1. Open the [live game](https://train-surf-rush.vercel.app/) on your phone. In **Settings**, turn on **Tilt steering** above the Display, Controls and Audio tabs. Allow motion access if prompted.
2. Hold your phone at a comfortable angle when you start or resume. The game uses that position as the center.
3. Lean slightly to line up with a coin trail, or lean farther to reach the outside track. Hold the angle to stay there. Return to your starting angle to glide back to the middle.

You can steer between lanes in portrait or landscape. Tap to jump and swipe down to slide while steering. If the runner drifts, pause and resume with your phone centered. If motion access is unavailable, swipe left or right to change lanes.

### Choose a scenic route

After the tutorial, watch the countdown at the start of each outdoor area. Your lane at **48 m** chooses the route. Swipe, use the arrow keys or tilt to steer. You can change lanes again as soon as the countdown ends.

| Lane | Route | From 96 m to 224 m |
| --- | --- | --- |
| Left | Lagoon | Pass fishing boats and jetties. Every fourth regular pickup on the run gives one extra coin while on this route. |
| Center | Main line | Keep the original scenery and rewards. |
| Right | Highlands | Pass tea terraces and waterfalls. Each clean trick pays five extra coins. |

<p align="center">
  <img src="docs/assets/lagoon.png" width="49%" alt="Lagoon line with fishing boats and jetties" />
  <img src="docs/assets/highlands.png" width="49%" alt="Highland line with tea terraces and a waterfall" />
</p>

### Shortcuts and Gold rush

Watch for gold and mint arrows on the roof. After the tutorial, a prompt tells you which lane to take and when to jump. All three routes return you to the train automatically. Follow the center coin trail once you land.

| Route | Jump window within each outdoor area | Coin value |
| --- | --- | --- |
| Secret local | Left lane, 72–80 m | Double |
| Hidden express | Left lane, 136–148 m | Double |
| Station roof | Right lane, 238–246 m | Triple |

**Switch trains** when the blue arrows appear at 162–174 m. Jump from the main train’s left lane to catch the express, or jump from the express’s right lane to return early. Stay aboard for an automatic return at 214 m. Route choices and transfers are disabled in tunnels.

Watch for the **Golden Express** in outdoor areas. When the train turns gold, either left shortcut pays five coins per regular pickup. Gold rush doubles that to ten. The course seed determines where the train appears, so friends racing the same challenge get the same opportunities.

Each regular coin pickup adds one Fever point. A close call adds eight. At 32 points, **Gold rush** pulls in pickups from every lane and doubles regular coin payouts for six seconds. Chain close calls within seven seconds for extra coins. A collision breaks the chain.

## Island Line locations

An Endless lap spans **6,912 m**. The train enters a new area every 384 m and returns to Galle after Hambantota.

| Starting distance | Locations in travel order | Collectible words |
| --- | --- | --- |
| 0 m | Galle → Rambukkana → Kandy → Hatton → Ella → Badulla | GALLE · VINES · KANDY · LIGHT · STARS · LOTUS |
| 2,304 m | Negombo → Anuradhapura → Dambulla → Kadugannawa → Haputale → Mannar | SAILS · PEARL · CAVES · RIDGE · CLOUD · WINDS |
| 4,608 m | Trincomalee → Polonnaruwa → Matale → Idalgashinna → Diyatalawa → Hambantota | REEFS · RUINS · SPICE · CLIFF · PINES · PORTS |

![Wind turbines beside the railway in Mannar](docs/assets/mannar.png)

Look for Negombo’s fish markets, the white stupas of Anuradhapura, wind turbines on the Mannar coast, Matale’s spice stalls and cranes at Hambantota’s port. The Journey map keeps the original six stations. The Passport covers all 18 locations.

The game links these Sri Lankan places on a fictional route. Each area opens with a sign in Sinhala, Tamil and English. The name stays beside your distance in your selected language. The smaller stops along the way are fictional.

Look out for the fort ramparts and the Colombo skyline on the coast, an elephant crossing near Rambukkana, a Perahera-inspired procession in Kandy and the nine arches at Ella. Monsoon showers vary by route. The loading screen features a different area each day.

Along the first six stops, look for surfers off Mirissa, Colombo at night, Sigiriya Rock, a Nuwara Eliya hill bungalow and a temple tower inspired by Jaffna. At Rambukkana and Badulla, the course can take you past a cricket match or festival garlands.

**Settings → Audio → Station announcements** uses an available local speech voice. Vendors and passengers also call out in Sinhala when your device has a local Sinhala voice. Turn off Station announcements to silence both kinds of speech. Devices without a suitable station voice play a chime. Reduced motion hides the rain streaks.

![Elephants by the railway near Rambukkana](docs/assets/elephants.png)

Listen for coconut stalls, passing tuk-tuks, birds taking flight and elephants trumpeting along the route. These sounds use the effects volume and fade as the train passes.

## Modes

Open **Play** and use the selector under the heading to switch modes. The animated portrait reflects the runner and hat you select. After the tutorial, jump again during the first half of a jump for a backflip, or swipe left or right midair for a spin. Land cleanly for three coins. Reduced motion keeps the bonus and skips the rotation.

| Play option | Rules |
| --- | --- |
| Endless | Keep running for a high score. |
| Rival Rush | Beat the red rival over 384 m. Each regular pickup scores one point and each clean trick scores three. You must finish ahead on points. No revives. |
| Monsoon Madness | Race through heavy rain outdoors. Tunnels stay dry. |
| Midnight Express | Follow the lamps in permanent night. |
| Coin Rush | Collect coins for 60 seconds. An unshielded hit costs up to five coins. |
| One Life | The first crash ends your run. Shields and revives are disabled. |
| Treasure Hunt | Collect three chests within 1,200 m using the left shortcuts. |
| Time Attack | Cross five checkpoints spaced 192 m apart by 14, 26, 37, 47 and 56 seconds. |
| Relax Mode | Explore without crashes. Pause and choose Home to leave. No scores or rewards are saved. |

### Rival Rush divisions

Choose **Play → Rival Rush** and select a division. All three are available immediately.

| Division | Opponent | First win |
| --- | --- | ---: |
| Bronze | Kavi follows fewer coin trails and attempts occasional flips. | 25 coins |
| Silver | Maya follows more trails and attempts flips on jumps. | 50 coins |
| Gold | Nila targets every trail between obstacles. | 100 coins |

<p align="center"><img src="docs/assets/divisions.png" width="240" alt="Rival Rush setup with Silver selected and first-win rewards for all divisions" /></p>

**Rematch** repeats the same course and opponent after a loss or tie. **Next race** advances to the next division after a win, cycling back to Bronze after Gold. Check marks show which first-win bonuses you’ve collected.

The opponent runs about six metres ahead so you can see their moves. The scoreboard counts their points only when you reach the same distance. Both runners cover the same 384 m. The rival collects independently, so following their trail leaves every coin available. Route bonuses add to your wallet without multiplying race points.

The new challenges track separate local bests. Only Endless from this selector is eligible for the online Endless board.

### Other ways to play

| Mode | Goal |
| --- | --- |
| **Endless** | Set a personal best across all 18 Island Line locations. |
| **Daily** | Race the same route as other players until midnight UTC. |
| **Journey** | Meet each stage’s distance, coin and slide targets in a single run across 12 stages. |
| **Ghost** | Race your best saved Endless run or today’s best Daily run. Each ghost follows its original route. |

After a run, select **Retry** for another attempt or **Share** to send a score challenge. **Story** and **Photo** export images. **Save clip** records the replay on supported browsers.

### Station trips and special moves

Open **Journey → Map** and choose an unlocked station. Take a 384 m or 768 m trip to unlock the destination. Each trip starts at zero metres. The Journey tab keeps the 12 original stages.

Jump from an outer lane inside the Hatton tunnel to run along the wall. Land near the lane center after clearing a hazard for a perfect landing. During an inspector sprint, avoid impacts for eight seconds to earn 20 coins.

Ravi builds Fever faster on coin streaks. Maya earns 40 coins for a completed word. Kavi earns two extra coins for sliding under obstacles. Nila earns six coins for a perfect landing.

After four seconds, tap the ability button or press **E** once per run. Ravi activates Tea Boost for four seconds. Maya gets Magnet, Kavi gets Shield and Nila gets Double Score for seven seconds. A hit consumes the shield.

### Weekly Cup

Open **Scores → Weekly Cup**. Everyone starts as Ravi on the same course with no hoverboards, upgrades or mission bonuses. The first finish counts before any revive. The course and local best reset on Monday at 00:00 UTC. Use **Share** after your run to challenge a friend by link. Hosted rankings require the optional database setup.

## Passport and rewards

**Missions → Passport** has a free coin wheel each UTC day. On either left shortcut, return to the middle lane for a treasure chest. Take the right shortcut to collect a regional souvenir worth 15 coins. In Hatton, follow the tunnel trail instead. The six keepsakes are a shell, cinnamon, drum, lamp, tea and lotus.

Run 500 m in one go during April, May or December for a seasonal bonus of 100 coins once that month. These are month-long Avurudu, Vesak and Christmas challenges. At level 5, unlock the Champion kit under **Scores → Profile**.


Open **Scores → Profile** to choose an avatar and train decal, see your awards or transfer progress. Export a JSON file on one device and import it on another. Confirming replaces the current save.

The weekly challenge rotates between 3, 4 and 5 km of accumulated distance. Completing it earns a trophy and 150 coins. Reaching 1, 5 and 10 km in a single run awards 100, 500 and 1,000 coins respectively, once per milestone.


<p align="center">
  <a href="docs/assets/passport.png"><img src="docs/assets/passport.png" width="240" alt="Passport showing three earned stamps and the three collection pages" /></a>
</p>

Open **Missions → Passport** to see your 18 travel stamps, Daily objective and unopened boxes. Each missing stamp shows the distance from Galle in Endless mode. A green sign marks a new stamp during your run. Finish the run to save it.

Complete a page and tap **Claim** to collect its one-time bonus. Existing stamps count, so players who already collected the first six can claim the first reward immediately.

| Page | Locations | Page bonus |
| --- | --- | ---: |
| 1–6 | Galle through Badulla | 100 coins |
| 7–12 | Negombo through Mannar | 200 coins |
| 13–18 | Trincomalee through Hambantota | 300 coins |

The full collection pays 1,050 coins including the 25 coins per stamp. Progress carries across runs and revives. Starting a new lap keeps your stamps and claimed rewards.

- Travel 55 m into a new area to collect its stamp and 25 coins once.
- Earn a mystery box every 300 m in a run. Open it for 15, 25, 40 or 60 coins.
- Complete the rotating objective in Daily mode for 75 coins once per UTC day.

Rewards are saved at the finish. Reviving keeps your progress and pays only newly earned rewards.

## Power-ups

| Pickup | Effect |
| --- | --- |
| **Magnet** | Pulls nearby coins toward you. |
| **Jet Umbrella** | Lifts you above obstacles. |
| **Double Score** | Doubles the distance points earned while active. |
| **Shield** | Absorbs one collision. |
| **Tea Boost** | Speeds up the run and protects you from obstacles. |

## Gear and settings

Open **Play → Gear** to choose a hoverboard and bring along a parrot or puppy. Companions are cosmetic. Boards use the same swipe, keyboard and tilt controls as running.

<p align="center">
  <img src="docs/assets/gear.png" width="36%" alt="Gear screen with board and companion choices and four runner progress bars" />
  <img src="docs/assets/coast-board.png" width="36%" alt="Ravi riding the Coast board beside Galle Fort with a parrot" />
</p>

| Gear | How to earn it | Effect |
| --- | --- | --- |
| Coast board | Available immediately | Faster lane changes |
| Stunt board | Accumulate 500 m with any one runner | Land a trick for six coins instead of three |
| Master kit | Accumulate 1,500 m with each runner you want to dress | Turn on Master kit to wear that runner’s special outfit |

The four bars track distance across runs. Reviving only adds the extra distance you cover. New ghost recordings preserve the board used for the run. Older recordings still play without a board.

The camera widens as you gain speed and follows the tumble after a crash. Enable **Reduced motion** to skip those effects.

Spend coins in the **Shop** to unlock runners, hats, train colors and scarves. Choose Ravi’s cricket kit, Maya’s batik-inspired outfit or Kavi’s checked sarong before a run. The **Island collection** adds Nila’s surf outfit and the Ceylon Blue and Royal Gold train liveries.

<p align="center">
  <a href="docs/assets/settings.png"><img src="docs/assets/settings.png" width="32%" alt="Settings with Tilt steering pinned above the Display, Controls and Audio tabs" /></a>
  <a href="docs/assets/scores.png"><img src="docs/assets/scores.png" width="32%" alt="Scores showing personal best, runs, distance, coins and daily streak" /></a>
  <a href="docs/assets/achievements.png"><img src="docs/assets/achievements.png" width="32%" alt="Achievements showing slide, distance and coin badges with their unlock targets" /></a>
</p>

Under **Settings → Display**, choose English, Sinhala or Tamil and adjust contrast, colorblind mode or reduced motion. Leave **Graphics** on **Auto** to adapt resolution as you play. On high-density phones, Auto can reach 2× resolution when performance allows. Try **Low** if the game stutters.

Open **Scores** to check your best run, distance, coins and daily streak. Select **Achievements** from Scores or Missions to see which of the 33 badges you’ve earned and the targets for the next ones. Progress and ghost recordings stay in your browser. Clearing site data removes them.

Adjust camera distance and tilt sensitivity in **Settings**. Use ◎ during play to reset your neutral phone angle. Battery saver limits rendering to 30 FPS and skips the station intro.

## Local setup

Use Node.js 22.12+ or 24, npm and a browser with WebGL 2. Local play works without credentials.

```sh
git clone https://github.com/AmjadAzward/train-surf-rush.git
cd train-surf-rush
npm ci
npm run dev
```

Open the address Vite prints. To try offline play, run `npm run build` followed by `npx vite preview`. Load the game once on localhost before going offline.

### Test mobile controls

Run `npm test` to check steering, replay accuracy and score validation. With the dev server running at `http://localhost:5173/` and Playwright Chromium installed, run `node tests/mobile-tilt.mjs` in another terminal to simulate motion permissions, steering and pause recovery.

On a phone, try following a coin trail with a shallow lean, then straighten the phone and check that the runner returns to center. Repeat in landscape.

## Leaderboard and deployment

The optional leaderboard uses Supabase and Vercel functions. Ranked runs end at the first game over. Free revives continue locally. Ghost races, shared challenges and clip sessions are unranked.

Follow the [development and deployment guide](docs/development.md) for tests, database setup, environment variables and release checks. Keep the Supabase service role key on the server.

[Project brief](info.md) · [Credits and asset licenses](CREDITS.md)
