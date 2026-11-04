# STICKY KEYS — Audio

Audio is the cheapest category to score well in and the easiest to neglect. The premise is a machine, and a machine needs a mechanism sound. Tracked as decision **D17** in `PLAN.md`.

Every sound is currently synthesised in the `patch` object in `src/engine/audio.js`. Replacing a function body with a sample player is a local change; the names do not change.

---

## The list

| Name | Fires when | Current | Intended replacement | Priority |
|---|---|---|---|---|
| `shiftUp` | Shift pressed, growing and springing | Square wave 150→90 Hz | The signature sound: a typebar striking paper. Hard wooden clack, low thump underneath | High |
| `shiftDown` | Shift released, shrinking | Square 320→260 | A key returning. Lighter, higher, a small mechanical tick | High |
| `airSpring` | The mid-air second spring | Triangle 220→140 | A springier variant of `shiftUp`, as if the hammer double-taps | Medium |
| `break_line` | A cracked line shatters | Sawtooth 90→45 | Paper tearing with the crack of splitting type | Medium |
| `death` | Any death | Sawtooth 240→55 | A typewriter bell, stretched and pitched down, with the machine stopping | High |
| `win` | Reaching the margin | Two sine tones | A clean carriage-return bell | Medium |
| `bell` | The front resumes after a pause | Sine 1568 Hz | The genuine margin bell. The most recognisable sound in the game | High |
| `faint` | A spring request with no air springs left | Square 180→150 | A dead key: hollow, with nothing behind it | Low |
| `shiftBlocked` | Shift pressed with no headroom | Square 120→110 | A key bottoming out against paper. Frustrated, not loud | Low |
| *(missing)* | Front sweeping | — | A looping rhythmic clatter that stops completely during a pause | High |
| *(missing)* | Ambient | — | Room tone. Quiet, distant paper. Close to subliminal | Low |

---

## Sources

- **Freesound.org**, filtered to CC0. Useful searches: typewriter, paper, bell, click. Credit even where the licence does not require it.
- **Original recordings.** A mechanical keyboard and a sheet of paper usually beat library samples, because the result sounds like one machine rather than a collage. A phone microphone is adequate.

Layering matters more than fidelity. A convincing clack is typically three parts: a transient, a body, and a room tail.

---

## Rules

1. Nothing exceeds 300 ms except the bell and the death cue. The game is percussive.
2. The clunk is the loudest element. It is the reward for the only verb.
3. The front's clatter stops entirely during a pause. The silence is the mechanic: it signals that thinking is safe.
4. No music beyond a single loop, if any. A typewriter rhythm is not a soundtrack; prefer the sound of the machine itself.
5. Every file is logged with its source URL and licence in `SUBMISSION.md`.

---

## File conventions

```
assets/audio/shift_up.ogg
assets/audio/shift_down.ogg
assets/audio/bell.ogg
assets/audio/break.ogg
assets/audio/death.ogg
assets/audio/win.ogg
assets/audio/front_loop.ogg     (2 s, seamless)
```

Ogg Vorbis is sufficient for Chrome and Firefox. Safari requires MP3 or AAC. Ship both and select at runtime, or ship MP3 only. Safari is the most common failure point for web builds, so it needs testing before submission.
