/* ============================================================================
   TUNING — every number in the game lives here and nowhere else.
   If you want to change how the game feels, change it here, reload, repeat.
   ========================================================================= */
(function (LC) {
  'use strict';

  var T = {
    /* ---- viewport ------------------------------------------------------ */
    W: 960,
    H: 576,
    ZOOM: 1.35,          // world pixels -> screen pixels

    /* ---- grid ---------------------------------------------------------- */
    TILE: 32,
    ROWS: 18,

    /* ---- player body --------------------------------------------------- */
    P_W: 20,
    H_SMALL: 26,
    H_TALL: 62,

    /* ---- movement ------------------------------------------------------ */
    GRAV: 2200,
    RUN_SMALL: 300,
    RUN_TALL: 200,       // capital is slow. this is a design statement.
    ACCEL_GROUND: 2400,
    ACCEL_AIR: 1500,
    MAX_FALL: 1500,

    /* ---- the shift ----------------------------------------------------- */
    SPRING: -640,        // ground spring, ~93px of height
    AIR_SPRING: -500,    // one per airtime, ~57px
    AIR_SPRINGS: 1,

    /* ---- the meter ----------------------------------------------------- */
    METER_MAX: 100,
    METER_START: 100,
    METER_DRAIN: 38,     // per second while capital
    METER_REFILL: 26,    // per second while lowercase

    /* ---- impacts ------------------------------------------------------- */
    IMPACT_BREAK: 260,   // minimum fall speed to shatter a cracked line
    IMPACT_DUST: 520,    // minimum fall speed to kick up dust

    /* ---- the caps front ------------------------------------------------ */
    FRONT_LEAD: 420,     // how far behind the player it starts
    FRONT_GRACE: 0.6,    // seconds of pause when a room begins
    FRONT_DEATH_PAD: 0,  // extra pixels of forgiveness

    /* ---- flow / presentation ------------------------------------------- */
    DEATH_HOLD: 1.15,
    WIN_HOLD: 1.4,
    BANNER_TIME: 2.2,
    CAM_FOLLOW: 9,       // smoothing
    CAM_LEAD_X: 0.38,    // player sits this far across the screen
    CAM_LEAD_Y: 0.72,
    SHAKE_TIME: 0.24
  };

  T.WORLD_H = T.ROWS * T.TILE;
  T.VIEW_W = T.W / T.ZOOM;
  T.VIEW_H = T.H / T.ZOOM;

  /* ---- palette: five colours, no sixth ------------------------------- */
  T.C = {
    paper: '#f2ece0',
    ink: '#1b1815',
    inkSoft: '#3a3630',
    capsBar: '#8f2318',
    capsBright: '#c02418',
    front: '#c02418',
    frontEdge: '#e83b23',
    frontEdgePaused: '#a8301c',
    player: '#1c5fd8',
    playerLocked: '#7a1410',
    goal: '#1f7a4d',
    cracked: '#4a4238'
  };

  LC.T = T;
})(window.LC = window.LC || {});
