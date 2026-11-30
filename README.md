# STICKY KEYS

A one-button platformer set on a page of type that is being retyped in all caps.

The player is **minuscule**, the last lowercase letter on the page. Behind it, everything has already been retyped: black capitals, taller than before, safe to stand on. Ahead, the text is still soft. The retyping advances toward the margin in pulses, and only its moving edge is lethal.

Holding **Shift** stretches the letter into a capital `I` — taller, heavier, slower, and able to spring upward. Releasing returns it to lowercase, small enough to pass through gaps a capital cannot.

*Dying means being capitalised.*

Game Off 2026. Theme: SHIFT.

---

## Playing it

The game is **seven rooms**: six that each teach one idea, then the boss.

| Room | Idea |
|---|---|
| 1 | the first line — spring a gap, take a step, break a line and drop through |
| 2 | the margin — the second spring, twice, and the switch that makes a bridge |
| 3 | the ascent — a flight of one-row steps with holes |
| 4 | the widower — two shafts, and a cracked floor at the bottom of the second |
| 5 | the grotesque — a capital that became a creature |
| 6 | the return — a loop: the floor above the switch is the way in |
| 7 | MAJUSCULE — the boss |

### Ink

The bar does not refill on its own. **Every spring costs ink**, and holding capital drains it. Ink comes from drops along the route, from boxes that dispense it on a timer, and from the boss itself when it is bounced. With no ink there is no shift, and without shift there is no jump.

### The grotesques

Touching one while lowercase kills. Touching one while capital throws the body clear and costs nothing but a little bar capacity — capital is armour, and the only thing that can hurt what waits at the end.

### The boss

MAJUSCULE is a red all-caps word with five lives. It tracks the player, telegraphs the column it will land in, and slams. Meeting it as a capital bounces it off and costs it a life. Meeting it small costs forty ink, and at zero that is the end of the run.

---

## A note on the name

Windows displays its Sticky Keys prompt when Shift is pressed five times in succession. This game is played by pressing Shift several hundred times, so the prompt will appear during play. Decline it.

The feature can be disabled under Settings → Accessibility → Keyboard → Sticky Keys.

---

## Play

Open `dist/index.html` in a browser. No server, build step, or network access is required.

### Controls

| Key | Action |
|---|---|
| `←` `→` | Move |
| `Shift` (or `Space`) | Hold to spring upward and become capital |
| `↑` `↓` `Enter` | Menus; every screen is also clickable |
| `Esc` | Back to the main menu |
| `R` | Restart the room |
| `N` | Skip to the next room (debug) |
| `[` `]` | Adjust the retyping speed for the current room (tuning) |
| `M` | Mute |

Progress saves automatically between sessions. `CONTINUE` on the menu returns to the last room reached, and only appears once there is something to continue.

---

## Development

Requires Node 18 or later. The project has no dependencies to install.

| Command | Result |
|---|---|
| `node serve.mjs` | Dev server at `http://127.0.0.1:8080/` |
| `node build.mjs` | Writes `dist/index.html` and copies `assets/` beside it |
| `npm test` | All four suites: playthrough, bounce, levels, ink |

`tools/headless.mjs` loads `dist/index.html` into a stubbed DOM, so the build must run first:

```
node build.mjs && npm test
```

Run this after changing level data or physics constants. The bot detects rooms that have become unwinnable, which is otherwise only found by a playtester. Rooms that cannot be solved by the bot carry `botSkip: true` and are hand-verified; the harness steps over them and says so.

### Project layout

```
index.html            Dev entry; loads the modules in order
src/data/             tuning, levels, strings
src/core/state.js     The single mutable world object
src/engine/           input, audio, fx, particles, camera, render, util
src/game/             collision, player, capsfront, rooms, flow,
                      enemies, ink, boss, screen
src/main.js           Boot, the loop, the menu button
build.mjs             Inlines every module into dist/index.html
serve.mjs             Static dev server
tools/                headless bot and three focused test suites
assets/audio/         Recorded sounds, currently unused (see AUDIO.md)
```

### Where to change things

| Target | File |
|---|---|
| Game feel (every constant) | `src/data/tuning.js` |
| Levels, bosses, patrols, ink | `src/data/levels.js` |
| On-screen text | `src/data/strings.js` |
| Player behaviour | `src/game/player.js` |
| The retyping front | `src/game/capsfront.js` |
| The boss | `src/game/boss.js` |
| Ink and dispensers | `src/game/ink.js` |
| Menus | `src/game/screen.js` |
| Rendering | `src/engine/render.js` |

### Documentation

| File | Contents |
|---|---|
| [`PLAN.md`](PLAN.md) | Current status, decisions, cut order |
| [`DESIGN.md`](DESIGN.md) | The rules a feature must serve |
| [`ROOMS.md`](ROOMS.md) | Room specification, one entry per room |
| [`TECH.md`](TECH.md) | Architecture and conventions |
| [`AUDIO.md`](AUDIO.md) | Sound list and sources |
| [`SUBMISSION.md`](SUBMISSION.md) | Shipping checklist and store copy |

---

## Licence

MIT. See [`LICENSE`](LICENSE).
