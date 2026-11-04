# STICKY KEYS

> You are **minuscule** — the last lowercase letter on a page being retyped in all caps.
> **One button. Only Shift.**

Hold **Shift** and you stretch into a capital **I** — taller, heavier, slower, and able to spring up to the next line.
Release and you snap back to lowercase, small enough to slip through gaps a capital can't fit.

The retyping is behind you, sweeping toward the margin in pulses.
Only the moving red edge kills. The text it has already passed is safe, solid ground.

Stay capital too long and you **LOCK** — permanently capital. Dead.

*Dying in this game means being capitalised.*

**The Majuscule is coming.**

**Game Off 2026 — theme: SHIFT.**

---

> **A note on the name.**
> Windows shows its *Sticky Keys* prompt when you press Shift five times in a row.
> This game is played by pressing Shift five hundred times in a row.
> Windows will ask. Tell it no.
> (Settings → Accessibility → Keyboard → Sticky Keys, if it gets unbearable.)

---

## Play

Open **`dist/index.html`** in a browser. No server, no install, no dependencies.

### Controls

| Key | Action |
|---|---|
| `←` `→` | move |
| `Shift` (or `Space`) | **hold** to spring upward and become capital |
| `R` | restart the room |
| `N` | skip to the next room (debug) |
| `[` `]` | change the caps-lock speed live (tuning) |
| `M` | mute |

---

## Develop

Requires Node 18+. There is nothing to install.

```bash
node serve.mjs            # http://127.0.0.1:8080/  — dev, refresh to reload
node build.mjs            # -> dist/index.html      — the file you ship
node tools/headless.mjs   # a bot plays the whole game; must print RESULT: PASS
```

`node build.mjs && node tools/headless.mjs` before every commit. If you change a level and break a jump, the bot tells you before a playtester does.

### Where things are

| If you want to change… | Edit |
|---|---|
| how the game *feels* | `src/data/tuning.js` — every number lives here |
| a level | `src/data/levels.js` — a room is data, not code |
| any words on screen | `src/data/strings.js` |
| the player (minuscule) | `src/game/player.js` |
| the villain (the front) | `src/game/capsfront.js` |
| anything visual | `src/engine/render.js` |

### Start here

**Read [`PLAN.md`](PLAN.md).** It is the single source of truth: current status, every open decision with its options, the schedule, and the cut order.

Then [`DESIGN.md`](DESIGN.md) (one page, the rules), [`ROOMS.md`](ROOMS.md) (the level sheet), [`TECH.md`](TECH.md) (architecture), [`AUDIO.md`](AUDIO.md) (the sound list), [`SUBMISSION.md`](SUBMISSION.md) (the shipping checklist).

---

## Project layout

```
index.html           dev entry — loads the modules in order
src/data/            tuning, levels, strings
src/core/state.js    the one mutable world object
src/engine/          input, audio, fx, particles, camera, render, util
src/game/            collision, player, capsfront, rooms, flow
src/main.js          boot + loop
build.mjs            inlines everything into dist/index.html
serve.mjs            zero-dependency dev server
tools/headless.mjs   the bot that proves the game is completable
```

---

## Licence

MIT — see [`LICENSE`](LICENSE).
Audio and fonts are credited in [`SUBMISSION.md`](SUBMISSION.md).
