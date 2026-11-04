# STICKY KEYS — Submission

## Deadline

**1 December 2026, 13:37 PST (21:37 UTC).**

Working target is **27 November**. Submitting early leaves room to replace the build afterwards, which itch.io supports.

---

## Pre-flight checklist

### Build
- [ ] `node build.mjs && node tools/headless.mjs` prints `RESULT: PASS`
- [ ] `dist/index.html` runs when opened from a folder containing no other files
- [ ] No console errors in Chrome
- [ ] Tested in Firefox
- [ ] Tested in Safari; web games most often fail here
- [ ] Window resize does not break the canvas
- [ ] Alt-tabbing away and back does not displace the player
- [ ] Keyboard focus is captured on first click; some browsers consume the first keypress

### Content
- [ ] Title screen states the controls in one line
- [ ] Every room is completable
- [ ] The ending plays and restarts cleanly
- [ ] No placeholder text or visible TODO
- [ ] Soft-caps assist mode works, if it was built

### Repository
- [ ] Public GitHub repository, pushed
- [ ] `README.md` covers the game, controls, and running it
- [ ] `LICENSE` file (MIT)
- [ ] Every font and audio file credited with source and licence
- [ ] Repository URL entered in the itch submission form

### itch page
- [ ] Cover image, 630 × 500
- [ ] Three or more screenshots at 16:9
- [ ] Short description under 160 characters
- [ ] Tags: `platformer`, `puzzle-platformer`, `singleplayer`, `keyboard`, `typography`, `game-off-2026`, `gameoff2026`
- [ ] "Made for Game Off 2026" selected in the jam submission flow
- [ ] Visibility: public
- [ ] Pricing: `$0 or donate`
- [ ] Upload: `dist/index.html` zipped, with "This file will be played in the browser" checked
- [ ] Uploaded build tested on itch.io in a private browser window

---

## Page copy

The description below is written in the game's voice and addresses the player directly. Keep it that way; second person is the convention for store copy.

**Title:** STICKY KEYS

**Short description (160 characters maximum):**

> You are minuscule, the last lowercase letter on a page being retyped in all caps. One button: Shift. Hold it to become capital, and to escape.

**Description:**

```
You are minuscule: the last lowercase letter on a page that is being
retyped in ALL CAPS.

The retyped text is behind you: black, heavy, and safe to stand on.
Ahead of you the words are still soft. The Majuscule is coming.

You have one button. SHIFT.

Hold it and you stretch into a capital I, taller and heavier and slower,
able to spring up to the next line.
Let go and you snap back to lowercase, small enough to escape through
gaps a capital cannot pass.

Stay capital too long and you LOCK. Permanently capital. Dead.

—

A NOTE ON THE NAME

Windows shows its Sticky Keys prompt when Shift is pressed five times in
a row. This game is played by pressing Shift five hundred times in a row.
About ninety seconds in, Windows will ask about it.

That is not a bug. Decline it.

(Settings, Accessibility, Keyboard, Sticky Keys, if it becomes
unbearable. No offence taken.)

—

CONTROLS
  arrow keys   move
  SHIFT        hold to become capital, and to jump
  R            restart the room
  M            mute

There is no jump button. Shift is the jump.

One button. About eight minutes. A page that does not want you.

Made for Game Off 2026. Theme: SHIFT.
```

**Credits block:**

```
game, code, art   <name>
built with vanilla JavaScript and Canvas 2D. no engine, no libraries.

audio   <sample name, source URL, licence>
font    <name, licence>
```

---

## Cover art

A cream page, large serif type reading **STICKY KEYS**, the minuscule figure standing at the bottom edge and dwarfed by the letterforms, a red edge bleeding in from one side.

A stronger option is a hand-drawn version of the Windows Sticky Keys dialogue as the cover:

> *Do you want to turn on Sticky Keys?*
> `[ Yes ]  [ No ]`

Draw it by hand, on the paper, in the game's palette. A hand-drawn parody reads as a joke. A pixel-accurate copy of an operating-system dialog does not, and store reviewers may treat it as impersonation.

---

## Voting categories

| Category | What scores well | What the build offers |
|---|---|---|
| Overall | Finished, no crashes | Automated playthrough, submitted a week early |
| Gameplay | One verb, fully mastered | The shift state machine; polish the feel and add nothing else |
| Graphics | Instantly readable and distinct | Black type on cream, one blue body, one red threat |
| Audio | The clunk | D17: typewriter samples, the highest value six hours in the project |
| Innovation | Unfamiliar mechanics | One-button transformation, an antagonist that rewrites terrain |
| Theme | The mechanic is the theme | The fail state is being capitalised; state this in the description |

---

## After submission

1. Post a devlog on the itch page. It appears in the jam feed and increases plays.
2. Play and rate other entries. Jammers who vote receive votes.
3. Make no feature changes after 27 November. Bug fixes only.
4. Voting closes 1 January 2027.
