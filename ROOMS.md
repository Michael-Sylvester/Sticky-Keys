# STICKY KEYS — Room specification

The game is this table. Everything else is scaffolding.

**Status:** ✅ built and verified · 🟡 drafted in `levels.js` but unverified · ⬜ stub, not built · ❌ cut

**Cast:** the player is **minuscule**. The villain is **the Majuscule**, represented in play by the retyping front and, at the end, by the boss.

---

## The constraint that shapes every room

**Lowercase is free.** Standing still in lowercase costs nothing, so a room that merely forces the player to be small is not a room — the player complies and nothing happens. Anything built on "stay small for a long time" is inert.

Every room must therefore be about one of four things:

- **height** — a route that only exists above you,
- **weight** — something that only breaks or presses under a capital body,
- **time** — the front, and how long your route takes,
- **avoidance** — a moving thing that punishes the wrong moment.

This is why the old room 02 ("the tight leading", two long tunnels) was cut.

---

## Level structure

A **room** is one screen, 5–15 seconds, instant restart on death. That has not changed.

A **level** is one or more rooms run back to back.

| Levels | Shape |
|---|---|
| 1–8 | one room each. Each introduces exactly one idea. |
| 9 | **three rooms.** The dress rehearsal: no new mechanics, three ideas combined, and the first level that chains. |
| 10 | the boss. |
| 11+ | generated levels, each a chain of 4–8 rooms. |

**Death restarts the current room, never the level.** A level ends with a checkpoint. This is the only reason 60–120 second levels are tolerable: a mistake costs 10 seconds, not 90.

Level 9 is deliberately the first chained level. The reasoning:

- The boss should feel like a climax, and a climax needs a run-up.
- Chaining is a *structural* difficulty step. Introducing it at level 11 alongside a new generator would stack two unfamiliar things at once.
- It costs nothing: level 9 is existing verbs recombined, not new content.
- It exercises the chapter plumbing before the generator depends on it.

Level 9 must not be the longest or hardest level. Three short rooms, one combination each.

---

## Specifying a room

```
### <n> — "<name>"
teaches:  <one idea>
front:    <speed> px/s, <move> move / <pause> pause
new toy:  <mechanic or —>
layout:   <runs of tiles, left to right>
route:    <what the player actually does>
hint:     <the line shown on screen until the room is finished>
ink:      <pickups, or —>
target:   ~<n> s
```

### Room fields added for the tutorial pass

**`hint`** — a string. Rendered from the moment the room loads until the room is completed, not for a fixed 2.2 seconds. A new mechanic is explained for as long as the player is still learning it, and it disappears the moment they have done it.

**`ink`** — an array of pickups. Two kinds:

```
ink: [ { tx: 14, row: 15, kind: 'ground' },   // sits on the line; walk over it
       { tx: 22, row: 13, kind: 'air'    } ]  // floats above the line; spring to it
```

Ink is a room *tag*, not a global rule. Include it when the route is long enough that the meter becomes the limit, or when the room contains a hold-caps challenge:

- a hold of 3 s costs 114 meter at 38/s, so a hold challenge needs at least one pickup mid-route even in a short room;
- a route with no holds needs pickups past roughly 40 seconds of continuous play.

**`enemy`** — a patrol, for rooms that use one:

```
enemy: { from: 20, to: 26, row: 15, speed: 60 }
```

The enemy walks between two tiles on a given row. Contact kills. Drawn as a capital glyph in a blackletter face, larger and heavier than the player, so it reads as *a capital that has become a creature*. If the line it patrols is `cracked` and is broken, the enemy falls with it.

---

## Geometry vocabulary

`TILE = 32`.

| Requirement | Construction |
|---|---|
| A one-row step (one spring) | Platform 1 row higher |
| A double jump | A 3-row rise, or a 7-tile gap — needs both springs |
| An impassable wall | Block from row 4 down to the floor row minus one |
| A trapdoor | `kind:'cracked'` on a platform segment |
| A 1-tile tunnel | Ceiling block from `row-2` upwards — **decoration, not a constraint** |
| A patrol lane | A flat run of 6–8 tiles at the enemy's row |

## Rules of thumb

- Gaps of 3 empty tiles are comfortable; 4 is demanding; 5 requires both springs.
- A wall must reach row 4 or the player clears it with a spring plus an air spring.
- Measured, holding Shift throughout: one spring peaks at about 88 px and travels about 119 px; two springs peak at about 138 px and travel about 183 px. Releasing Shift travels further (300 px/s instead of 200).
- Size every gap and every rise at 80–90% of those numbers, never 100%. A jump that needs everything a player has is a jump most players miss.
- Front speed runs from 100 to 165 px/s. Above 165 the chase becomes a wall.
- Give at least 300 px of runway before the first obstacle.
- A room's goal must be unreachable without using the verb the room teaches.

---

## About the pause

The front sweeps for `moveDur` seconds, rests at a carriage return for `pauseDur`, then sweeps again. The rest is visible (the red edge dims) and audible (a bell when it resumes).

**The rest is not a thinking window.** Rooms are linear execution tests — one route, one timing — so there is nothing to decide during one. An earlier draft of this document called it a thinking window; that was wrong and is now removed.

The rest does have one legitimate job: **as a timing gate.** If the sweep is fast enough, the only viable play is to move while it is stopped. That is room 9a's entire lesson, and it is the only room that should depend on the pause.

Everywhere else the pause is rhythm and readability, not a mechanic.

---

## The rooms

Seven rooms. Six teach, the seventh is the boss.

### 01 — "the first line" ✅
**Teaches:** spring a gap · take a step up · walk a cracked line · break it to drop through. Four ideas in one room.

**Front:** none. Nothing chases the first page.
**Layout:** floor row 15 x2–14 · gap x15–17 · floor x18–27 · step up to row 14 x30–34 · **cracked line** row 14 x35–48 · wall at x49, rows 10–14 · floor below, row 16 x30–58 · margin at (54, 16).
**Ink:** one drop, at (32, 14) on the step before the line. Enough to break it, nothing spare.
**Hint:** `hold SHIFT as you land — capital is heavy enough to break a line`

**Why the line is fourteen tiles long:** a jump off the step carries about five, so there is nowhere to land except on the line. The player is always standing on the thing they have to break, and no route walks around it. An earlier version had a short crack and a dead-end stub past it: the player flew over the crack, hit the wall, and never came back.

**History:** absorbed what were rooms 02 ("the cracked line") and 03 ("the carriage return").

### 02 — "the margin" ✅
**Teaches:** the second spring, twice, in two directions — and the switch that makes a bridge.

**Front:** 125 px/s, 1.7 / 0.9.
**Layout:** floor row 15 x2–16 · **seven tiles of nothing** · floor x24–33 · switch at (29, 13) · standing line at x34 · floor x42–48 · margin ledge row 12 x51–62, goal at (58, 12).
**Ink:** one drop at (32, 15), just past the switch, so the switch must be reached before the bar can be topped up.

**Why the gap is seven tiles:** a single spring carries about five at running speed. Seven is beyond one and inside two, so the air spring is not optional.
**Why the switch bridges something else:** it clears the line at x34 and fills the chasm beyond it, several seconds after the gap. The two lessons are separated so neither can be skipped by accident.
**Why the switch is in the air:** at (29, 13) it is two rows above the floor, out of reach of a 26 px body and inside the reach of a 62 px one. Getting to it costs ink.

**History:** absorbed what were rooms 04 ("the margin") and 05 ("the switch").

### 03 — "the ascent" ✅
**Teaches:** a flight of one-row steps, with a hole every third step.

**Front:** 140 px/s, 1.5 / 0.7.
**Layout:** a staircase from row 15 up to row 6 at x2–52, with gaps at x14–15 and x25–26. Margin at (46, 6).
**Ink:** auto-placed, four drops.

**Why holes instead of a clean staircase:** the climb alone is a rhythm; the holes make each step a decision rather than a repeated input.

### 04 — "the widower" ✅ (hand-verified)
**Teaches:** the cost of vertical travel across two shafts.

**Front:** 50 px/s, 2.2 / 1.4.
**Layout:** floor row 15 x2–26 · **shaft one**, interior x20–26, walled at x19 and by the barrier at x27–28, ledges at rows 13 (x24–26), 11 (x20–22), 9 (x24–26) · **top ledge** row 7, x27–28 · **shaft two**, interior x29–35, ledges at row 9 (x28–31), 11 (x33–35), 13 (x29–31, **cracked**) · wall over the descent at x36, rows 1–12 · floor row 15 x29–60 · margin at (44, 15).
**Ink:** two drops only — (24, 15) at the foot of the climb and (27, 7) on the top ledge. One top-up per shaft and nowhere else.

**Why the climb runs right, left, right:** the last ledge must sit one tile from the top ledge, because a two-row spring carries about four. Ending on the left would put five tiles between them.
**Why the descent floor is cracked:** landing on it in capitals drops the body past the last ledge to the floor. A shortcut down that costs weight.
**Why the wall over the descent reaches the ceiling:** a double spring lifts about 150 px, enough to clear anything stopping at row 2.

**Test status: `botSkip`.** The bot cannot climb an alternating shaft. **Never played by a human.**

### 05 — "the grotesque" ✅
**Teaches:** a capital that has become a creature. Contact kills while lowercase; contact while capital bounces it and costs it nothing.

**Front:** 135 px/s, 1.7 / 0.8.
**Layout:** floor row 15 x2–40 · patrol `M` at x24–30 · block at x31–33, rows 6–13 · standing line at x41 · chasm x41–47 · floor x48–58 · margin at (55, 15). Switch at (18, 13).
**Ink:** none. The room is deliberately dry — the fight here is about position, not resources.

**The bounce:** touching a grotesque while capital throws the body up and away at 800 px/s, about 350 px, with 0.18 s of no steering. The bar loses 24 points of capacity for the rest of the room attempt, never below 40. A bounce can throw the player back into the front.
**Why the creature is jumped, not walked past:** a patrol sweeping the full width of a walkable corridor cannot be passed at all. It is 46 px tall and a spring clears 93.

### 06 — "the return" ✅ (hand-verified)
**Teaches:** a loop. The floor above the switch is the way in, not the way on.

**Front:** 70 px/s, 1.6 / 0.9.
**Layout:** entrance floor row 15 x2–20 · staircase x22–38 across rows 14–11 · **upper floor** row 10: solid x38–39, **cracked x40–44**, solid x45–54 · **upright bridge** at x55, rows 4–9 · far floor row 10 x62–70, margin at (68, 10) · **shelf** row 13 x38–46 under the break · way back up at rows 12–11, x46–54.
**Switch:** (42, 12), on the shelf. It clears the upright and fills row 10 x55–61, so the bridge falls flat across the gap.
**Enemies:** `D` at x25–29 row 13 (staircase), `Q` at x39–44 row 13 (shelf).
**Ink:** two drops — (18, 15) and (28, 13) — plus an **ink box** at (52, 10) on the upper floor.

**Why the bridge stands upright:** walking right is stopped dead by a visible vertical bar. Pressing the switch drops it flat. A bridge that simply appears gives the player nothing to read.
**Why only the middle of the floor breaks:** an earlier version made the whole upper floor breakable, which destroyed the route back to the bridge it raises.

**Test status: `botSkip`.** The loop and the standing bridge are beyond the bot. **Never played by a human.**

### 07 — "MAJUSCULE" ✅ (hand-verified)
**Teaches:** the antagonist. A red all-caps word in the air, with a life bar.

**Front:** none. The boss is the pressure, and there is no clock.
**Layout:** arena floor row 15 x2–48 · low lips at x2 and x48, row 14 · two platforms, row 13 x8–12 and x36–40 · no margin.
**Boss:** `CAPS`, 5 lives, phase two at 3. Hovers, tracks the player, telegraphs the landing column for 0.6 s, slams at 1500 px/s, stopping on the first solid tile in its column — which is what makes the platforms real cover.
**Contact resolution:** capital → the word recoils, loses a life, hangs 1.6 s longer, and the player is thrown clear. Small → 40 ink lost. Small at zero ink → death.
**Ink:** none placed. **Two ink boxes**, at (4, 15) and (42, 15), one at each end, each giving one drop every 6 s and holding one at a time. The boss spills two drops when bounced. Every drop in the room, from a box or a spill, lives 5 s and blinks for its last 3.
**Phase two:** at three lives it enters a 1.4 s **summon** — the word swells and burns — then three grotesques arrive: `Z` at x2–8, `K` at x20–26, `X` at x28–34.
**Intro:** a stranger (`a`) is squashed by the word before the player enters. 3.4 s, played at the middle of the arena, and **not skippable** — keys do nothing while it runs.
**Ending:** the word breaks into its separate letters, which drift down, shrink and fade; every grotesque lowercases and stops. After 3.2 s the game ends.

**Why the box moves:** a stationary box is a corner to camp in. An earlier version had loose ink on the floor as well, which removed the trip entirely.

**Test status: `botSkip`.** The bot cannot fight.

---

## Global rules

These apply to every room and section, and are checked when a room is built.

1. **The bar does not refill by itself.** `METER_REFILL` is 0. Ink is the only source. A spring costs `METER_PRESS` (8) flat, and holding capital costs 38 per second, so the bar is a consumable that the route has to keep topping up.
2. **Ink sits on the route, and there is little of it.** Rooms may declare `ink: [ { tx, row } ]`. An explicit list is used as given, and `ink: []` means no drops at all. Only a room that says nothing gets auto-placement: one drop every `INK_STEP` (10) tiles on the highest standable surface in the column, none within two tiles of the spawn, capped at `INK_MAX` (4) per screen and scaled by length.
3. **A spring is refused without ink.** At `METER_PRESS` or below the press does nothing and the bar plays the blocked cue. No ink means no jump.
4. **A switch fires on contact, in either form.** Reaching a switch is a separate question from touching one: a switch set two rows above the floor is out of reach for a 26 px body and inside the reach of a 62 px one, so the ink cost is paid by growing to make contact.
5. **A room may set `botSkip: true`.** Those rooms are hand-verified and the harness steps over them. Three of the seven currently are: 04, 06 and 07.

**Not yet applied — the next design pass:**
- every room or section should combine at least two mechanics;
- no level should be flat ground the whole way through any section.

## Repurposed

The following were rooms and are now **generator chunks** rather than levels:

- **"the bell"** — the front pulses on a beat. Chunk.
- **"the last line"** — the gauntlet idea. Absorbed into level 09c and reusable as a chunk.

---

## Cut order

The game is complete at seven rooms. If something must go before the deadline, the boss room (07) is the only cut that leaves a coherent game, and it would end on room 06. Everything else is load-bearing.

## After the jam

- Ink pickups (`ink`) and the enemy (`enemy`) are specified here but not built. Both are required before generated levels can use them.
- The hold-caps challenge is not yet possible: 100 meter at 38/s gives 2.6 s of continuous capital, and a 3 s hold would kill the player. It needs pickups, a slower drain, or both.
