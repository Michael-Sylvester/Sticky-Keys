# STICKY KEYS — Build Plan

> The daily reference: current status, outstanding work, open decisions with their options, and the cut order.
> Update §3 (Status) and §4 (Decision log) at the end of every work session.

| | |
|---|---|
| **Jam** | Game Off 2026 — theme: **SHIFT** |
| **Hard deadline** | **Dec 1, 2026, 13:37 PST (21:37 UTC)** |
| **Self-imposed deadline** | **Nov 27, 2026** — submit a week early, patch after |
| **Today** | Nov 5, 2026 |
| **Days of work left** | 22 |
| **Engine** | Vanilla JavaScript + Canvas, no dependencies |
| **Ship artifact** | `dist/index.html` (single file, uploaded to itch.io) |
| **Source** | Public GitHub repo: [Sticky-Keys](https://github.com/Michael-Sylvester/Sticky-Keys) |

---

## §1 — The pitch (put this on the itch page)

> You are **minuscule**, the last lowercase letter on a page that is being retyped in all caps.
> Hold **Shift** and you stretch into a capital **I** — taller, heavier, slower, and able to spring upward.
> Release and you snap back to lowercase, small enough to escape through gaps the capitals can't fit.
> The retyping is behind you, sweeping toward the margin in pulses.
> **Dying in this game means being capitalised.**

**Name: STICKY KEYS.** The game is played by mashing Shift, so Windows summons its *Sticky Keys* prompt about ninety seconds in. The player meets the title as an operating-system interrupt. Lean into it; don't fight it. Tagline: **"one button. only Shift."**

**Characters:** the player is **minuscule**; the villain — the retyping, and the final boss — is **the Majuscule**.

**The three rules** (everything must serve these):
1. **Shift is your jump.** There is no other button. Every height gain costs meter.
2. **Capital is dangerous.** The meter drains while you hold it; empty it and you LOCK — permanent, and dead.
3. **The front chases from behind.** Only the moving edge kills. Retyped text behind it is safe, solid, taller ground.

---

## §2 — How to use this document

- **Start of session:** read §3 (status) and pick the next unchecked box.
- **Mid session:** anything undecided belongs in §4. If it is not already there, add it, decide it, move on.
- **End of session:** tick completed items, update the date in §3, and add one line to the session log.
- **Panic:** go to §11.

---

## §3 — STATUS (update every session)

### What exists and is verified

- [x] Playable prototype: 6 rooms (including ceiling switch & doors in Room 6), player state machine, caps front, HUD, particles, camera, screen shake
- [x] Headless test harness that plays the game with a bot — **all 6 rooms completable**
- [x] Zero-dependency build (`node build.mjs` → `dist/index.html`)
- [x] Zero-dependency dev server (`node serve.mjs`)
- [x] Source split into 18 modules (added `src/game/doors.js`); all numbers live in `src/data/tuning.js`
- [x] All content lives in `src/data/levels.js` — a room is data, not code
- [x] `?room=N` URL parameter to jump to any room
- [x] Live tuning: `[` and `]` change the caps speed while playing
- [x] Git repository initialised and published to GitHub ([Michael-Sylvester/Sticky-Keys](https://github.com/Michael-Sylvester/Sticky-Keys))
- [x] Ceiling switch mechanic (the third reason to be capital) — see D5 / `doors.js`
- [x] Room restructure: redundant tunnel room cut, rooms renumbered, new room 06 "the ascent" built
- [x] Test bot can turn around: it flips direction after 0.3 s without horizontal progress, but only at a real dead end (no ground ahead, nothing to climb, not breaking a line)
- [x] Test bot supports `gates`: a room can hand it a movement mode at waypoints. Inert when a room declares none
- [ ] **Room 07 needs a human playtest.** It is built to spec — two 7-tile shafts with five alternating ledges each, a barrier between them, hand-verified pending. The bot skips it, so nothing automated protects it from future breakage
- [x] Difficulty pass: rooms 01–04 flattened to one-row steps; the double jump enters in room 05 as a high line; control legend pinned on screen
- [x] Coyote time added: `onGround` flickered every frame while running, so half of all presses spent the weak mid-air spring
- [x] Level structure settled: room = one screen, level = a chain of rooms, death restarts the room. Level 09 is the first chain

### What does not exist yet

- [ ] Rooms 08–09 (08 the grotesque/enemy, 09 a three-room level) and the boss
- [x] `hint` field: persistent on-screen explanation for tutorial rooms (works; rooms 03–06 still need their lines written)
- [ ] `enemy` mechanic (specified in `ROOMS.md`, not built)
- [ ] `ink` pickups (specified, not built)
- [ ] Boss: the Majuscule
- [ ] Title screen
- [ ] End screen (currently a plain overlay)
- [ ] Soft-caps assist mode (D12)
- [ ] Real audio (currently synthesised beeps — D17)
- [ ] Itch page, cover image, screenshots
- [ ] Playtested by anyone but me

### Session log

| Date | What I did | What's next |
|---|---|---|
| Nov 4 | Scaffolding: module split, build, headless test, docs | `git init` + commit + ceiling switch |
| Nov 5 | Git repo published to GitHub ([Sticky-Keys](https://github.com/Michael-Sylvester/Sticky-Keys)), ceiling switch & door system (`src/game/doors.js`), Room 6 ("the switch") built & bot-verified | Rooms 7–8 ("the low road" & "the widower") |
| Nov 13 | Cut the redundant tunnel room, renumbered 02–05, built room 06 "the ascent" (vertical climb, bot-verified) | Revise room 08, then 10–12 |
| Nov 13 | Flattened 01–04 to one-row steps, rebuilt 06 as a stair with holes, pinned the legend on screen. Mid-air spring fixed at 60% of ground height; coyote time added (half of all presses were spending the weak spring). Room 05 rebuilt as a 96 px rise: single spring peaks at 88 px and cannot reach, double at 138 px | Play rooms 01–06 by hand |
| Nov 13 | Level structure settled: 01–08 single rooms, 09 a three-room chain, 10 the boss, 11+ generated. Enemy and ink specified. "Thinking window" removed — the front's rest is a timing gate, not a planning beat | Build 07 the widower |
| Nov 13 | Audio spec settled (D17): movement is typing, distance-driven step bed, four death cues, the margin bell reserved for the front only. Twelve assets to source, everything else derived. See `AUDIO.md` | Source the 12 audio files; build 07 |
| Nov 25 | Room 01 given a single ink drop by the breakable line, **no front**, and its margin restored. Room 02 cut to a single drop just past the switch. Rooms 02 and 03 merged into one room teaching the second spring twice and the switch bridge. The game is now six rooms | Rework rooms 3–6 the same way |
| Nov 25 | **Ink added.** The bar no longer refills on its own: drops along the route are the only source, a spring costs 8 flat, and a press is refused without ink. Drops are auto-placed every 10 tiles on the floor, with per-room overrides. `tools/test-ink.mjs` covers collection, the absent trickle, the refusal, the press cost and the drop count | Level design pass: two mechanics per room, no flat stretches |
| Nov 23 | Level 09 rebuilt as **one continuous 180-tile world**: three stretches stitched by `LC.Rooms.flatten`, no checkpoints, death restarts the whole level, and the front runs at 200 px/s for the entire length | Level 07 hand playtest; then the boss |
| Nov 23 | Rooms inside a level now end on three pulsing dots at the goal column, so a mid-level room has a visible way on. The margin stays hidden until the level's last room | Level 07 hand playtest; then the boss |
| Nov 23 | Progression now reads as two numbers — `level 9 / 9 · room 2 / 3` — and the margin marker is hidden until a level's last room. `tools/test-levels.mjs` covers the grouping, the HUD string and the margin visibility | Level 07 hand playtest; then the boss |
| Nov 23 | Level 09 built as a chained three-room level. Levels are now a first-class idea: a room may carry `level`, the HUD counts levels rather than rooms, and death still restarts only the current room. All three rooms bot-verified with no deaths | Level 07 hand playtest; then the boss |
| Nov 22 | Caps bounce: meeting a grotesque while capital throws the body up and away at 800 px/s — about 350 px, ten tiles — with 0.18 s of no steering, and costs 24 points of bar capacity for the rest of the room, floor 40. A bounce can throw the player back into the front. Second patrol (`W`, 70 px/s) added past the bridge. New `tools/test-bounce.mjs` proves all of it | Room 07 hand playtest; then 09 |
| Nov 22 | Room 08 "the grotesque" built: patrol system (`src/game/enemies.js`), contact death, blackletter draw, and a bot rule that hops a patrol in its path. Room 8 is bot-verified with no deaths | Room 07 hand playtest; then 09 and the boss |
| Nov 22 | Room 07 settled: shaft one restored to the shape that plays well (right, left, right), shaft two mirrored from it, top ledge cut to two tiles so the descent can be entered, and a ceiling-height wall added over the descent so it cannot be jumped over. Browser test added a `botSkip` flag. **Needs a human playtest** | Build 08 the grotesque (enemy), then 09 and the boss |
| | | |

---

## §4 — OPEN DECISIONS

Legend: ✅ = decided (and already built), ⬜ = open, ❌ = rejected.

Two columns carry the weight: **Blocks** (what cannot start before the decision) and **By** (the date the decision must be settled).

### A. Core mechanic

| ID | Decision | Options | Recommendation | Blocks | By |
|---|---|---|---|---|---|
| **D1** | ✅ Front: chase or tick? | Chase (a moving wall) vs Tick (a line capitalises every N seconds, no wall) | **Chase** — it's the identity. A tick version is a puzzle game with no fear | — | decided |
| **D2** | ⬜ Does the front accelerate while *you* are capital? | No (meter only) / Yes, +40% speed while capital | **Try YES.** It makes the penalty diegetic and may let you delete the meter entirely. A/B it for one session | Rooms 6+ balance | Nov 12 |
| **D3** | ⬜ What is LOCK, exactly? | Instant death / 0.4 s of watching yourself turn to stone, then death / survivable if someone frees you | **0.4 s freeze then death.** The moment is the point | Nothing | Nov 14 |
| **D4** | ✅ Air spring? | None / one per airtime / unlimited | **One per airtime.** It is the skill ceiling | — | decided |
| **D5** | ✅ **Third use for capital** | (a) ceiling switch only a tall body reaches, (b) block the front for 1 s with your own bar, (c) bridge a gap by lying down as a capital | **Chose (a)** — ceiling switch & door system built in `src/game/doors.js`, introduced in Room 6 | — | decided |
| **D6** | ⬜ Carryable object (a full stop that follows you, ink drops)? | Yes / No | **No for v1.** Every object doubles collision + state work | — | Nov 20 |
| **D7** | ⬜ Mid-room checkpoint, or full restart? | Restart only / one checkpoint per room | **Restart only** — but it forces rooms ≤40 s. Respect that limit | All room design | decided |

### B. Structure

| ID | Decision | Options | Recommendation | Blocks | By |
|---|---|---|---|---|---|
| **D8** | ⬜ How many rooms? | 8 / 12 / 20 | **12 + boss.** ~8 minutes of play is the right length for a voter | Everything | Nov 9 |
| **D9** | ⬜ Chapter structure and teaching order | See §6 table | **Follow §6.** One new idea per room, never two | Rooms 6+ | Nov 9 |
| **D10** | ⬜ Boss? | No / the Majuscule — a giant key that slams down on a rhythm | **Yes — reuse the front with a timer.** ~4 hours, and it's what people remember | Nov 16 | Nov 16 |
| **D11** | ⬜ Ending | Text overlay / the page whips out of the carriage | **Carriage whip-out + one line of text.** No credits crawl | Nov 20 | Nov 20 |
| **D12** | ⬜ Soft-caps assist mode? | No / halve front speed via a title-screen toggle | **Yes — ~20 lines.** Stuck judges close the tab; they don't vote | Title screen | Nov 20 |

### C. Presentation

| ID | Decision | Options | Recommendation | Blocks | By |
|---|---|---|---|---|---|
| **D13** | ⬜ Art pipeline | Canvas primitives (now) / hand-drawn sprites / primitives + real display font | **Primitives + one display font for titles/HUD.** The type IS the aesthetic | Itch cover | Nov 18 |
| **D14** | ⬜ Which font, and its licence | System serif (free, safe) / a bundled OFL face | **Bundle one OFL font, ship the licence file.** Verify the licence before committing to it | Everything visual | Nov 12 |
| **D15** | ✅ Palette | — | **Five colours, no sixth.** Locked in `tuning.js` | — | decided |
| **D16** | ✅ Camera / zoom | — | **1.35×, player at 72% height.** Readable, and blank page above reads as sky | — | decided |
| **D17** | ✅ Audio | Synthesised / recorded / hybrid | **Hybrid.** Twelve recorded assets for the signature sounds; everything else derived by playback rate and gain, plus a synthesised thump. Four distinct death cues. Distance-driven step bed sitting 12 dB under the clunk. Full spec and asset list in `AUDIO.md` | Juice pass | settled |
| **D18** | ⬜ Mobile / touch? | No / two-button touch fallback | **No.** Say "keyboard only" on the itch page | Itch page | Nov 20 |

### D. Production

| ID | Decision | Options | Recommendation | Blocks | By |
|---|---|---|---|---|---|
| **D19** | ✅ Tooling | Bundler + npm / zero-dependency namespace scripts | **Zero deps.** `node build.mjs`, `node serve.mjs`. Nothing to install, ever breaks | — | decided |
| **D20** | ✅ Ship format | Web build / desktop download | **HTML5 on itch.** Maximises plays, which maximises votes | — | decided |
| **D21** | ⬜ Repo licence + credits | MIT / none | **MIT.** Also: credit every audio sample and font | Submission | Nov 26 |
| **D22** | ✅ Game name | sticky keys / minuscule / escapement / small print | **STICKY KEYS.** Memorable, funny, and Windows shows the player the title for us ~90 s in. Hero: *minuscule*. Boss: *the Majuscule* | — | decided |
| **D23** | ✅ Level structure | one room per level / chains from level 09 / reserve chains for 11+ | **A room is one screen; a level is a chain of rooms. Death restarts the room, not the level. Level 09 is the first chain (3 rooms) as the boss run-up.** Chains introduced at 11 would stack a new structure on top of a new generator | Generated levels, checkpoints | done |
| **D24** | ⬜ Enemy mechanic | none / patrolling letter / something else | **A capital glyph in a blackletter face that patrols a run of tiles. Contact kills. Being capital makes you too slow to escape it.** Specified in `ROOMS.md`; not built | Levels 08, 10, generated chunks | Nov 20 |
| **D25** | ⬜ Ink pickups | none / ground only / ground and air | **Both kinds, and only where the route is long or a hold-caps challenge exists. `ink` is a per-room tag, never a global rule** | Long generated levels, hold-caps mechanic | Nov 20 |

### Decision log

Record each choice, so it is not revisited later:

| Date | ID | Chose | Why |
|---|---|---|---|
| Nov 4 | D1, D4, D7, D15, D16, D19, D20 | as recommended | already built and verified |
| Nov 4 | D22 | **STICKY KEYS** | memorable + the OS does the marketing. Characters: minuscule / Majuscule |
| Nov 5 | D5 | **(a) Ceiling switch** | Built via `src/game/doors.js`. Uses the taller vertical reach of the capital form to trigger switches that open passages/bridges |
| | | | |

---

## §5 — Schedule

Weekday check: Nov 4 is a **Wednesday**.

| Dates | Goal | Cut line if behind |
|---|---|---|
| **Wed Nov 5 – Fri Nov 6** | `git init`, first commit, push. Ceiling switch (D5a). Full feel pass — play it 100 times | none, this is the foundation |
| **Mon Nov 9 – Fri Nov 13** | Decide D8/D9. Rooms 6–10. Add the boss shell | ship rooms 6–8 only |
| **Mon Nov 16 – Thu Nov 19** | Rooms 11–12, boss fight, end screen | ship 10 rooms, no boss |
| **Fri Nov 20 – Sun Nov 22** | Audio pass (D17), title screen, soft-caps toggle (D12), LOCK freeze (D3) | synthetic audio, no toggle |
| **Mon Nov 23 – Tue Nov 24** | Playtest with 3–5 people. Fix only what breaks the first 60 seconds | one playtester |
| **Wed Nov 25 – Thu Nov 26** | Itch page, cover art, screenshots, README, devlog | minimal page |
| **Fri Nov 27** | **SUBMIT.** Then stop touching it for a day | — |
| **Sat Nov 28 – Mon Nov 30** | Buffer: fix the itch build only. No new features | — |
| **Tue Dec 1, 21:37 UTC** | Deadline | — |

**Two hard rules:**
1. **No new mechanic after Nov 20.** Only tuning, art, audio, and bug fixes.
2. **Submit on Nov 27.** The jam's graveyard is full of games that were "almost done" at 23:50.

---

## §6 — Room list

One new idea per room. If a room needs two sentences to explain, split it or cut it.

| # | Name | Teaches | Front | New toy | Target | Status | Cut? |
|---|---|---|---|---|---|---|---|
| 1 | the first line | Shift is your jump | — | — | 15 s | ✅ built | no |
| 2 | the cracked line | land heavy *while* capital | 100 | cracked floor | 25 s | ✅ built | no |
| 3 | the carriage return | climbing under pressure, one row at a time | 145 | — | 30 s | ✅ built | no |
| 4 | the margin | a wide gap at speed, then short steps | 160 | — | 30 s | ✅ built | no |
| 5 | the switch | switch needs capital; a high line needs the second spring | 110 | **switch + double jump** | 35 s | ✅ built | no |
| 6 | the ascent | vertical stamina; a hole every third step | 140 | **climb** | 35 s | ✅ built | no |
| 7 | the widower | up one shaft, over, down the other | 50 | **two shafts** | 50 s | ✅ built (bot-skipped) | no |
| 8 | the grotesque | a blackletter capital is on patrol and contact kills | 135 | **enemies** | 35 s | ✅ built | no |
| 9 | the return | three rooms: pause timing, switch pressure, gauntlet | 200/150/165 | **first chained level** | 95 s | ⬜ stub | no |
| 10 | MAJUSCULE | the key slams on a timer and capitalises swathes | timer | **boss** | 60 s | ⬜ stub | yes |
| 11+ | generated | chains of 4–8 rooms | derived | generator | — | post-jam | — |

If the schedule slips: cut 08, 09c and 10 in that order. The game is complete without them, ending on the ascent.

**Noted for after submission:** the first nine rooms are turning out easier than intended, because each teaches exactly one idea. Later they may need to combine two concepts per room to hold attention up to the boss, and the boss itself may move as early as level 5. Both are content changes, not engine changes.

---

## §7 — Where the knobs are

Everything tunable is in **`src/data/tuning.js`**. Nothing else contains a magic number.

| Knob | Value | What it controls |
|---|---|---|
| `SPRING` | -640 | jump height (~93 px = ~2.9 tiles) |
| `AIR_SPRING` | -500 | the second spring |
| `RUN_SMALL` / `RUN_TALL` | 300 / 200 | how much capital slows you |
| `METER_DRAIN` / `REFILL` | 38 / 26 | how long you can stay capital |
| `ZOOM` | 1.35 | how much of the page you see |
| `IMPACT_BREAK` | 260 | how hard you must land to break a line |
| per-room `front.speed` | 105–165 | **the difficulty dial per room** |

**Live tuning:** press `[` and `]` in-game to change the current room's caps speed. When a number feels right, write it into `src/data/levels.js`.

**After every change:** `node build.mjs && node tools/headless.mjs`. A room that has become unwinnable is reported by the bot.

---

## §8 — Session ritual

**Start (2 minutes):**
1. `node serve.mjs` → open `http://127.0.0.1:8080/`
2. Play room 1 once. Does it still feel good?

**End (5 minutes):**
1. `node build.mjs && node tools/headless.mjs` → must print `RESULT: PASS`
2. Tick boxes in §3, add a line to the session log
3. `git add -A && git commit -m "..."` — commit every session, no exceptions

---

## §9 — Playtest protocol

Five questions. Ask nothing else. Never explain the game first — just hand them the keyboard.

1. **What did you think Shift did?** → is the onboarding working
2. **When did you first feel scared?** → is the front working
3. **When did you feel clever?** → is there a puzzle, or just a corridor
4. **Which room was boring?** → that's your filler
5. **What did you want to do that you couldn't?** → that's your missing verb

Write the answers down verbatim. Do not defend the design.

---

## §10 — Shipping checklist

See **`SUBMISSION.md`** for the full list and the itch copy. Minimum:

- [ ] `dist/index.html` runs from a clean folder with no dev server
- [ ] Works in Chrome, Firefox, and Safari (test all three — Safari is where canvas games die)
- [ ] No console errors
- [ ] Title screen explains the controls without a wall of text
- [ ] Public GitHub repo, MIT licence, README
- [ ] Itch page: cover image, 3+ screenshots, tags, description
- [ ] Submitted on itch with the repo URL, **by Nov 27**

---

## §11 — Panic mode

Cut in this order. Stop at the first cut that resolves the situation.

1. **Cut rooms 9, 11, and the boss.** Ship 10 rooms. Nobody notices.
2. **Cut the boss.** Ship 10 rooms and end on "the last line".
3. **Cut the end screen.** End on the last room's win overlay.
4. **Cut audio.** The game still reads without it.
5. **Ship the current 5 rooms as a "demo".** Five good rooms with a proper title screen and a "thanks for playing" card is a *better* entry than fifteen broken ones. Jammers vote on whether the thing works.

**Never cut:** the shift feel, the front, the title screen, the itch page.

---

## §12 — File map

```
PLAN.md              ← this file. The daily reference
DESIGN.md            the pitch, the rules, what a room must do
ROOMS.md             the detailed level sheet, one entry per room
TECH.md              architecture, build commands, why the code looks like this
AUDIO.md             the sound list and where each one fires
SUBMISSION.md        itch checklist + page copy
README.md            The front door for voters

index.html           dev entry — loads the modules in order
src/data/tuning.js   EVERY number
src/data/levels.js   EVERY room
src/data/strings.js  ALL player-facing text
src/core/state.js    the single mutable world object
src/engine/          input, audio, fx, particles, camera, render, util
src/game/            collision, player, capsfront, rooms, doors, flow
src/main.js          boot + loop
build.mjs            → dist/index.html
serve.mjs            → http://127.0.0.1:8080
tools/headless.mjs   the bot that proves the game is completable
```

---

## Current state of the build (2026-11-26)

Seven rooms ship. The plan above this point describes a ten-level game that no longer exists; the table below is the game.

| # | room | teaches | front | verified |
|---|---|---|---|---|
| 1 | the first line | gap, step, cracked line, drop through | none | bot |
| 2 | the margin | second spring, switch, bridge, 3-row ledge | 125 | bot |
| 3 | the ascent | one-row steps with holes | 140 | bot |
| 4 | the widower | two shafts, cracked descent floor | 50 | **hand only** |
| 5 | the grotesque | patrols, block, chasm, no ink | 135 | bot |
| 6 | the return | loop, breakable floor, upright bridge | 70 | **hand only** |
| 7 | MAJUSCULE | the boss | none | **hand only** |

**Systems that did not exist when this plan was written:** ink (drops, dispensers, spilled ink that falls, settles and fades), enemies, the boss (tracking, telegraph, slam, bounce, penalty, phase-two summon, break-up ending), the boss intro scene, a main menu with a story screen, About, and continue-from-save, and synthesised boss audio.

**Known gaps:** three of seven rooms have no automated cover. Rooms 04, 06 and 07 have never been played to completion by a human except the boss, which was played once and found easy — before the arena shrank and gained a third creature.

**Not started:** the procedural generator, the `ink` pickup variants beyond the dispenser, and the effects pass (transform smear, paper tear, front heat, landing dust).
