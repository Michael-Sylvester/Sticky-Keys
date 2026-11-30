# STICKY KEYS — Technical notes

## The stack

Vanilla JavaScript, Canvas 2D, no dependencies, no framework, no bundler. `build.mjs` is roughly seventy lines of file reading.

The reasons this suits the project:

- Nothing to install, so there is no toolchain to drift or break.
- The output is one HTML file served from a URL, with no large download before play.
- The complete game is under 50 KB.
- The artifact that is tested is the artifact that ships.

The costs are also real: no scene editor, no asset pipeline, no physics engine. None of those are used by this game.

---

## Commands

```
node serve.mjs                 Dev server at http://127.0.0.1:8080/
node build.mjs                 Writes dist/index.html
node tools/headless.mjs        Automated playthrough; prints RESULT: PASS
```

There is no `npm install`. `package.json` exists only for the script aliases.

`tools/headless.mjs` reads `dist/index.html`, so a build must precede it:

```
node build.mjs && node tools/headless.mjs
```

---

## Module map

Modules are plain `<script>` files that attach themselves to a single global `LC`. There are no imports, no exports, and no tree-shaking. Load order is the order of the tags in `index.html`.

| File | Responsibility |
|---|---|
| `src/data/tuning.js` | Every numeric constant in the game, plus the palette |
| `src/core/state.js` | `LC.S`, the single mutable world object |
| `src/data/strings.js` | All player-facing text |
| `src/data/levels.js` | All room data |
| `src/engine/util.js` | clamp, damp, overlap |
| `src/engine/input.js` | Keyboard events to `onShiftPress`, `onShiftRelease`, `onCommand` |
| `src/engine/audio.js` | WebAudio and the named sound table |
| `src/engine/fx.js` | Screen shake |
| `src/engine/particles.js` | Ink flecks |
| `src/engine/camera.js` | Follow and clamp |
| `src/engine/render.js` | All drawing |
| `src/game/collision.js` | Tile AABB, axis separation, cracked-line breaking |
| `src/game/player.js` | The shift state machine |
| `src/game/capsfront.js` | The retyping |
| `src/game/ink.js` | The only refill. `reset` places drops (declared per room, or auto-placed along the floor), `update` collects them and tops the meter up |
| `src/game/boss.js` | MAJUSCULE: hover, telegraph, slam, recoil, life, contact resolution, phase-two summon, break-up ending. `reset(room)` reads `boss: { word, tx, row, lives, phase2At, intro }` |
| `src/game/ink.js` | The only refill. Places drops (declared or auto), runs dispensers, ages and settles spilled drops, collects them |
| `src/game/enemies.js` | Patrols: `reset(room)` builds them from `enemies: [...]`; `update(dt)` walks them and resolves contact — capital bounces, lowercase dies |
| `src/game/screen.js` | The menu layer: `menu`, `story` and `about` modes above the play machine. Owns the save key (`stickykeys.room`), the item geometry used by both the renderer and the mouse, and `choose()` |
| `src/main.js` | Boot and the loop. Order per frame: `Flow.update` → `Render.frame` → `Screen.tick` → `Screen.draw` → the in-game MENU button |
| `src/game/rooms.js` | Grid construction and world reset. `flatten(room)` stitches `sections` into one world by offsetting each by the widths before it. `levelOf`, `levelCount`, `roomInLevel`, `isLevelEnd` group rooms into levels |
| `src/game/flow.js` | Mode machine: play, dead, win, done |
| `src/main.js` | Boot and requestAnimationFrame loop |

A new module needs three things: a file wrapped in `(function (LC) { ... })(window.LC = window.LC || {});`, a `<script src>` line in `index.html` between the `BUILD:SCRIPTS` markers, and nothing else.

---

## Conventions

**Constants live in `tuning.js`.** A numeric literal in a game file is a bug in waiting.

**Mutation is the model.** `LC.S` is one object and modules mutate it directly. An event bus would be more structure than the game earns.

**`S.p` is reassigned when a room loads.** It must be read through `LC.S.p` rather than cached at module scope. A local `var p = S.p` inside a function is fine.

**Growth anchors at the feet.** In `player.js`, a change of form recomputes `y` from the feet, never the reverse. This is what prevents a shrinking player from being pushed into geometry above.

---

## Physics

Gravity is 2200 px/s², tiles are 32 px, and collision is axis-separated AABB. `moveX` and `moveY` resolve independently, each snapping to the face that was hit. `onGround` is set only by a downward landing, which also refills the air spring.

The body is 20 px wide, 26 px tall lowercase, and 62 px tall capital. Pressing Shift calls `fits()` for the taller box at the current position before growing. No headroom means no spring, which is what makes a tunnel feel like a wall.

---

## Coordinates

- **World** is `roomW × 18` tiles. A room's `row` is the tile row the feet rest on, so `y = row * TILE`.
- **A platform** fills from its `row` to `row2` inclusive. Ground is usually `row = 15`.
- **Screen** is 960 × 576. The camera scales by `ZOOM` (1.35), giving a visible world of 711 × 427.
- **HUD and overlays** are drawn after the camera transform is restored, so they are in screen space.

---

## Testing

`tools/headless.mjs` loads the built game into a stubbed DOM and runs a bot that moves right, springs at gaps and walls, and holds Shift on cracked ground so it lands heavy enough to break through.

It asserts that every room is winnable, and that nine hundred frames of random input produce no exception. Level changes that make a room impossible are caught here rather than by a playtester.

New verbs need new bot behaviour. Ceiling switches will require an addition to the bot before the test covers them.

---

## Audio

`src/engine/audio.js` contains a `patch` object keyed by sound name: `shiftUp`, `shiftDown`, `airSpring`, `break_line`, `death`, `win`, `bell`, `faint`, `shiftBlocked`.

Replacing a function body with a sample player is a local change. No other file refers to how a sound is produced. See `AUDIO.md`.

---

## Debug facilities

Present in the shipped build; none of them affect play.

| Trigger | Effect |
|---|---|
| `?room=3` in the URL | Loads room 3 |
| `[` / `]` | Adjusts the current room's caps speed |
| `R` / `N` / `M` | Restart room / next room / mute |
| `window.__dbg()` | Returns live game state |
| `window.__loadRoom(n)` | Loads room `n` |
