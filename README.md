<div align="center">

<a href="https://train-surf-rush.vercel.app/"><img src="docs/assets/banner.svg" alt="Train Surf Rush on the Island Line in Sri Lanka" width="100%" /></a>

[**Play now**](https://train-surf-rush.vercel.app/) · [How to play](#how-to-play) · [Interface](#interface) · [Modes](#modes) · [Power-ups](#power-ups) · [Local setup](#local-setup) · [Deployment](#leaderboard-and-deployment)

![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-WebGL_2-6741BD?style=for-the-badge&logo=threedotjs&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-B43A91?style=for-the-badge&logo=vite&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Leaderboards-087F66?style=for-the-badge&logo=supabase&logoColor=white)

[![Vercel](https://img.shields.io/badge/Vercel-Play_live-11122E?style=for-the-badge&logo=vercel&logoColor=white)](https://train-surf-rush.vercel.app/)

</div>

# Train Surf Rush

Run across moving train roofs on the **Island Line**, a fictional railway inspired by Sri Lanka. Follow coin trails past coastal villages and tea estates, jump between carriages, and duck under signals. A first hit puts the inspector on your heels. Stay clear for ten seconds to escape.

## Interface

<p align="center">
  <a href="docs/assets/home.png"><img src="docs/assets/home.png" width="32%" alt="Home menu with Play, Daily, Journey and Ghost modes" /></a>
  <a href="docs/assets/loadout.png"><img src="docs/assets/loadout.png" width="32%" alt="Pre-run selection of runner, hat, train, scarf and boost" /></a>
  <a href="docs/assets/run.png"><img src="docs/assets/run.png" width="32%" alt="Ravi following a coin trail around a cargo barrier on Sunrise Coast" /></a>
</p>

## How to play

Select **Play**, choose your gear, then press **Start**. The first run includes a short tutorial you can skip.

| Action | Touch | Keyboard | Gamepad |
| --- | --- | --- | --- |
| Change lanes | Swipe left or right, or enable tilt | A / D or left / right arrows | D-pad left / right |
| Jump | Tap or swipe up | W, up arrow or Space | A |
| Slide or dive mid-jump | Swipe down | S or down arrow | B |
| Pause or resume | Pause or Resume button | P or Escape | Start |

On a phone, turn on **Settings → Tilt steering** and allow motion access if prompted. Hold your phone comfortably when starting or resuming a run. Lean slightly to fine-tune your position or farther to reach the outer lanes. Straighten the phone to return to center. Swipes stay available.

Collect eight coins in a row to raise your score multiplier. A close dodge can also raise it, up to **×10**. Collect the letters of the region’s word for 30 bonus coins.

## Modes

| Mode | Goal |
| --- | --- |
| **Endless** | Set a personal best across six regions, from Sunrise Coast to Lantern Festival. |
| **Daily** | Race the same route as other players until midnight UTC. |
| **Journey** | Meet each stage’s distance, coin and slide targets in a single run across 12 stages. |
| **Ghost** | Finish a Daily run, then race your saved recording on that route. |

After a run, select **Retry** for another attempt or **Share** to send a score challenge. **Story** and **Photo** export images. **Save clip** records the replay on supported browsers.

## Power-ups

| Pickup | Effect |
| --- | --- |
| **Magnet** | Pulls nearby coins toward you. |
| **Jet Umbrella** | Lifts you above obstacles. |
| **Double Score** | Doubles the distance points earned while active. |
| **Shield** | Absorbs one collision. |
| **Tea Boost** | Speeds up the run and protects you from obstacles. |

## Gear and settings

Spend coins in the **Shop** to unlock runners, hats, train colors and scarves. Choose Ravi’s cricket kit, Maya’s batik-inspired outfit or Kavi’s checked sarong before a run.

**Settings** offers English, Sinhala and Tamil, along with graphics quality, reduced motion, contrast, audio and control preferences. Progress and ghost recordings stay in your browser. Clearing site data removes them.

## Local setup

Use Node.js 22.12+ or 24, npm and a browser with WebGL 2. Local play works without credentials.

```sh
git clone https://github.com/AmjadAzward/train-surf-rush.git
cd train-surf-rush
npm ci
npm run dev
```

Open the address Vite prints. To try offline play, run `npm run build` followed by `npx vite preview`. Load the game once on localhost before going offline.

## Leaderboard and deployment

The optional leaderboard uses Supabase and Vercel functions. Ranked runs end at the first game over. Free revives continue locally. Ghost races, shared challenges and clip sessions are unranked.

Follow the [development and deployment guide](docs/development.md) for tests, database setup, environment variables and release checks. Keep the Supabase service role key on the server.

[Project brief](info.md) · [Credits and asset licenses](CREDITS.md)
