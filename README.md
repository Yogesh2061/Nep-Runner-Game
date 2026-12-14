# NepRunner

An endless side-scrolling runner across Nepal. Every 1,000 m the scenery changes to a new place:

| # | Region | Obstacles | Weather |
| --- | --- | --- | --- |
| 1 | Kathmandu | tempos, street dogs, fallen wires, potholes | |
| 2 | Bhaktapur | clay pots, pigeons, dogs, potholes | |
| 3 | Pokhara | boats, cyclists, swooping paragliders | |
| 4 | Chitwan | rhinos, elephant calves, crocodiles, vines with langurs | falling leaves |
| 5 | Lumbini | slow-walking monks, butter lamps, lotus ponds, prayer flags (a gentle stretch) | petals |
| 6 | Mustang | boulders, rockfalls, ravines, rock overhangs | wind gusts (floatier jumps) |
| 7 | Namche Bazaar | yaks, porters, suspension-bridge gaps, prayer flags | snow |
| 8 | Everest Base Camp | ice blocks, yaks, crevasses, seracs | blizzard whiteouts |

After Everest Base Camp the route loops back to Kathmandu, 15% faster each lap.

## Coins, power-ups and souvenirs

**Rupee coins** are laid out along the route:
- arcs that follow the jump over obstacles and gaps
- low lines under overhangs, to collect while sliding
- rows in the open stretches between obstacles

Coins you collect are banked when the run ends.

**Power-ups** float at running height every few hundred metres:

| Power-up | Effect |
| --- | --- |
| Momo | Momo rush: about 3.5 s at +60% speed, smashing through obstacles |
| Yak | Yak ride: 8 s riding a yak, trampling everything (you can still jump) |
| Prayer flag | 10 s coin magnet |
| Sherpa oxygen | Extra life (hold up to 2), used up automatically when you would crash |

After a rush or ride ends you get a moment of safety (the runner flickers), so you don't land straight in something.

**Souvenirs:** each region hides one souvenir per lap, floating high so you have to jump for it. The souvenirs are a Lakhey mask, juju dhau, a paragliding wing, a rhino badge, a lotus, a Mustang apple, prayer flags and a summit flag. Collected souvenirs get a ★ on the menu.

## Runners

Spend banked coins on new runners under **Runners** on the menu. Each has a small perk:

| Runner | Price | Perk |
| --- | --- | --- |
| Trail runner | free | None: the all-rounder in a dhaka topi |
| Sherpa | 300 | Blizzards barely hide the path |
| Gurkha | 600 | Starts every run with a Sherpa oxygen |
| Sadhu | 900 | Power-ups last 50% longer |
| Lakhey | 1200 | Double jump (tap again in the air) |
| Yeti | 2000 | Every coin counts double |

Every runner has the same hitbox, so a bigger drawing is never a disadvantage.

## Finishing the route

When you reach Kathmandu again after Everest Base Camp, the game stops to congratulate you and shows your distance and coins. It then asks whether you can complete the route again at a higher speed: each lap is 15% faster than the last. Choose **Run faster!** (or press Space) to carry on, with the track ahead cleared, or **End run** to take your result.

## Achievements

There are 18 achievements, each paying a one-off coin reward when you earn it. They are shown under **Achievements** on the menu, for example reaching Pokhara, Mustang and Everest Base Camp, completing the route (once and twice in one run), coin and souvenir goals, power-up feats, unlocking runners, and finishing 25 runs. Runs started with `?start=` don't earn achievements.

## Records

**Records** on the menu lists your 10 best runs: distance, the region you reached, the runner and the coins collected. If you end a run from the pause menu, it still counts, and you keep its coins and souvenirs.

On your first runs, a hint appears the first time you meet each kind of obstacle (jump, slide, gap).

Plain JavaScript and HTML canvas: no build step, no dependencies. It runs from static files on any host.

## Controls

| Action | Keyboard | Touch |
| --- | --- | --- |
| Jump | Space, ↑, W | Tap |
| Slide (hold to keep sliding) | ↓, S | Swipe down |
| Pause / back | P, Esc | Pause button |
| Sound on/off | M | Speaker button |

Slide while in the air to drop fast and slide on landing.

## Sound

All sound effects are synthesised in the browser with the Web Audio API, so there are no audio files. There is no background music. You hear:
- a shankha (conch) at the start
- madal drum strokes for jumps and crashes
- a singing bowl as you enter each region, and temple bells for a new best
- coin chimes that climb a pentatonic scale during a streak, and a sound for each power-up and souvenir
- ambient sounds as obstacles appear: tempo horns, barking dogs, buzzing wires, bicycle bells, rhino snorts, an elephant trumpet, a monk's "om", rockfalls, yak bells and cracking ice

## Run locally

The game uses ES modules, so it must be served over HTTP. Opening `index.html` directly from disk will not work.

```sh
python -m http.server 8000
# or
npx serve .
```

Then open http://localhost:8000.

### Debug options (URL parameters)

- `?debug` shows hitboxes, FPS, speed and region state
- `?start=950` starts a run at 950 m, to test the region change at 1,000 m. Best scores are not saved in this mode.
- `?seed=42` gives a fixed obstacle sequence
- `?power=yak` starts with a power-up: `momo`, `yak`, `flag` or `oxygen`

These combine, for example `?debug&start=950&seed=3`.

## Deploy to GitHub Pages (free)

1. Create an empty repository on GitHub, for example `neprunner`.
2. Push this folder:
   ```sh
   git remote add origin https://github.com/<your-username>/neprunner.git
   git push -u origin main
   ```
3. On GitHub, open **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**, then branch `main` and folder `/ (root)`.
4. After about a minute the game is live at `https://<your-username>.github.io/neprunner/`.

The empty `.nojekyll` file tells Pages to serve the files exactly as they are.

## Project layout

```
index.html, style.css   page, overlays (menu, runners, records, achievements, route complete, game over, pause)
src/main.js             canvas sizing, game loop, DOM wiring
src/game.js             state machine, speed, distance, scoring
src/config.js           all gameplay tuning numbers
src/player.js           runner physics and vector drawing (styled per character)
src/characters.js       the six runners: price, perk and look
src/achievements.js     the achievement list and rewards
src/obstacles.js        spawning, spacing (by arrival time), moving obstacles, collisions
src/regions.js          the route: region data + RegionManager (banners, crossfades, laps)
src/background.js       parallax layers and crossfade between regions
src/effects.js          weather: leaves, petals, wind gusts, snow, blizzard whiteouts
src/audio.js            synthesised sound effects
src/hud.js              distance, best, region banner
src/input.js            keyboard + touch → jump / slide / pause / mute
src/pickups.js          coins, power-up items and souvenirs: placement and collection
src/powerups.js         power-up timers and effects (speed, invincibility, magnet, extra life)
src/storage.js          best, coins, places, souvenirs, runners, records and settings in localStorage
src/art/*.js            procedural art per region; art/items.js draws coins, power-ups and souvenirs
```

## Adding a region

1. Create `src/art/<region>.js` exporting a `palette`, the `far`, `mid` and `near` layer functions, and draw functions for its obstacles. `src/art/kathmandu.js` is the full example.
2. Add an entry to `REGIONS` in `src/regions.js` with its name, Nepali name, length, obstacles (kind `LOW`, `HIGH` or `GAP`) and a fun fact. Optional fields:
   - `effect` for weather
   - `gapScale` for a gentler stretch
   - per obstacle: `vx` for things that move on their own, `yAt` for swooping or falling, and `sound`

The banner, crossfade, lap loop and unlock saving work automatically.

## Roadmap

1. ~~Prototype: runner, jump/slide, Kathmandu, obstacles, score~~
2. ~~All 8 regions, with region-specific obstacles and effects (wind, blizzard), plus sound effects~~
3. ~~Coins, regional collectibles, power-ups (momo, yak ride, prayer flag, Sherpa oxygen)~~
4. ~~Menus, character select with perks (spend coins to unlock), records board, first-run hints~~
5. ~~Achievements, route-complete screen~~
