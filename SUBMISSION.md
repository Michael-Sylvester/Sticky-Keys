# SUBMISSION — itch.io checklist and page copy

## Deadline

**Dec 1, 2026, 13:37 PST (21:37 UTC).**
**Your target: Nov 27.** Submit early; itch lets you replace the build afterwards.

---

## Pre-flight checklist

### Build
- [ ] `node build.mjs && node tools/headless.mjs` prints `RESULT: PASS`
- [ ] `dist/index.html` opened from a folder that has **no other files** still runs
- [ ] No console errors in Chrome
- [ ] **Tested in Firefox**
- [ ] **Tested in Safari** — this is where canvas audio and canvas games die
- [ ] Window resize doesn't break the canvas
- [ ] Alt-tab away and back doesn't teleport the player (dt is clamped)
- [ ] Keyboard focus works on first click (some browsers eat the first keypress)

### Content
- [ ] Title screen states the controls in one line
- [ ] Every room is completable (bot proves it)
- [ ] The ending plays and restarts cleanly
- [ ] No placeholder text, no visible "TODO"
- [ ] Soft-caps assist mode works, if built

### Repo
- [ ] Public GitHub repo, pushed
- [ ] `README.md` explains the game, controls, and how to run it
- [ ] `LICENSE` file (MIT)
- [ ] Every font and audio file credited with source + licence
- [ ] Repo URL goes in the itch submission field

### itch page
- [ ] Cover image 630×500
- [ ] 3+ screenshots (1920×1080 or 16:9)
- [ ] Short description under 160 characters
- [ ] Tags: `platformer`, `puzzle-platformer`, `singleplayer`, `keyboard`, `typography`, `game-off-2026`, `gameoff2026`
- [ ] **"Made for Game Off 2026"** set in the itch jam submission flow
- [ ] Visibility: public
- [ ] Pricing: `$0 or donate`
- [ ] Upload: `dist/index.html` zipped, "This file will be played in the browser" checked
- [ ] Test the uploaded build on itch, in a private browser window

---

## Page copy

**Title:** STICKY KEYS

**Short description (≤160 chars):**
> You are minuscule, the last lowercase letter on a page being retyped in all caps. One button: Shift. Hold it to become capital — and to escape.

**Description:**

```
You are minuscule: the last lowercase letter on a page that is being
retyped in ALL CAPS.

The retyped text is behind you — black, heavy, and safe to stand on.
Ahead of you the words are still soft. The Majuscule is coming.

You have one button. SHIFT.

Hold it and you stretch into a capital I — taller, heavier, slower, and
able to spring up to the next line.
Let go and you snap back to lowercase, small enough to escape through
gaps a capital can't fit through.

Stay capital too long and you LOCK. Permanently capital. Dead.

—

A NOTE ON THE NAME

Windows shows its "Sticky Keys" prompt when you press Shift five times
in a row. This game is played by pressing Shift five hundred times in a
row. So about ninety seconds in, Windows will ask you about it.

That's not a bug. Tell it no.

(Settings → Accessibility → Keyboard → Sticky Keys, if it gets
unbearable. We won't be offended.)

—

CONTROLS
  ← →     move
  SHIFT   hold to become capital, and to jump
  R       restart the room
  M       mute

There is no jump button. Shift is your jump.

One button. About eight minutes. A page that doesn't want you.

Made for Game Off 2026. Theme: SHIFT.
```

**Credits block:**

```
game, code, art — <your name>
built with vanilla JavaScript + Canvas 2D. no engine, no libraries.

audio — <every sample: name, source URL, licence>
font   — <name>, <licence>
```

---

## Cover art direction

A cream page. Big warm serif type reading **STICKY KEYS**, set in lowercase if it looks better: `sticky keys`. Your tiny blue minuscule standing at the bottom edge, dwarfed by the type. A red edge bleeding in from one side.

**Optional and very strong:** a hand-drawn version of the Windows Sticky Keys dialogue as the cover —
> *Do you want to turn on Sticky Keys?*
> `[ Yes ]  [ No ]`

Draw it by hand, on the paper, in the game's palette. Don't paste an actual OS screenshot — a hand-drawn parody reads as a joke; a pixel-perfect copy reads as a phishing attempt, and itch reviewers may treat it that way.

---

## The five categories judges vote on — and your plan for each

| Category | What wins it | What you have |
|---|---|---|
| **Overall** | the thing is finished and doesn't crash | headless test + submit a week early |
| **Gameplay** | one verb, mastered | the shift state machine — keep polishing feel, nothing else |
| **Graphics** | instantly readable, distinct | black type on cream, one blue body, one red threat. Lock the palette (D15) |
| **Audio** | the clunk | **D17 — real typewriter samples. Highest value 4 hours in the project** |
| **Innovation** | nobody's played it | one-button transform + a villain that rewrites the terrain |
| **Theme** | it *is* the theme | the fail state is being capitalised. Say this in the description |

---

## After you submit

1. Post a devlog on the itch page — it shows up in the jam feed and gets you plays.
2. Play and rate other entries. Jammers who vote get votes.
3. Do **not** add features after Nov 27. Bug fixes only.
4. Voting runs to **Jan 1, 2027**.
