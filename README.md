# Emberfall Vale — Lantern Courier of the Five Beacons

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/dickiyudi/emberfall-vale/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/dickiyudi/emberfall-vale/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

A complete, original open world game that plays offline in a desktop browser
from its own files. One seamless vale (3600×2600) crossed on foot or on
horseback: Lantern Village, Windmill Hill, the Ember Mine, Frostpeak Shrine,
Sunken Bell Lake, Skybridge, Amber Dunes Camp and Whisper Grove — connected
by roads, a river and a dotted route to your task.

**The task:** the five beacons went dark. Speak with Elder Mira, gather ember
shards, relight all five beacons, and return home. Along the way: six named
villagers to talk to, ember sprites that chase you, 24 hidden starpetals,
treasure chests, a full map (M), a courier journal (Q), a day cycle, and a
synthesised WebAudio score. No libraries, no external assets, no network:
open `game/index.html` and play.

## Controls

- **WASD / arrows** — move · **Shift** — sprint / gallop
- **F** — ride or dismount Cinder the horse
- **E** — talk, open chests, relight beacons
- **Space** — lantern pulse (stuns ember sprites)
- **M** — full map with route · **Q** — journal · **N** — mute
- **Mouse click** — set a waypoint

## Run / hand in

```
node serve.ts            # play locally at http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # build the dossier
```

Source is split by job: `src/world.js` (landmarks, roads, props),
`src/quests.js` (quest chain), `src/terrain.js` (biome painting),
`src/render.js` (entities), `src/hud.js` (HUD, minimap, route, full map),
`src/audio.js` (synthesised sound), `src/main.js` (loop and rules).

## License

MIT — see LICENSE.
