# IRONCLASH — a two-player arena fighting game

[![Competition](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)
[![Rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/candaraz/ironclash/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard)
[![Reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/candaraz/ironclash/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)

A two-player fighting game built with canvas ES modules, no external libraries. Two original fighters clash in a dusk forge-yard arena: BRUNO the bulky orange brawler vs VEKTOR the lean teal striker. First to win 2 rounds takes the match.

**How to play**

Run `node serve.ts` and open http://localhost:8080.

- **Player 1 (BRUNO):** A/D move, W jump, S block, F light attack, G heavy attack
- **Player 2 (VEKTOR):** Arrow keys move, Up jump, Down block, K light attack, L heavy attack
- Press F or K to start the match from the title screen
- First to win 2 rounds wins the match

**Fighter archetypes**

- **BRUNO** — slow but heavy. Light attack deals 4 damage, heavy deals 9. Long reach (100/140), slow recovery (8/22 frames). Orange silhouette with a brow band.
- **VEKTOR** — fast but technical. Light and heavy both deal 4/9 damage. Shorter reach (80/110), quicker recovery (5/16 frames). Teal silhouette with a crest spike.

Shared mechanics: blocking reduces damage to 1 chip with reduced knockback, 70ms light / 120ms heavy hitstop on landed hits, 60-second rounds, KO or time-out decisions.

**Screenshots**

![Title screen](screenshots/01-title.png)
*Title screen — IRONCLASH with BRUNO vs VEKTOR prompt*

![Mid-fight](screenshots/02-fight.png)
*Mid-fight — VEKTOR's health bar dropping during an exchange*

![K.O.](screenshots/03-ko.png)
*K.O. banner — VEKTOR down after a heavy hit*

![Match over](screenshots/04-match.png)
*BRUNO wins the match with two round pips*

**Project structure**

- `game/js/config.js` — match constants (STAGE_W, STAGE_H, FLOOR_Y, GRAVITY, ROUND_SECONDS, MAX_HEALTH, WINS_NEEDED)
- `game/js/input.js` — per-player held/just-pressed keyboard state; P1(WASD+FG), P2(arrows+K/L)
- `game/js/fighters.js` — BRUNO/VEKTOR factory, state machine (idle/walk/jump/attack/block/hitstun/ko), move tables with distinct properties
- `game/js/combat.js` — AABB attack overlap, blocking → chip damage 1 + reduced knockback, hitstop (70ms light/120ms heavy), HitSpark class
- `game/js/audio.js` — WebAudio thump/tick/boom/click generated in code, muted until first keypress
- `game/js/render.js` — dusk forge-yard stage, chunky fighter silhouettes with state-based animation, HUD (health bars/names/timer/round banners/controls)
- `game/js/main.js` — fixed-timestep 60 Hz match loop, title/round/fighting/match-end states, gravity/floor containment, fighters facing each other
- `game/index.html` — minimal page, full-window dark background, 1280x720 canvas, `<script type="module" src="./js/main.js">`
- `main.ts` — hand-in program: static files under game/, handed in by copying game/ and screenshots/ to the output

## Build / run

```bash
node serve.ts     # starts HTTP server on localhost:8080
# then open http://localhost:8080 in a browser
```

## Development notes

All game logic lives in `game/js/` as ES modules — no external dependencies, no URLs. The fixed-timestep loop runs at 60 Hz. Gravity pulls fighters down to FLOOR_Y (620). Blocking reduces incoming damage to 1 and applies reversed knockback. Hitstop pauses both fighters for 70ms (light) or 120ms (heavy) on a successful hit. A fighter cannot act during attack active frames (startup + 8 active + recovery). The match loop cycles through TITLE → FIGHTING → ROUND_END → MATCH_END states.