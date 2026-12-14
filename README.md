# NepRunner

An endless side-scrolling runner across Nepal. Run through Kathmandu's tangled streets into the brick squares of Bhaktapur, then loop back faster. More regions are on the way: Pokhara, Chitwan, Lumbini, Mustang, Namche Bazaar and Everest Base Camp.

Plain JavaScript and HTML canvas: no build step, no dependencies. It runs from static files on any host.

## Controls

| Action | Keyboard | Touch |
| --- | --- | --- |
| Jump | Space, ↑, W | Tap |
| Slide (hold to keep sliding) | ↓, S | Swipe down |
| Pause | P, Esc | Pause button |

Slide while in the air to drop fast and slide on landing.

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
src/obstacles.js        spawning, spacing, collisions
src/regions.js          the route: region data + RegionManager (banners, crossfades, laps)
src/background.js       parallax layers and crossfade between regions
src/hud.js              distance, best, region banner
src/input.js            keyboard + touch → jump / slide / pause
src/storage.js          high score and unlocked regions in localStorage
src/art/*.js            procedural art per region
```

## Adding a region

1. Create `src/art/<region>.js` exporting a `palette`, the `far`, `mid` and `near` layer functions, and draw functions for its obstacles. `src/art/kathmandu.js` is the full example.
2. Add an entry to `REGIONS` in `src/regions.js` with its name, Nepali name, length, obstacles (kind `LOW`, `HIGH` or `GAP`) and a fun fact.

The banner, crossfade, lap loop and unlock saving work automatically.

## Roadmap

1. ~~Prototype: runner, jump/slide, Kathmandu, obstacles, score~~
2. All 8 regions, with region-specific obstacles and effects (wind, blizzard)
3. Coins, regional collectibles, power-ups (momo, yak ride, prayer flag, Sherpa oxygen)
4. Madal drum soundtrack, character select with perks, high score board
5. Daily challenge, achievements
