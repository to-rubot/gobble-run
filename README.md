# GOBBLE RUN — The Great Cornfield Breakout

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/to-rubot/gobble-run/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/to-rubot/gobble-run/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

An original three-lane turkey escape game for the desktop browser, built for
make.fun's **turkey-run-game-01** ("Make the best turkey escape game").
No build step, no dependencies, no network: serve `game/` with any static
file server and run.

## The game

Thanksgiving is coming, and you are NOT the main course. You are a turkey
900 metres from the Freedom Gate, and the farmer — carving fork raised — is
right behind you. Every hazard on the track teaches a different move:

- **Oven** — tall, hot and impossible to jump: change lanes
- **Carving knife** — cartwheeling at head height: duck under it
- **Farm fence** — low and splintery: jump it
- **Hay bale** — rolling down your lane: change lanes, or jump it late
- **Corn** — run through it for points and a breath of sprint stamina

Mistakes cost a heart (you have three) and let the farmer close in: his gap
is a second, creeping lose condition, because if he gets within arm's reach
the run is over whatever your hearts say. Clean running pushes him back, and
sprinting pushes him back faster — for as long as your stamina lasts. Reach
the gate for a bonus of 250 points plus 100 per heart left.

- **Change lane** — ←/→ or A/D, or click the left / right third of the screen
- **Jump** — ↑ / W / Space, or click the middle of the screen
- **Duck** — ↓ / S
- **Sprint** — hold Shift (or hold the mouse button)
- **Pause** — P · **Mute** — M · **Restart** — R

The HUD is always live: score and corn, hearts, the distance left to the
Freedom Gate as a progress bar, the farmer's gap behind you, and your sprint
stamina. All sound is synthesised live with WebAudio — a gobble, a corn
chirp, a knife clang, and fanfares for escaping (or being caught). The best
score is kept in `localStorage`.

## Run it locally

```sh
node serve.ts            # http://localhost:8080
```

## Hand it in (make.fun)

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and
writes `dossier.json` using the kit's `vendor/makefun-game.ts` (unchanged).

## Screenshots

The three shots in `screenshots/` are real renders of this code, staged
deterministically through the game's own screenshot scenes:

- `game/?shot=start&seed=1` — the title over the farm at dusk
- `game/?shot=play&seed=1` — a staged mid-run moment: knife, oven, fence, hay and corn in view
- `game/?shot=end&seed=1` — the caught screen, farmer triumphant

## Layout

- `game/index.html` — the page (canvas + status line)
- `game/src/config.js` — all tuning: the run, lanes, farmer, hazards, palette
- `game/src/world.js` — the simulation (movement, spawning, collisions, the farmer, the gate)
- `game/src/render.js` — every drawing: sky, barn, track, turkey, farmer, hazards, HUD, screens
- `game/src/input.js` — keyboard, mouse and touch controls
- `game/src/audio.js` — WebAudio-synthesised gobbles, clangs and fanfares
- `game/src/random.js` — the seeded random source
- `game/src/shots.js` — the deterministic screenshot scenes and their autopilot
- `game/src/main.js` — screen flow and the fixed-step game loop

MIT licensed — see `LICENSE`.
