/* ============================================================================
   LEVELS — the game content.

   Each room is data, not code. Field reference:

     name   : shown on the room banner
     w      : width in tiles
     start  : { tx, row }   player spawn tile + the row they stand on
     goal   : { tx, row }   the margin marker; touching it wins
     front  : null, or { speed, moveDur, pauseDur }
              speed    px/s while sweeping
              moveDur  seconds it sweeps before resting
              pauseDur seconds it rests at the carriage return
     plats  : array of platform runs
              { row, x0, x1 }                  a line of text
              { row, row2, x0, x1 }            a solid block (walls/ceilings)
              { row, x0, x1, kind:'cracked' }  shatters under a capital landing
     note   : what this room teaches. If you can't write one sentence, cut it.

   A "row" is the SURFACE the feet rest on: y = row * TILE.
   Clearance rule: a ceiling 2 rows above the floor = a 1-tile tunnel (only
   lowercase fits).
   ------------------------------------------------------------------------
     doors  : optional. switches and the terrain each one changes.
              { sw:{x,y}, clear:[run...], fill:[run...] }
              Fires when a CAPITAL body overlaps the switch tile, which is a
              non-solid trigger. clear removes tiles, fill adds solid ones.

   ROOM FIELDS FOR THE TUTORIAL PASS (specified in ROOMS.md, not yet built)
     hint   : a string, shown from the moment the room loads until it is
              completed. A new mechanic stays explained for the whole room,
              not for a fixed number of seconds.
     ink    : array of pickups. { tx, row, kind } where kind is 'ground'
              (sits on the line, walked over) or 'air' (floats above it,
              sprung to). Only on long routes and hold-caps rooms.
     enemy  : a patrol. { from, to, row, speed } — walks between two tile
              columns on that row. Contact kills. Falls with a cracked line
              it patrols.

   DESIGN RULES
   1. Lowercase is free. A room cannot be made interesting by forcing the
      player to stay small, so no room is built around that. Every room is
      about height, weight, or time.
   2. A one-row step is a single spring. Rooms 1-4 never ask for more than one
      row at a time. The double spring is introduced in room 5.
   3. A four-row climb needs both springs. Use it sparingly and on purpose.
   ========================================================================= */
(function (LC) {
  'use strict';

  LC.Levels = [

    /* ---- ROOM ONE now carries what rooms one, two and three taught, because
       those three lessons were each alone on a page and the pages were mostly
       empty. One room: spring a gap, take a step up, walk a cracked line that
       dead-ends, break it to drop through, and run the floor below to the
       margin — with the front closing the whole way. ------------------------ */
    {
      name: 'i.  the first line',
      w: 60, start: { tx: 3, row: 15 }, goal: { tx: 54, row: 16 },
      front: null,
      note: 'Spring the gap. Climb the step. The line above dead-ends: break it.',
      /* The first page is not chased. Nothing is behind the player yet, so the
         room is free to be about the line and nothing else. One drop of ink on
         the step: enough to break the line, nothing spare. */
      ink: [ { tx: 32, row: 14 } ],
      hint: 'hold SHIFT as you land — capital is heavy enough to break a line',
      plats: [
        /* the opening: three tiles of nothing, then the landing */
        { row: 15, x0: 2,  x1: 14 },
        { row: 15, x0: 18, x1: 27 },

        /* one step up */
        { row: 14, x0: 30, x1: 34 },

        /* The cracked line. It runs long enough that any jump off the step
           lands somewhere on it, so the player is always standing on the thing
           they have to break. */
        { row: 14, x0: 35, x1: 48, kind: 'cracked' },

        /* the wall at its far end, so the line cannot simply be walked past */
        { row: 10, row2: 14, x0: 49, x1: 49 },

        /* the floor below, out to the margin */
        { row: 16, x0: 30, x1: 58 }
      ]
    },

    /* ---- ROOM TWO carries what were rooms four and five: the wide gap that
       needs the second spring, then the switch that makes the bridge, then the
       climb that needs the second spring again. ------------------------- */
    {
      name: 'ii.  the margin',
      w: 64, start: { tx: 3, row: 15 }, goal: { tx: 58, row: 12 },
      front: { speed: 125, moveDur: 1.7, pauseDur: 0.9 },
      note: 'A gap too wide for one spring. A switch that makes the bridge. A ledge three rows up.',
      hint: 'one spring is not enough for the gap. press SHIFT again in the air',
      /* one drop, just past the switch: the switch has to be reached before the
         bar can be topped up, so the order cannot be cheated */
      ink: [ { tx: 32, row: 15 } ],
      plats: [
        { row: 15, x0: 2,  x1: 16 },

        /* seven tiles of nothing: a single spring carries five, so the second
           one has to be spent in the air */
        { row: 15, x0: 24, x1: 33 },

        /* the standing line that seals the far side */
        { row: 6,  row2: 14, x0: 34, x1: 34 },

        { row: 15, x0: 42, x1: 48 },

        /* three rows up and three tiles across: the second spring again, this
           time upward */
        { row: 12, x0: 51, x1: 62 }
      ],
      doors: [{
        sw: { x: 29, y: 13 },
        clear: [ { row: 6, row2: 14, x0: 34, x1: 34 } ],
        fill:  [ { row: 15, x0: 34, x1: 41 } ]
      }]
    },

    {
      name: 'iii.  the ascent',
      w: 52, start: { tx: 4, row: 15 }, goal: { tx: 46, row: 6 },
      front: { speed: 140, moveDur: 1.5, pauseDur: 0.7 },
      note: 'A flight of steps, one row at a time, with a hole every third step.',
      plats: [
        { row: 15, x0: 2,  x1: 8  },
        { row: 14, x0: 8,  x1: 11 },
        { row: 13, x0: 11, x1: 14 },
        /* hole across x14-15 */
        { row: 12, x0: 16, x1: 19 },
        { row: 11, x0: 19, x1: 22 },
        { row: 10, x0: 22, x1: 25 },
        /* hole across x25-26 */
        { row: 9,  x0: 27, x1: 30 },
        { row: 8,  x0: 30, x1: 33 },
        { row: 7,  x0: 33, x1: 36 },
        /* hole across x36 */
        { row: 6,  x0: 37, x1: 50 }
      ]
    },

    {
      name: 'iv.  the widower',
      w: 66, start: { tx: 4, row: 15 }, goal: { tx: 44, row: 15 },
      front: { speed: 50, moveDur: 2.2, pauseDur: 1.4 },
      note: 'Two shafts. Up the left, over the top, down the right.',
      /* Two drops only. The first sits at the foot of the climb, the second on
         the top ledge where the descent begins, so the bar is topped up once
         per shaft and nowhere else. */
      ink: [
        { tx: 24, row: 15 },
        { tx: 27, row: 7 }
      ],
      hint: 'up the left shaft, over the top, down the right',
      /* Hand-verified. The test bot cannot climb an alternating shaft, so it
         skips this room rather than reporting a false failure. */
      botSkip: true,
      plats: [
        /* ---- runway and the floor under the first shaft ---- */
        { row: 15, x0: 2,  x1: 26 },

        /* ---- SHAFT ONE: interior x20-26. Right, left, right. This is the
           shape that plays well; do not change the ledges. ---- */
        { row: 8,  row2: 12, x0: 19, x1: 19 },
        { row: 13, x0: 24, x1: 26 },
        { row: 11, x0: 20, x1: 22 },
        { row: 9,  x0: 24, x1: 26 },

        /* ---- the barrier ---- */
        { row: 8,  row2: 14, x0: 27, x1: 28 },

        /* ---- the top ledge: two tiles, sitting on the barrier. It does not
           reach over the second shaft, so the shaft is entered by walking off
           its right-hand edge. ---- */
        { row: 7,  x0: 27, x1: 28 },

        /* ---- SHAFT TWO: interior x29-35, the mirror of shaft one,
           left-right-left as it is descended. The first ledge starts at x28,
           directly under the top ledge's edge, so stepping off lands on it. ---- */
        { row: 9,  x0: 28, x1: 31 },
        { row: 11, x0: 33, x1: 35 },
        /* the floor of the descent is cracked: land on it in capitals and it
           gives way, dropping the body straight to the floor below */
        { row: 13, x0: 29, x1: 31, kind: 'cracked' },

        /* ---- the wall over the top of the descent shaft. It reaches the
           ceiling, so a jump from the top ledge cannot clear the shaft and
           land on the floor beyond it. ---- */
        { row: 1,  row2: 12, x0: 36, x1: 36 },

        /* ---- the floor out to the margin ---- */
        { row: 15, x0: 29, x1: 60 }
      ]
    },

    {
      name: 'v.  the grotesque',
      w: 60, start: { tx: 4, row: 15 }, goal: { tx: 55, row: 15 },
      front: { speed: 135, moveDur: 1.7, pauseDur: 0.8 },
      note: 'Something in the line is walking.',
      hint: 'small things are quick. wait for it to turn',
      ink: [],
      enemies: [
        { from: 24, to: 30, row: 15, speed: 55, glyph: 'M' },
        { from: 49, to: 53, row: 15, speed: 70, glyph: 'W' }
      ],
      plats: [
        /* the line, broken by a chasm at x41-47 */
        { row: 15, x0: 2,  x1: 40 },
        { row: 15, x0: 48, x1: 58 },

        /* A block whose underside leaves one row: capital does not fit, so the
           player has to be lowercase to pass. */
        { row: 6,  row2: 13, x0: 31, x1: 33 },

        /* the standing line that seals the chasm until the switch is pressed */
        { row: 6,  row2: 14, x0: 41, x1: 41 }
      ],
      doors: [{
        sw: { x: 18, y: 13 },
        clear: [ { row: 6, row2: 14, x0: 41, x1: 41 } ],
        fill:  [ { row: 15, x0: 41, x1: 47 } ]
      }]
    },

    /* ---- LEVEL 09: one continuous world, three stretches long ----------
       Written as `sections` so each stretch keeps its own comments and its
       own coordinates; the loader lays them end to end into a single grid.
       There are no checkpoints: a death restarts the whole level from the
       first tile. The front runs at the fastest of the three stretches for
       the entire length. Floors meet at the seams (each section ends at x59
       and the next begins at x0) so the joins are walkable. */

    /* ---- ROOM SIX: the mini maze. Up the staircase, break the floor, drop
       to the switch, cross the bridge it raises, reach the margin. The only
       way to the switch is through the breakable floor, so the room is a loop
       rather than a corridor. --------------------------------------------- */
    {
      name: 'vi.  the return',
      w: 72, start: { tx: 3, row: 15 }, goal: { tx: 68, row: 10 },
      front: { speed: 70, moveDur: 1.6, pauseDur: 0.9 },
      /* The loop, the standing bridge and the two tight patrols are more than
         the test bot can plan. Hand-verified. */
      botSkip: true,
      note: 'The floor above the switch is the way in, not the way on.',
      hint: 'break the floor above the switch. the bridge is past it',
      ink: [
        { tx: 18, row: 15 },
        { tx: 28, row: 13 }
      ],
      /* an ink box on the upper floor: it keeps the bar up while the player
         works out the timing, but waiting still costs ground to the front */
      dispensers: [
        { tx: 52, row: 10 }
      ],
      plats: [
        /* the entrance run */
        { row: 15, x0: 2,  x1: 20 },

        /* the staircase: short platforms, each a hop up and right */
        { row: 14, x0: 22, x1: 28 },
        { row: 13, x0: 24, x1: 30 },
        { row: 12, x0: 30, x1: 34 },
        { row: 11, x0: 34, x1: 38 },

        /* The upper floor. Only the stretch directly over the switch gives
           way: the rest has to survive, or breaking through would destroy the
           route back to the bridge the switch raises. */
        { row: 10, x0: 38, x1: 39 },
        { row: 10, x0: 40, x1: 44, kind: 'cracked' },
        { row: 10, x0: 45, x1: 54 },

        /* the shelf underneath: this is where the switch is reached, and the
           only way down to it is through the floor above */
        { row: 13, x0: 38, x1: 46 },

        /* the way back up, well clear of the breakable stretch */
        { row: 12, x0: 46, x1: 50 },
        { row: 11, x0: 48, x1: 54 },

        /* the bridge, standing upright across the way. The switch clears it and
           fills the floor of the crossing in its place. */
        { row: 4, row2: 9, x0: 55, x1: 55 },

        /* the far floor, with the margin. The gap between the two is what the
           switch bridges. */
        { row: 10, x0: 62, x1: 70 }
      ],
      doors: [{
        sw: { x: 42, y: 12 },
        /* The bridge stands upright across the way, from the floor at row 10
           up to row 4. Walking right is stopped dead by it. Pressing the
           switch drops it flat: the upright is cleared and the same column
           becomes the floor of the crossing. */
        clear: [ { row: 4, row2: 10, x0: 55, x1: 55 } ],
        fill:  [ { row: 10, x0: 55, x1: 61 } ]
      }],
      enemies: [
        { from: 25, to: 29, row: 13, speed: 60, glyph: 'D' },
        { from: 39, to: 44, row: 13, speed: 70, glyph: 'Q' }
      ]
    },

    /* ---- ROOM SEVEN: MAJUSCULE. One screen, no front, no clock. A red
       all-caps word floats above the arena, tracks the player, telegraphs a
       column and slams. Meeting it as a capital bounces it off and costs it a
       life; meeting it small costs 40 ink, and at zero that is the end. ----- */
    {
      name: 'vii.  MAJUSCULE',
      w: 50, start: { tx: 7, row: 15 },
      front: null,
      note: 'The page is being retyped by the thing that makes capitals.',
      hint: 'meet it as a capital and it bounces off. small letters just lose ink',
      boss: { word: 'CAPS', tx: 16, row: 8, lives: 5, phase2At: 3, intro: true },
      botSkip: true,
      plats: [
        /* the arena floor */
        { row: 15, x0: 2,  x1: 48 },

        /* low lips at both ends: a walk cannot take you off the page, a jump
           still can if that is what you want */
        { row: 14, x0: 2,  x1: 2  },
        { row: 14, x0: 48, x1: 48 },

        /* two small platforms to climb and hide beneath */
        { row: 13, x0: 8,  x1: 12 },
        { row: 13, x0: 36, x1: 40 }
      ],

      /* The only refill, and it will not stay put: every drop it gives sends
         it to the far side of the arena. There is no ink lying around, so
         crossing the room to refill is part of the fight. */
      ink: [],
      dispensers: [ { tx: 4, row: 15 }, { tx: 42, row: 15 } ],

      /* they arrive when the third hit lands */
      phase2Enemies: [
        { from: 2,  to: 8,  row: 15, speed: 60, glyph: 'Z' },
        { from: 20, to: 26, row: 15, speed: 70, glyph: 'K' },
        { from: 28, to: 34, row: 15, speed: 85, glyph: 'X' }
      ]
    },

    /* ---- rooms 8-12 are stubs in ROOMS.md. Add them here as they are built.
       Template:

    {
      name: 'vii.  <name>',
      w: 56, start: { tx: 4, row: 15 }, goal: { tx: 50, row: 15 },
      front: { speed: 120, moveDur: 1.8, pauseDur: 0.9 },
      note: '<the one idea>',
      plats: [ ]
    }
    ------------------------------------------------------------------------ */

  ];
})(window.LC = window.LC || {});
