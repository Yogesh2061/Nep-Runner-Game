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

Plain JavaScript and HTML canvas: no build step, no dependencies. It runs from static files on any host.

## Controls

| Action | Keyboard | Touch |
| --- | --- | --- |
| Jump | Space, ↑, W | Tap |
| Slide (hold to keep sliding) | ↓, S | Swipe down |
| Pause | P, Esc | Pause button |
| Sound on/off | M | Speaker button |

Slide while in the air to drop fast and slide on landing.

## Sound

All sound effects are synthesised in the browser with the Web Audio API, so there are no audio files. There is no background music. You hear:
- a shankha (conch) at the start
- madal drum strokes for jumps and crashes
- a singing bowl as you enter each region, and temple bells for a new best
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
index.html, style.css   page, overlays (menu, game over, pause)
src/main.js             canvas sizing, game loop, DOM wiring
src/game.js             state machine, speed, distance, scoring
src/config.js           all gameplay tuning numbers
src/player.js           runner physics and vector drawing
src/obstacles.js        spawning, spacing (by arrival time), moving obstacles, collisions
src/regions.js          the route: region data + RegionManager (banners, crossfades, laps)
src/background.js       parallax layers and crossfade between regions
src/effects.js          weather: leaves, petals, wind gusts, snow, blizzard whiteouts
src/audio.js            synthesised sound effects
src/hud.js              distance, best, region banner
src/input.js            keyboard + touch → jump / slide / pause / mute
src/storage.js          high score, places reached and mute setting in localStorage
src/art/*.js            procedural art per region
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
3. Coins, regional collectibles, power-ups (momo, yak ride, prayer flag, Sherpa oxygen)
4. Character select with perks, high score board
5. Daily challenge, achievements
