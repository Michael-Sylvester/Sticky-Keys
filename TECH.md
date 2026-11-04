# TECH — how the code is arranged and why

## The stack, and why

**Vanilla JavaScript. Canvas 2D. No dependencies. No framework. No bundler.**

For a three-week jam game this beats Unity, Godot, Phaser, and every other option because:

- **No install, no build server, no version drift.** `node build.mjs` is 70 lines of `fs.readFileSync`.
- **It runs from a URL.** Judges click a link; there is no 40 MB WebGL download on itch.
- **The whole game is 46 KB.** It loads before they can change their mind.
- **The thing you test is the thing you ship.** `dist/index.html` is the same code you played.

The cost: no scene editor, no asset pipeline, no physics engine. All of those are things this game doesn't use.

---

## Commands

```bash
node serve.mjs                 # dev server on http://127.0.0.1:8080/
node build.mjs                 # -> dist/index.html  (this is what you upload)
node tools/headless.mjs        # bot plays the whole game; must print RESULT: PASS
node build.mjs && node tools/headless.mjs     # the one you run before every commit
```

There is no `npm install`. `package.json` exists only for the script aliases.

---

## Module map

Modules are plain `<script>` files that attach themselves to a single global `LC`. No imports, no exports, no tree-shaking. Load order is the order in `index.html`.

| File | Owns |
|---|---|
| `src/data/tuning.js` | **Every number in the game.** Also the palette. |
| `src/core/state.js` | `LC.S` — the single mutable world object |
| `src/data/strings.js` | All player-facing text |
| `src/data/levels.js` | All room data |
| `src/engine/util.js` | clamp, damp, overlap |
| `src/engine/input.js` | Keyboard → `onShiftPress` / `onShiftRelease` / `onCommand` |
| `src/engine/audio.js` | WebAudio + the named sound table |
| `src/engine/fx.js` | Screen shake |
| `src/engine/particles.js` | Ink flecks |
| `src/engine/camera.js` | Follow + clamp |
| `src/engine/render.js` | All drawing |
| `src/game/collision.js` | Tile AABB, axis-separated resolution, cracked-line breaking |
| `src/game/player.js` | **The shift state machine. The most important file.** |
| `src/game/capsfront.js` | The retyping |
| `src/game/rooms.js` | Build a grid from level data, reset the world |
| `src/game/flow.js` | Mode machine: play / dead / win / done |
| `src/main.js` | Boot + rAF loop |

**Adding a module:** create the file, wrap it in `(function (LC) { ... })(window.LC = window.LC || {});`, add a `<script src>` line inside the `BUILD:SCRIPTS` markers in `index.html`. That's it.

---

## Conventions that matter

**Every number lives in `tuning.js`.** If you find yourself typing `640` into a game file, stop.

**Mutation is fine.** `LC.S` is one object; modules mutate it. Don't build an event bus for a game this size.

**`S.p` is reassigned when a room loads.** Never cache it: `var p = S.p` at the top of a function is fine, `var P = LC.S.p` at module scope is a bug.

**Growth anchors at the feet.** In `player.js`, changing form recomputes `y` from `feet`, never the reverse. This is what stops a shrinking player from teleporting into the ceiling.

---

## The physics in one paragraph

Gravity 2200 px/s², tile size 32, axis-separated AABB. `moveX` then `moveY`, each resolving against the tile grid and snapping to the face it hit. `onGround` is set only by a downward landing, which also refills the air spring. The player's body is 20 wide; 26 tall lowercase, 62 tall capital. Pressing Shift checks `fits()` for the taller box at the current position *before* growing — no headroom means no spring, which is what makes tunnels feel like walls.

---

## Coordinates

- **World** is `roomW × 18` tiles. `row` is the tile row a body's **feet** rest on: `y = row * TILE`.
- **A platform** is a fill from its `row` to `row2` (inclusive). A room's ground is usually `row = 15`.
- **Screen** is 960×576. The camera scales by `ZOOM` (1.35), so the visible world is 711×427.
- **HUD and overlays** draw after the camera transform is restored — they are screen space.

---

## Testing

`tools/headless.mjs` loads `dist/index.html` into a stubbed DOM and runs a bot that:

- always runs right
- springs at gaps, walls and ledges
- holds Shift when standing on cracked ground, so it lands heavy and breaks through

It asserts every room is winnable and that 900 frames of random input never throw. **If a level change makes a room impossible, this is what tells you** — before a playtester does.

Add new bot behaviours when you add new verbs (ceiling switches will need one).

---

## Swapping audio to real samples

`src/engine/audio.js` has a `patch` object keyed by name: `shiftUp`, `shiftDown`, `airSpring`, `break_line`, `death`, `win`, `bell`, `faint`, `shiftBlocked`.

Replace a function body with a sample player. Nothing else in the codebase changes. See `AUDIO.md` for the list.

---

## Debug hooks (present in the shipped build, harmless)

- `?room=3` in the URL jumps to room 3
- `[` / `]` change the current room's caps speed live
- `R` restarts the room, `N` skips to the next, `M` mutes
- `window.__dbg()` returns live game state
- `window.__loadRoom(n)` jumps to a room
