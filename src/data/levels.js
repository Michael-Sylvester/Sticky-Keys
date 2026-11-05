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
   lowercase fits). A step of 2 rows = reachable with one spring.
   ------------------------------------------------------------------------
     doors  : optional. switches and the terrain each one changes.
              { sw:{x,y}, clear:[run...], fill:[run...] }
              Fires when a CAPITAL body overlaps the switch tile, which is a
              non-solid trigger. clear removes tiles, fill adds solid ones.
   ========================================================================= */
(function (LC) {
  'use strict';

  LC.Levels = [

    {
      name: 'i.  the first line',
      w: 52, start: { tx: 6, row: 15 }, goal: { tx: 47, row: 13 }, front: null,
      note: 'Shift is your jump. A 3-tile gap, then a 2-tile step.',
      plats: [
        { row: 15, x0: 2,  x1: 18 },
        { row: 15, x0: 22, x1: 30 },
        { row: 13, x0: 33, x1: 49 }
      ]
    },

    {
      name: 'ii.  the tight leading',
      w: 56, start: { tx: 4, row: 15 }, goal: { tx: 51, row: 15 },
      front: { speed: 105, moveDur: 1.8, pauseDur: 0.9 },
      note: 'Two tunnels force lowercase. The front is introduced while you are stuck slow.',
      plats: [
        { row: 15, x0: 2, x1: 54 },
        { row: 6, row2: 13, x0: 14, x1: 26 },
        { row: 6, row2: 13, x0: 34, x1: 42 }
      ]
    },

    {
      name: 'iii.  the cracked line',
      w: 56, start: { tx: 8, row: 11 }, goal: { tx: 44, row: 16 },
      front: { speed: 110, moveDur: 2.0, pauseDur: 1.0 },
      note: 'Capital is heavy. Hold Shift THROUGH the landing to shatter the line and drop.',
      plats: [
        { row: 11, x0: 2,  x1: 16 },
        { row: 12, x0: 16, x1: 21 },
        { row: 12, x0: 22, x1: 28, kind: 'cracked' },
        { row: 12, x0: 29, x1: 34 },
        { row: 16, x0: 2,  x1: 54 }
      ]
    },

    {
      name: 'iv.  the carriage return',
      w: 60, start: { tx: 4, row: 15 }, goal: { tx: 54, row: 9 },
      front: { speed: 145, moveDur: 1.5, pauseDur: 0.7 },
      note: 'Three blind jumps upward while the front closes. Teaches the pause window.',
      plats: [
        { row: 15, x0: 2,  x1: 16 },
        { row: 13, x0: 19, x1: 32 },
        { row: 11, x0: 35, x1: 46 },
        { row: 9,  x0: 49, x1: 58 }
      ]
    },

    {
      name: 'v.  the margin',
      w: 64, start: { tx: 3, row: 15 }, goal: { tx: 58, row: 11 },
      front: { speed: 160, moveDur: 1.4, pauseDur: 0.6 },
      note: 'Tunnel, then sprint, then climb. Everything at once, fast.',
      plats: [
        { row: 15, x0: 2,  x1: 30 },
        { row: 6,  row2: 13, x0: 12, x1: 22 },
        { row: 13, x0: 33, x1: 44 },
        { row: 11, x0: 47, x1: 62 }
      ]
    },

    {
      name: 'vi.  the switch',
      w: 50, start: { tx: 4, row: 15 }, goal: { tx: 43, row: 15 },
      front: { speed: 110, moveDur: 1.9, pauseDur: 1.0 },
      note: 'Capital reaches a switch that lowercase cannot. The standing line falls into the chasm.',
      plats: [
        { row: 15, x0: 2,  x1: 20 },
        { row: 15, x0: 28, x1: 46 },
        { row: 6,  row2: 13, x0: 31, x1: 33 },
        { row: 6,  row2: 14, x0: 21, x1: 21 }    // the standing line, closed at load
      ],
      doors: [
        {
          sw: { x: 16, y: 13 },
          clear: [ { row: 6, row2: 14, x0: 21, x1: 21 } ],
          fill:  [ { row: 15, x0: 21, x1: 27 } ]
        }
      ]
    },

    /* ---- rooms 7-12 are stubs in ROOMS.md. Add them here as they are built.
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
