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
    SPRING: -640,        // ground spring, ~93 px of height
    AIR_SPRING: -496,    // -SPRING * sqrt(0.6): exactly 60% of the ground height
    COYOTE: 0.10,        // seconds a press still counts as a ground spring after leaving the floor
    AIR_SPRINGS: 1,

    /* ---- the meter ----------------------------------------------------- */
    METER_MAX: 100,
    METER_START: 100,
    METER_DRAIN: 38,     // per second while capital
    METER_REFILL: 0,     // no passive refill: ink is the only source
    METER_PRESS: 8,      // flat cost of one spring, so ink always matters
    INK_VALUE: 26,       // meter restored by one drop
    INK_R: 7,            // drop radius
    INK_RISE: 0.55,      // how far a drop bobs from its surface
    INK_STEP: 10,        // a drop every this many tiles, when auto-placed
    INK_MAX: 4,          // never more than this in one room
    /* ---- the boss ------------------------------------------------------ */
    BOSS_LIVES: 5,        // five hits end it
    BOSS_PHASE2_AT: 3,    // hits remaining when the grotesques arrive
    BOSS_WORD: 'CAPS',
    BOSS_CHAR_W: 46,
    BOSS_H: 62,
    BOSS_HOVER: 2.0,      // seconds between slams
    BOSS_UP: 1.6,         // extra hover after it is bounced
    BOSS_TELEGRAPH: 0.60, // the beat where the landing spot is fixed
    BOSS_SLAM: 1500,      // px per second on the way down
    BOSS_RECOIL: 420,     // px per second on the way back up
    BOSS_IMPACT_HOLD: 0.30,
    BOSS_DEATH_HOLD: 3.2, // the seconds it takes to come apart
    BOSS_SUMMON: 3.0,     // the call before phase two arrives
    INTRO_LEN: 3.4,       // the squash played before the player enters
    INTRO_DROP: 1.15,     // when the word starts to come down
    INTRO_HIT: 1.55,      // when it lands on the stranger
    BOSS_PENALTY: 40,     // ink lost when it lands on a lowercase body
    BOSS_SPILL: 2,        // drops it sheds when bounced
    INK_FADE: 5,         // seconds a spilled drop lasts before it fades
    INK_FALL: 1400,       // px per second squared, for spilled drops
    INK_BLINK: 3,         // seconds of blinking before a drop goes

    DISPENSER_PERIOD: 6, // seconds between drops from an ink box
    DISPENSER_W: 22,
    DISPENSER_H: 15,
    METER_HIT: 24,       // capacity lost each time a capital is bounced
    METER_FLOOR: 40,     // the bar never shrinks past this
    BOUNCE: -560,         // upward kick off a grotesque while capital
    BOUNCE_X: 800,       // sideways kick, away from the creature - fast
                         // enough to carry a body several tiles, so a bounce
                         // can throw the player back into the front
    BOUNCE_GRACE: 0.35,  // seconds of not being hit again after a bounce
    BOUNCE_STUN: 0.18,   // seconds of no steering, so the throw is not cancelled

    /* ---- impacts ------------------------------------------------------- */
    ENEMY_W: 30,
    ENEMY_H: 46,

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
