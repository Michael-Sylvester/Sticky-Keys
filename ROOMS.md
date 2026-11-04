# ROOMS — the level sheet

The game *is* this table. Everything else is scaffolding.

**Status legend:** ✅ built & verified · 🟡 drafted in `levels.js` but unverified · ⬜ stub, not built

**Cast:** the player is **minuscule**. The villain is **the Majuscule** — the retyping, and the final boss.

---

## How to spec a room

Fill all six fields before writing any code. Level design on paper is 10× cheaper.

```
### 07 — "the widower"
teaches:  tunnel forces lowercase, then a cracked line needs capital
front:    130 px/s, 1.8 move / 0.9 pause
new toy:  —
layout:   floor row 15 (x2-30) — tunnel rows 6-13 at x12-22 — drop to row 17 (x2-54)
route:    run right small through tunnel, hold Shift while falling onto the cracked line
target:   ~30 s
gate:     none
```

**Geometry vocabulary** (with `TILE = 32`):

| Want | Do |
|---|---|
| A 1-tile tunnel (lowercase only) | ceiling block from `row-2` up |
| A 2-tile step (one spring) | platform 2 rows higher |
| A big jump (spring + air spring) | 4 tiles across, 3 tiles up |
| A wall you can't climb | block from row 6 down to the floor row − 1 |
| A trapdoor | `kind:'cracked'` on a platform segment |

**Rules of thumb:**
- Gaps of 3 empty tiles are comfortable; 4 is a stretch; 5 is a boss move.
- Never place a ceiling where the player must stand *and* be capital.
- The front gets 105–165 px/s. Above 165 it stops being a chase and becomes a wall.
- Give the player 300+ px of runway before the first obstacle.

---

## Built (verified by the headless bot)

### 01 — "the first line" ✅
**Teaches:** Shift is your jump. A 3-tile gap, then a 2-tile step.
**Front:** none.
**Layout:** row 15 (x2–18) · gap · row 15 (x22–30) · row 13 (x33–49).
**Target:** 15 s. **Cut:** never — it's the whole tutorial.

### 02 — "the tight leading" ✅
**Teaches:** tunnels force lowercase; the front exists and it pauses.
**Front:** 105 px/s, 1.8 move / 0.9 pause.
**Layout:** floor row 15 (x2–54), wall rows 6–13 at x14–26 and x34–42. A 1-tile tunnel beneath each.
**Target:** 25 s. **Cut:** never.

### 03 — "the cracked line" ✅
**Teaches:** capital is heavy — hold Shift *through* the landing to shatter a line.
**Front:** 110 px/s, 2.0 / 1.0.
**Layout:** row 11 (x2–16) → row 12 (x16–21) → cracked (x22–28) → row 12 (x29–34), floor row 16 (x2–54).
**Target:** 25 s. **Cut:** never.

### 04 — "the carriage return" ✅
**Teaches:** climbing under pressure; the pause is your thinking window.
**Front:** 145 px/s, 1.5 / 0.7.
**Layout:** staircase at rows 15 → 13 → 11 → 9, each 3 tiles across, 2 tiles up.
**Target:** 30 s. **Cut:** never.

### 05 — "the margin" ✅
**Teaches:** everything at once, fast.
**Front:** 160 px/s, 1.4 / 0.6.
**Layout:** floor row 15 (x2–30) with a tunnel at x12–22 · row 13 (x33–44) · row 11 (x47–62).
**Target:** 30 s. **Cut:** never.

---

## To build

### 06 — "the switch" ⬜
**Teaches:** the third use of capital — a ceiling switch only a tall body can press.
**Front:** 110 px/s, 1.9 / 1.0.
**New toy:** `switch` tile + `gate` tile (gate is solid until the switch is pressed).
**Requires:** D5a mechanic in code (~30 min).
**Layout:** a gate blocks the only route; the switch hangs at row 12 above a floor at row 15, out of reach of a small jump and out of reach of a spring unless you *hold*.
**Target:** 30 s. **Cut:** no.

### 07 — "the low road" ⬜
**Teaches:** a long tunnel — you must stay lowercase for a sustained stretch and cannot use height at all.
**Front:** 125 px/s, 1.8 / 0.8.
**Layout:** floor row 15 for 40 tiles with a ceiling at row 13 for most of it. Two small openings where you *could* go up, both leading to dead ends.
**Target:** 30 s. **Cut:** no.

### 08 — "the widower" ⬜
**Teaches:** tunnel, then cracked line, in one route — the two verbs must be sequenced.
**Front:** 130 px/s, 1.8 / 0.9.
**Layout:** tunnel to a drop onto cracked flooring above a lower route.
**Target:** 35 s. **Cut:** no.

### 09 — "the beam" ⬜
**Teaches:** capital is *slow* — some jumps can only be landed while small.
**Front:** 135 px/s, 1.7 / 0.8.
**Layout:** narrow ledges with 4-tile gaps that are only clearable at `RUN_SMALL`.
**Target:** 30 s. **Cut:** **yes** (first to go).

### 10 — "the return" ⬜
**Teaches:** shorter rests — the front barely pauses. Rhythm.
**Front:** 140 px/s, 1.4 / 0.5.
**Layout:** two tunnels and a switch, plenty of runway.
**Target:** 35 s. **Cut:** no.

### 11 — "the bell" ⬜
**Teaches:** timing — the front pulses on a musical beat.
**Front:** 145 px/s, 1.2 / 0.6.
**Target:** 30 s. **Cut:** **yes**.

### 12 — "the last line" ⬜
**Teaches:** nothing new. Everything, fast, one last time.
**Front:** 165 px/s, 1.4 / 0.6.
**Target:** 45 s. **Cut:** no.

### B — "MAJUSCULE" ⬜
**Teaches:** the antagonist. A giant red key slams down on a timer; each slam capitalises a swathe of the page and shakes the screen.
**Implementation:** reuse the front, but drive its x position from a slam timer instead of a speed. Two phases: slam → retype a band → repeat, faster.
**Target:** 60 s. **Cut:** yes (after 9 and 11).

---

## Cut order

If you are behind, remove rooms in this order: **11 → 9 → B → 12**. The game is complete at 10 rooms plus the end screen.
