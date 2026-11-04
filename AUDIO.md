# AUDIO — the sound list

Audio is the cheapest category to win and the first thing people forget. This game is *a machine*, so a machine needs a mechanism sound. **This is decision D17 in PLAN.md.**

All sounds are currently synthesised in `src/engine/audio.js` (the `patch` object). Replace a function body with a sample player; the names never change.

---

## The list

| Name | Fires when | Currently | What it should become | Priority |
|---|---|---|---|---|
| `shiftUp` | pressing Shift, growing, springing | square wave 150→90 Hz | **the signature sound.** A typebar hammer striking: a hard wooden clack + a low thump | ★★★ |
| `shiftDown` | releasing Shift, shrinking | square 320→260 | a key returning: lighter, higher, a small mechanical *tick* | ★★★ |
| `airSpring` | the mid-air second spring | triangle 220→140 | a lighter, springier version of `shiftUp` — the hammer double-tapping | ★★ |
| `break_line` | a cracked line shatters | sawtooth 90→45 | paper tearing + a crack of splitting type | ★★ |
| `death` | any death | sawtooth 240→55 | a typewriter *ding* stretched and pitched down, plus the machine stopping | ★★★ |
| `win` | touching the margin | two sines | a carriage-return bell, clean | ★★ |
| `bell` | the front resumes after a pause | sine 1568 | the genuine margin bell. **Should be the most recognisable sound in the game** | ★★★ |
| `faint` | a spring with no air springs left | square 180→150 | a dead key — a hollow click with nothing behind it | ★ |
| `shiftBlocked` | Shift pressed with no headroom | square 120→110 | a key bottoming out against paper. Frustrated, not loud | ★ |
| *(missing)* | front sweeping (looping) | — | **a looping rhythmic clatter** that stops dead when it pauses. This is the tension | ★★★ |
| *(missing)* | ambient | — | room tone: a quiet empty room, distant paper. Almost subliminal | ★ |

---

## Where to get them

- **Freesound.org** — filter to **CC0**. Search "typewriter", "paper", "bell", "click". Credit even when you don't have to; it's good manners and good README content.
- **Record your own.** A mechanical keyboard and a sheet of paper will beat most library samples, because it'll sound like *one machine* instead of a collage. Phone mic is fine for this.
- **Layering beats fidelity.** A clack is usually three things: a transient (click), a body (thump), and a tail (room). Record/mix accordingly.

---

## Rules

1. **Nothing over 300 ms except the bell and the death.** This game is percussive.
2. **The clunk must be the loudest thing.** It's the reward for the only verb.
3. **The front's clatter must stop completely during a pause.** The silence is the mechanic — it tells the player "you're safe, think."
4. **No music, or one loop at most.** A typewriter rhythm is not a soundtrack. If you must, make it diegetic — the sound of the machine.
5. **Every file gets logged in `SUBMISSION.md` credits**, with its source URL and licence.

---

## File conventions

```
assets/audio/shift_up.ogg        (and .mp3 for Safari)
assets/audio/shift_down.ogg
assets/audio/bell.ogg
assets/audio/break.ogg
assets/audio/death.ogg
assets/audio/win.ogg
assets/audio/front_loop.ogg      (2 s, seamless)
```

Ogg Vorbis is fine for Chrome/Firefox; **Safari needs MP3 or AAC.** Ship both and pick at runtime, or ship MP3 only. Test in Safari before you submit — this is the single most common web-build failure on itch.
