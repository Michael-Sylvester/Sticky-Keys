# STICKY KEYS

A one-button platformer set on a single page of type that is being retyped in all caps.

The player is **minuscule**, the last lowercase letter on the page. Behind it, everything has already been retyped: black capitals, taller than before, safe to stand on. Ahead of it, the text is still soft. The retyping advances toward the margin in pulses, and only its moving edge is lethal.

Holding **Shift** stretches the letter into a capital `I` — taller, heavier, slower, and able to spring upward. Releasing returns it to lowercase, small enough to pass through gaps a capital cannot. A meter drains while capital. At zero the letter locks as a capital permanently, which ends the run.

*Dying means being capitalised.*

Game Off 2026. Theme: SHIFT.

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
| `R` | Restart the room |
| `N` | Skip to the next room (debug) |
| `[` `]` | Adjust the caps-lock speed for the current room (tuning) |
| `M` | Mute |

---

## Development

Requires Node 18 or later. The project has no dependencies to install.

| Command | Result |
|---|---|
| `node serve.mjs` | Dev server at `http://127.0.0.1:8080/` |
| `node build.mjs` | Writes `dist/index.html`, the file distributed on itch.io |
| `node tools/headless.mjs` | Plays the built game with a bot; prints `RESULT: PASS` when every room is completable |

`tools/headless.mjs` loads `dist/index.html` into a stubbed DOM, so the build must run first:

```
node build.mjs && node tools/headless.mjs
```

Run this after changing level data or physics constants. The bot detects rooms that have become unwinnable, which is otherwise only found by a playtester.

### Project layout

```
index.html           Dev entry; loads the modules in order
src/data/            tuning, levels, strings
src/core/state.js    The single mutable world object
src/engine/          input, audio, fx, particles, camera, render, util
src/game/            collision, player, capsfront, rooms, flow
src/main.js          Boot and loop
build.mjs            Inlines every module into dist/index.html
serve.mjs            Static dev server
tools/headless.mjs   Automated playthrough
```

### Where to change things

| Target | File |
|---|---|
| Game feel (every constant) | `src/data/tuning.js` |
| Levels | `src/data/levels.js` |
| On-screen text | `src/data/strings.js` |
| Player behaviour | `src/game/player.js` |
| The caps-lock front | `src/game/capsfront.js` |
| Rendering | `src/engine/render.js` |

### Documentation

| File | Contents |
|---|---|
| [`PLAN.md`](PLAN.md) | Current status, open decisions, schedule, cut order |
| [`DESIGN.md`](DESIGN.md) | The rules and constraints a feature must serve |
| [`ROOMS.md`](ROOMS.md) | Level specification, one entry per room |
| [`TECH.md`](TECH.md) | Architecture and conventions |
| [`AUDIO.md`](AUDIO.md) | Sound list and sources |
| [`SUBMISSION.md`](SUBMISSION.md) | Shipping checklist and store copy |

---

## Licence

MIT. See [`LICENSE`](LICENSE). Audio and font credits are listed in [`SUBMISSION.md`](SUBMISSION.md).
