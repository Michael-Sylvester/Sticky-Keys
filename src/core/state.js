/* ============================================================================
   STATE — one mutable world object. Everything reads and writes LC.S.
   Deliberately global: a jam game does not need an ECS.
   ========================================================================= */
(function (LC) {
  'use strict';

  LC.S = {
    mode: 'play',        // play | dead | win | done | title
    roomIndex: 0,
    room: null,          // the level definition currently loaded
    grid: null,          // 2D Uint8Array: 0 empty, 1 solid, 2 cracked
    roomW: 0,            // width in tiles

    p: null,             // player
    f: null,             // caps front (null if this room has none)

    cam: { x: 0, y: 0 },
    doors: [],            // switches and the terrain they change
    enemies: [],          // patrols for the current room
    ink: [],              // drops that refill the meter
    dispensers: [],       // boxes that spit a drop every few seconds
    boss: null,           // the Majuscule, in its own room
    introT: 0,            // the squash played before a boss room
    introSkip: false,
    particles: [],
    shakeT: 0,
    shakeMag: 0,
    bannerT: 0,

    stateT: 0,
    msg: '',
    time: 0,
    frames: 0
  };
})(window.LC = window.LC || {});
