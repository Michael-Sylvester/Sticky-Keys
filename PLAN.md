# STICKY KEYS — Build Plan

> **This is the only document you need to read every day.**
> It holds: where you are, what's left, every open decision and its options, and the cut order.
> Update §3 (Status) and §4 (Decision log) at the end of every work session.

| | |
|---|---|
| **Jam** | Game Off 2026 — theme: **SHIFT** |
| **Hard deadline** | **Dec 1, 2026, 13:37 PST (21:37 UTC)** |
| **Self-imposed deadline** | **Nov 27, 2026** — submit a week early, patch after |
| **Today** | Nov 4, 2026 |
| **Days of work left** | 23 |
| **Engine** | Vanilla JavaScript + Canvas, no dependencies |
| **Ship artifact** | `dist/index.html` (single file, uploaded to itch.io) |
| **Source** | Public GitHub repo (required by the jam) |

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
- **Mid session:** if you find yourself wondering "should I do X?" — it's in §4. If it isn't, add it, decide it, move on.
- **End of session:** tick what you finished, update the date in §3, and write one line in the session log.
- **Panic:** go to §11.

---

## §3 — STATUS (update every session)

### What exists and is verified

- [x] Playable prototype: 5 rooms, player state machine, caps front, HUD, particles, camera, screen shake
- [x] Headless test harness that plays the game with a bot — **all 5 rooms completable**
- [x] Zero-dependency build (`node build.mjs` → `dist/index.html`, 46 KB)
- [x] Zero-dependency dev server (`node serve.mjs`)
- [x] Source split into 17 modules; all numbers live in `src/data/tuning.js`
- [x] All content lives in `src/data/levels.js` — a room is data, not code
- [x] `?room=N` URL parameter to jump to any room
- [x] Live tuning: `[` and `]` change the caps speed while playing

### What does not exist yet

- [ ] Git repository initialised + first commit pushed  ← **do this first, today**
- [ ] Ceiling switch mechanic (the third reason to be capital) — see D5
- [ ] Rooms 6–12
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
| | | |
| | | |

---

## §4 — OPEN DECISIONS

Legend: ✅ = decided (and already built), ⬜ = open, ❌ = rejected.

Two columns matter most: **Blocks** (what you cannot start until this is decided) and **By** (the date you must stop thinking about it).

### A. Core mechanic

| ID | Decision | Options | Recommendation | Blocks | By |
|---|---|---|---|---|---|
| **D1** | ✅ Front: chase or tick? | Chase (a moving wall) vs Tick (a line capitalises every N seconds, no wall) | **Chase** — it's the identity. A tick version is a puzzle game with no fear | — | decided |
| **D2** | ⬜ Does the front accelerate while *you* are capital? | No (meter only) / Yes, +40% speed while capital | **Try YES.** It makes the penalty diegetic and may let you delete the meter entirely. A/B it for one session | Rooms 6+ balance | Nov 12 |
| **D3** | ⬜ What is LOCK, exactly? | Instant death / 0.4 s of watching yourself turn to stone, then death / survivable if someone frees you | **0.4 s freeze then death.** The moment is the point | Nothing | Nov 14 |
| **D4** | ✅ Air spring? | None / one per airtime / unlimited | **One per airtime.** It is the skill ceiling | — | decided |
| **D5** | ⬜ **Third use for capital** (critical — you currently have one) | (a) ceiling switch only a tall body reaches, (b) block the front for 1 s with your own bar, (c) bridge a gap by lying down as a capital | **Do (a) first** — 30 minutes, unlocks a whole puzzle family. Add (b) if rooms feel samey | Rooms 6+ | Nov 10 |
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
| **D14** | ⬜ Which font, and its licence | System serif (free, safe) / a bundled OFL face | **Bundle one OFL font, ship the licence file.** Check it before you fall in love with it | Everything visual | Nov 12 |
| **D15** | ✅ Palette | — | **Five colours, no sixth.** Locked in `tuning.js` | — | decided |
| **D16** | ✅ Camera / zoom | — | **1.35×, player at 72% height.** Readable, and blank page above reads as sky | — | decided |
| **D17** | ⬜ Audio: samples or synthesis? | Synthesised (now) / recorded typewriter + paper | **Samples.** The whole game is "a machine"; a machine needs a mechanism sound. Highest value-per-hour in the project | Final feel pass | Nov 18 |
| **D18** | ⬜ Mobile / touch? | No / two-button touch fallback | **No.** Say "keyboard only" on the itch page | Itch page | Nov 20 |

### D. Production

| ID | Decision | Options | Recommendation | Blocks | By |
|---|---|---|---|---|---|
| **D19** | ✅ Tooling | Bundler + npm / zero-dependency namespace scripts | **Zero deps.** `node build.mjs`, `node serve.mjs`. Nothing to install, ever breaks | — | decided |
| **D20** | ✅ Ship format | Web build / desktop download | **HTML5 on itch.** Maximises plays, which maximises votes | — | decided |
| **D21** | ⬜ Repo licence + credits | MIT / none | **MIT.** Also: credit every audio sample and font | Submission | Nov 26 |
| **D22** | ✅ Game name | sticky keys / minuscule / escapement / small print | **STICKY KEYS.** Memorable, funny, and Windows shows the player the title for us ~90 s in. Hero: *minuscule*. Boss: *the Majuscule* | — | decided |

### Decision log

Record the moment you choose, so future-you doesn't re-litigate:

| Date | ID | Chose | Why |
|---|---|---|---|
| Nov 4 | D1, D4, D7, D15, D16, D19, D20 | as recommended | already built and verified |
| Nov 4 | D22 | **STICKY KEYS** | memorable + the OS does the marketing. Characters: minuscule / Majuscule |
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
| 2 | the tight leading | tunnels force lowercase; the front exists | 105 | tunnel | 25 s | ✅ built | no |
| 3 | the cracked line | land heavy *while* capital | 110 | cracked floor | 25 s | ✅ built | no |
| 4 | the carriage return | climb upward under pressure; use the pause | 145 | blind jumps | 30 s | ✅ built | no |
| 5 | the margin | everything at once, fast | 160 | — | 30 s | ✅ built | no |
| 6 | the switch | capital reaches ceiling switches | 110 | **ceiling switch** | 30 s | ⬜ stub | no |
| 7 | the low road | long tunnel — stay small for a long time | 125 | — | 30 s | ⬜ stub | no |
| 8 | the widower | tunnel + cracked floor in one route | 130 | combo | 35 s | ⬜ stub | no |
| 9 | the beam | narrow ledges: capital is too slow to land the jump | 135 | **speed matters** | 30 s | ⬜ stub | yes |
| 10 | the return | shorter pauses: the front barely rests | 140 | tight rhythm | 35 s | ⬜ stub | no |
| 11 | the bell | timing room, front pulses on a beat | 145 | rhythm | 30 s | ⬜ stub | yes |
| 12 | the last line | gauntlet, everything | 165 | — | 45 s | ⬜ stub | no |
| **B** | **MAJUSCULE** | the key itself slams down and capitalises swathes | timer | **boss** | 60 s | ⬜ stub | yes |

If you fall behind: cut 9, 11, B in that order. The game is complete at 10 rooms.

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

**After every change:** `node build.mjs && node tools/headless.mjs` — if a room becomes unwinnable, the bot will tell you.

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

## §11 — Panic mode (read only if you're behind)

Cut in this exact order. Stop at the first thing that saves you.

1. **Cut rooms 9, 11, and the boss.** Ship 10 rooms. Nobody notices.
2. **Cut the boss.** Ship 10 rooms and end on "the last line".
3. **Cut the end screen.** End on the last room's win overlay.
4. **Cut audio.** The game still reads without it.
5. **Ship the current 5 rooms as a "demo".** Five good rooms with a proper title screen and a "thanks for playing" card is a *better* entry than fifteen broken ones. Jammers vote on whether the thing works.

**Never cut:** the shift feel, the front, the title screen, the itch page.

---

## §12 — File map

```
PLAN.md              ← you are here. The only doc you read daily
DESIGN.md            the pitch, the rules, what a room must do
ROOMS.md             the detailed level sheet, one entry per room
TECH.md              architecture, build commands, why the code looks like this
AUDIO.md             the sound list and where each one fires
SUBMISSION.md        itch checklist + page copy
README.md            the front door for voters and future-you

index.html           dev entry — loads the modules in order
src/data/tuning.js   EVERY number
src/data/levels.js   EVERY room
src/data/strings.js  ALL player-facing text
src/core/state.js    the single mutable world object
src/engine/          input, audio, fx, particles, camera, render, util
src/game/            collision, player, capsfront, rooms, flow
src/main.js          boot + loop
build.mjs            → dist/index.html
serve.mjs            → http://127.0.0.1:8080
tools/headless.mjs   the bot that proves the game is completable
```
