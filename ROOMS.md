# STICKY KEYS — Room specification

The game is this table. Everything else is scaffolding.

**Status:** ✅ built and verified · 🟡 drafted in `levels.js` but unverified · ⬜ stub, not built

**Cast:** the player is **minuscule**. The villain is **the Majuscule**, represented in play by the retyping front and, at the end, by the boss.

---

## Specifying a room

All six fields are filled in before any code is written. Level design on paper is considerably cheaper than level design in the editor.

```
### 07 — "the widower"
teaches:  tunnel forces lowercase, then a cracked line needs capital
front:    130 px/s, 1.8 move / 0.9 pause
new toy:  —
layout:   floor row 15 (x2-30) — tunnel rows 6-13 at x12-22 — drop to row 17 (x2-54)
route:    run right small through tunnel, hold Shift while falling onto the cracked line
target:   ~30 s
```

**Geometry vocabulary**, with `TILE = 32`:

| Requirement | Construction |
|---|---|
| A 1-tile tunnel (lowercase only) | Ceiling block from `row-2` upwards |
| A 2-tile step (one spring) | Platform 2 rows higher |
| A long jump (spring plus air spring) | 4 tiles across, 3 tiles up |
| An unclimbable wall | Block from row 6 down to the floor row minus one |
| A trapdoor | `kind:'cracked'` on a platform segment |

**Rules of thumb**

- Gaps of 3 empty tiles are comfortable; 4 is demanding; 5 requires both springs.
- Never place a ceiling where the player must stand and also be capital.
- Front speed runs from 105 to 165 px/s. Above 165 the chase becomes a wall.
- Give at least 300 px of runway before the first obstacle.

---

## Built

### 01 — "the first line" ✅
**Teaches:** Shift is the jump. A 3-tile gap, then a 2-tile step.
**Front:** none.
**Layout:** row 15 (x2–18) · gap · row 15 (x22–30) · row 13 (x33–49).
**Target:** 15 s. **Cut:** never; this is the tutorial.

### 02 — "the tight leading" ✅
**Teaches:** tunnels force lowercase; the front exists and pauses.
**Front:** 105 px/s, 1.8 move / 0.9 pause.
**Layout:** floor row 15 (x2–54), wall rows 6–13 at x14–26 and x34–42, each with a 1-tile tunnel beneath.
**Target:** 25 s. **Cut:** never.

### 03 — "the cracked line" ✅
**Teaches:** capital is heavy. Shift is held through the landing to shatter a line.
**Front:** 110 px/s, 2.0 / 1.0.
**Layout:** row 11 (x2–16) → row 12 (x16–21) → cracked (x22–28) → row 12 (x29–34), floor row 16 (x2–54).
**Target:** 25 s. **Cut:** never.

### 04 — "the carriage return" ✅
**Teaches:** climbing under pressure, and using the pause as a thinking window.
**Front:** 145 px/s, 1.5 / 0.7.
**Layout:** staircase at rows 15 → 13 → 11 → 9, each 3 tiles across and 2 tiles up.
**Target:** 30 s. **Cut:** never.

### 05 — "the margin" ✅
**Teaches:** everything at once, at speed.
**Front:** 160 px/s, 1.4 / 0.6.
**Layout:** floor row 15 (x2–30) with a tunnel at x12–22 · row 13 (x33–44) · row 11 (x47–62).
**Target:** 30 s. **Cut:** never.

---

## Outstanding

### 06 — "the switch" ✅
**Teaches:** capital reaches a switch that lowercase cannot.
**Front:** 110 px/s, 1.9 / 1.0.
**New mechanic:** tile 3 is a switch, a non-solid trigger that fires on contact with a capital body. Firing clears one run of tiles and fills another.
**Requires:** none. Built.
**Layout:** floor row 15 (x2–20) · chasm (x21–27) · floor row 15 (x28–46). A standing line of type at x21, rows 6–14, closes the only route. The switch hangs at (16, 13), in the open, reachable only by holding Shift beneath it. Pressing drops the line flat across the chasm, filling row 15 from x21 to x27. A block at rows 6–13 (x31–33) forces lowercase before the goal.
**Target:** 30 s. **Cut:** no.

### 07 — "the low road" ⬜
**Teaches:** a sustained tunnel. Lowercase is required for a long stretch and height is unavailable throughout.
**Front:** 125 px/s, 1.8 / 0.8.
**Layout:** floor row 15 for 40 tiles, ceiling at row 13 across most of it. Two openings lead upwards and both are dead ends.
**Target:** 30 s. **Cut:** no.

### 08 — "the widower" ⬜
**Teaches:** tunnel and cracked line in one route, which forces the two verbs into sequence.
**Front:** 130 px/s, 1.8 / 0.9.
**Layout:** a tunnel opening onto a drop, with cracked flooring above a lower route.
**Target:** 35 s. **Cut:** no.

### 09 — "the beam" ⬜
**Teaches:** capital is slow. Some jumps are only landable at lowercase running speed.
**Front:** 135 px/s, 1.7 / 0.8.
**Layout:** narrow ledges with 4-tile gaps that require `RUN_SMALL`.
**Target:** 30 s. **Cut:** yes, and first.

### 10 — "the return" ⬜
**Teaches:** shorter rests. The front barely pauses, which sets a rhythm.
**Front:** 140 px/s, 1.4 / 0.5.
**Layout:** two tunnels and a switch, with generous runway.
**Target:** 35 s. **Cut:** no.

### 11 — "the bell" ⬜
**Teaches:** timing. The front pulses on a musical beat.
**Front:** 145 px/s, 1.2 / 0.6.
**Target:** 30 s. **Cut:** yes.

### 12 — "the last line" ⬜
**Teaches:** nothing new. Everything, fast, one final time.
**Front:** 165 px/s, 1.4 / 0.6.
**Target:** 45 s. **Cut:** no.

### B — "MAJUSCULE" ⬜
**Teaches:** the antagonist itself. A large red key slams down on a timer; each slam capitalises a swathe of the page and shakes the screen.
**Implementation:** the front is reused, but its x position is driven by a slam timer rather than a speed. Two phases: slam, retype a band, repeat faster.
**Target:** 60 s. **Cut:** yes, after rooms 9 and 11.

---

## Cut order

If the schedule slips, remove rooms in this order: **11, 9, B, 12**. The game is complete at ten rooms plus the end screen.
