# STICKY KEYS — Audio

Audio is the cheapest category to score well in and the easiest to neglect. The premise is a machine, and a machine needs a mechanism sound. Tracked as decision **D17** in `PLAN.md`.

Every sound is currently synthesised in the `patch` object in `src/engine/audio.js`. Replacing a function body with a sample player is a local change; the names do not change.

---

## The idea

**Movement is typing.** The player is a letter being typed, so walking is keystrokes and the room sounds like the inside of a machine. This does more than add texture: it makes **silence** mean something. When the player stops, the typing stops, the room goes quiet, and the front's clatter becomes the only thing audible. Stopping to think becomes frightening because you can suddenly hear the machine.

Two rules follow from that and constrain everything else:

1. **The clunk is the loudest thing in the game.** It is the reward for the only verb.
2. **The margin bell means exactly one thing** — the retyping has resumed. Any other use of it destroys the player's ability to trust it.

---

## The step bed

| Property | Value |
|---|---|
| Trigger | **distance**, not time: accumulate `\|vx\| * dt`, fire once every **14 px** |
| Sources | four clips (`step_a`–`step_d`), chosen at random |
| Variation | `playbackRate` 0.92–1.08, gain ±3 dB, start offset jitter of a few ms |
| Volume | about **12 dB under `shiftUp`** |
| Cap | never more than 12 per second |
| Airborne | the bed stops |
| Landing | one slightly heavier tap |
| Capital | same clips at `playbackRate` **0.78–0.85**, gain −4 dB, plus an optional synthesised 70 Hz thump for weight |
| LOCK | the bed stops dead |

Why distance-driven: fast movement types fast, so the tempo reads as effort rather than as a metronome. It also gives the capital-state slowdown for free — capital moves at 200 px/s instead of 300, so the same 14 px spacing produces fewer steps per second without any extra logic.

Why four clips and not one: a pitch shift moves every partial by the same ratio, so one clip at four pitches still sounds like one key. Four short recordings plus rate and gain variance is the smallest set that stops being noticeable.

---

## The clatter of the front

The front is **the machine in the next room**: low, slow, rhythmic, distant. The player's typing is close, dry and bright. Keep them in different registers so they never blur — if the two beds cannot be told apart, cut the front's loop and rely on the bell alone.

It stops completely during a pause. That silence is the player's only warning that the sweep is about to restart.

---

## Death cues

Four different things happen to the player and they currently share one sound. They must not.

| Death | Design | Recipe |
|---|---|---|
| **caught by caps** | A contact death. Hard, instant, over in a fifth of a second — something stamps down. | `death_slice`: 60 ms dry noise burst + a 65 Hz thump. Nothing after it. |
| **lost to the page** | Not an impact. There is no floor to hit, so the sound **recedes**. | A sine sweep 500 → 90 Hz over 1.1 s, volume falling throughout, then a faint paper flutter. The quietest of the four. |
| **page complete** | Not a death. The machine finished the line without you. | `bell`, once, then a carriage return sliding. |
| **locked in caps** | The machine seizing. Four layers. | `lock_jam` at 0 ms (strain), the seize at 180 ms, **a hard cut to silence at 240 ms**, one 55 Hz settle at 600 ms. |

The lock's silence is the effect. From 240 ms to 600 ms the player hears nothing but their own keyboard, which is what makes it read as a machine stopping rather than a game over. Kill the room tone and the front's clatter at the same moment.

---

## The list

**Asset** = a recording to source. **Derived** = played from another file at a different rate and gain. **Synth** = generated in code.

| Name | Fires when | Source | Intended sound | Priority |
|---|---|---|---|---|
| `step_a`–`step_d` | Walking, every 14 px | **Asset** ×4 | Short, dry key strikes. About 40 ms each | High |
| `shiftUp` | Shift pressed, growing and springing | **Asset** | The signature clunk: typebar striking paper. Hard wooden clack with a low body | High |
| `shiftDown` | Shift released, shrinking | Derived — `shiftUp` ×1.25 | A key returning. Lighter, higher | High |
| `airSpring` | The mid-air second spring | Derived — `shiftUp` ×1.35 | A springier double tap | Medium |
| `bell` | The front resumes after a pause | **Asset** | The genuine margin bell. The most recognisable sound in the game | High |
| `bellDouble` | *(optional)* the second spring lands | Synth, 2093 Hz | A higher, quieter bell, so it cannot be confused with the margin bell | Low |
| `break_line` | A cracked line shatters | **Asset** | Paper tearing with the crack of splitting type | High |
| `death_slice` | Caught by the front | **Asset** | Dry stamp and slash, 120 ms, no tail | High |
| `death_fall` | Falling out of the page | Derived — `front_loop` reversed, pitched down | A receding whoosh. Never a whistle | High |
| `pageComplete` | The front reaches the margin | Derived — `bell` + paper slide | The line is finished | Medium |
| `lock` | The meter empties | **Asset** + synth | Strain, seize, cut to silence, settle | High |
| `ink` | Collecting an ink drop | **Asset** | A wet, small plop against paper | High |
| `enemyStep` | Each step of a patrol | **Asset** | A dull wooden tap. Audible before it is visible | High |
| `enemyGone` | A patrol falls with a broken line | Derived — `slam` ×0.6 | A heavy, final thud, then nothing | Medium |
| `slam` | The boss key strikes | **Asset** | Room-shaking impact. The loudest thing in the game | High |
| `front_loop` | The retyping, looping | **Asset** (2 s seamless) | Low, slow, distant clatter | High |
| `retype` | A phrase of the front resolving | Derived — 5 × `step_*` in 200 ms + `bell` | Keystrokes ending on the bell | Medium |
| `hint` | A tutorial hint appears | Derived — `step_a` ×0.85 | One quiet keypress | Medium |
| `enter` | A room transition | Derived — `step_a` ×0.8 | A keypress and a paper slide | Low |
| `faint` | A spring with no air springs left | Derived — `step_a` ×0.9, quiet | A dead key: hollow, nothing behind it | Low |
| `ink` | synth | a short bright ping when a drop is collected |
| `bounce` | synth | a low thud with a small rising tail; the sound of a capital being thrown off a grotesque |
| `shiftBlocked` | Shift pressed with no headroom | Derived — `step_a` ×0.7, quiet | A key bottoming out against paper | Low |
| `room_tone` | Always | **Asset**, optional | Quiet, distant paper. Close to subliminal | Low |

---

## The asset list

Thirteen recordings cover the whole game, or eleven if the two optional merges are taken.

| File | Notes |
|---|---|
| `step_a.ogg` … `step_d.ogg` | Four different key strikes, ~40 ms each. Trim hard — no room tail |
| `shift_up.ogg` | The most important file in the project. Record a single key press on a mechanical keyboard, layered over a low thump if needed |
| `bell.ogg` | A metal margin bell. Clean, one strike, let the tail ring |
| `break_paper.ogg` | A crisp tear or snap of paper |
| `ink.ogg` | A small wet plop |
| `enemy_step.ogg` | A wooden tap against paper |
| `slam.ogg` | A heavy impact. Reuse at a lower rate for `enemyGone` |
| `death_slice.ogg` | A dry stamp |
| `lock_jam.ogg` | A key or typebar jamming against its stop |
| `front_loop.ogg` | 2 s, seamless, low and distant |
| `room_tone.ogg` | Optional ambience |

**Two optional merges**, which bring the list to eleven files:

- `lock_jam` can be `slam` at 0.5 rate — the seize layer does not need its own recording.
- `enemy_step` can be `step_a` at 0.55 rate with the top end rolled off, if you cannot find a wooden tap.

Everything else is a playback rate, a gain, or a synthesised thump.

---

## Sources

- **Freesound.org**, filtered to CC0. The best source for typewriter, paper and bell recordings, and the licence is unambiguous.
- **Kenney.nl** — CC0 packs of UI, impact and interface sounds.
- **OpenGameArt** — mixed licences, check each file.
- **Your own phone.** A mechanical keyboard, a sheet of paper, a metal bell, a heavy book on a desk. Layered recordings of *one* machine beat a collage of library samples every time.
- **Avoid:** BBC Sound Effects (not licensed for games), and anything without a clear licence.

Layering matters more than fidelity. A convincing clack is three things: a transient, a body, and a room tail.

---

## Rules

1. Nothing exceeds 300 ms except the bell, the fall and the settle. The game is percussive.
2. The clunk is the loudest element. The step bed sits about 12 dB under it.
3. The step bed is distance-driven, capped at 12 per second, and stops when the player stops. That silence is a mechanic.
4. The front's clatter stops entirely during a pause and speaks in a lower register than the player's typing.
5. Four deaths, four sounds. The player should know what killed them without reading the text.
6. The margin bell means "the retyping has resumed" and nothing else.
7. No music beyond a single loop, if any. Prefer the sound of the machine itself.
8. Every file is logged with its source URL and licence in `SUBMISSION.md`.

---

## File conventions

```
assets/audio/step_a.ogg  step_b.ogg  step_c.ogg  step_d.ogg
assets/audio/shift_up.ogg
assets/audio/bell.ogg
assets/audio/break_paper.ogg
assets/audio/ink.ogg
assets/audio/enemy_step.ogg
assets/audio/slam.ogg
assets/audio/death_slice.ogg
assets/audio/lock_jam.ogg
assets/audio/front_loop.ogg     (2 s, seamless)
assets/audio/room_tone.ogg      (optional)
```

### Formats

Download **WAV** from Freesound. It is the uncompressed master and it is the right thing to edit.

**Project decision: shipping WAV is fine.** Every file is under 1 MB, and a build of up to 20 MB has been accepted. Conversion is therefore optional, not required. The only cost is initial load and decode, which is negligible at this size — but decode the set once at boot, before the first frame, so no clip is late to its first cue.

The table below is a recommendation for anyone who wants a smaller build, not a rule.

| Length | Ship as | Why |
|---|---|---|
| under 200 ms — the four keystrokes, ink, clicks | **WAV** | 3–7 KB each. At this size, avoiding decoder padding matters more than compression |
| longer — bell, break, slam, lock, front_loop, room_tone | **OGG** + **MP3** | OGG for Chrome and Firefox, MP3 for Safari. 96–128 kbps is plenty for percussive material |

Converting is one step in Audacity (free): import, trim, normalise to the same level as its siblings, export. From a terminal, `ffmpeg -i in.wav -c:a libvorbis -q:a 4 out.ogg`.

**Do not rename a .wav to .ogg.** The browser picks a decoder from the container, not the extension, and a renamed file will fail or play as silence.

Safari is the most common failure point for web audio, so the shipped build needs testing there before submission.

---

## Visual effects — the other half of juice

Ranked by value per hour.

| Effect | When | Notes |
|---|---|---|
| **Transform smear** | Every shift up | A quick vertical stretch plus three or four afterimages of the previous silhouette. Already have the squash; this is the missing 20% |
| **Ink burst** | Transform, landing, breaking | Already built as particles. Give the particles *shape* — small torn rectangles, not squares |
| **Landing dust** | A fall above the dust threshold | Two or three puffs at the feet, spreading outward and fading |
| **Paper tear** | A cracked line breaks | A short white rip across the line, then the shards fall. This is the room's whole payoff |
| **Front heat** | Continuous | A faint vertical shimmer and a light scorch along the red edge. Should read as *the page burning forward* |
| **Ink pickup** | Collection | A splat that spreads and retracts, and a flash on the meter bar |
| **Enemy presence** | While a patrol is near | A slow red vignette pulse. The player should feel it before it arrives |
| **Lock** | Meter empties | The player freezes with a hard black outline and the screen desaturates for 0.4 s |
| **Goal stamp** | Reaching the margin | A heavy bracket stamped onto the page, with a screen kick |
| **Boss slam** | Every key strike | Dust columns, a screen-wide shake, and a paper rumple |
| **Room title** | Entering a room | The name types itself out, one character per frame, with keystroke sounds |
| **Pause signal** | The front stops | The red edge dims and the shimmer dies. The bell marks the restart. Already built, needs emphasis |

Log every file with its source URL and licence in `SUBMISSION.md`.

---

## What the game actually plays

Every sound is **synthesised at runtime** with the Web Audio API, in `src/engine/audio.js`.
There are no audio files in the build that are played, and nothing is fetched.

| cue | when |
|---|---|
| `shiftUp` | a spring |
| `shiftBlocked` | no headroom, or not enough ink |
| `airSpring` | the second spring, in the air |
| `break_line` | a cracked line shatters |
| `bounce` | a capital thrown off a grotesque |
| `ink` | a drop collected |
| `slam` | the boss hits the floor |
| `crush` | the boss bounced off a capital |
| `bodyHit` | the boss landing on a lowercase body |
| `summon` | phase two is called |
| `death` | any death |
| `win` / `bell` | a room cleared, the ending |

### The recorded files

Five WAVs were supplied and live in `assets/audio/`. They are **not played**: an earlier
pass wired them to `shiftUp`, `shiftBlocked`, `break_line`, `win` and `advance`, and they were
retired in favour of the synthesised patches.

They still ship inside the zip because `build.mjs` copies the folder, and they are 905 KB of a
767 KB archive. Removing `assets/audio/`, rebuilding and re-zipping leaves ~114 KB and changes
nothing audible.

To restore them, the seam still exists: fill `FILES` in `audio.js` with a filename per cue and
the loader fetches and decodes on the first gesture, falling back to the synth patch when a file
is missing or fails to decode.
