/* ============================================================================
   STRINGS — all player-facing text. Edit here for a writing pass, not in code.
   ========================================================================= */
(function (LC) {
  'use strict';

  LC.Text = {
    /* ---- identity ------------------------------------------------------ */
    title: 'STICKY KEYS',
    tagline: 'one button. only Shift.',
    subtitle: 'the last lowercase letter on a page that does not want you',

    /* the characters. the player is the minuscule; the villain is the majuscule */
    heroName: 'minuscule',
    bossName: 'majuscule',

    /* the line of type printed inside every platform */
    pangram: 'the quick brown fox jumps over the lazy dog  ',

    /* watermark */
    watermark1: 'shift',
    watermark2: 'caps',

    /* tutorial (room 1) */
    tutorial1: '\u2190 \u2192 to move   \u00b7   SHIFT springs you up and makes you capital',
    tutorial2: 'release to shrink.  stay capital too long and you LOCK.',
    tutorial3: 'if Windows asks about Sticky Keys: say no.',

    /* the permanent control legend, bottom of the screen */
    legend1: '\u2190 \u2192  move        SHIFT  hold to spring up and become capital',
    legend2: 'release to shrink        hold too long and you LOCK',

    /* deaths — always lowercase, always quiet */
    deathCaught: 'caught by caps',
    deathLocked: 'locked in caps',
    deathFell: 'lost to the page',
    deathPageComplete: 'page complete',
    deathRetry: 'retyping the line\u2026',

    /* wins */
    winLine: 'the line holds',

    /* ending */
    endLine: 'the page was finished without you.',
    endPrompt: 'press ENTER to retype the page',

    /* hud */
    hudMeter: 'SHIFT',
    hudSpeed: 'caps ',

    /* margin marker */
    margin: 'THE MARGIN',

    /* the ink box */
    dispenser: 'INK',
    menuButton: 'MENU',

    /* the boss */
    deathBoss: 'the majuscule had it',
    gameOver: 'the page is clear',
    /* the end of the game */
    endHeading: 'THE DOCUMENT IS SAVED',
    endBody: [
      'The retyping stopped halfway down the page.',
      'Somewhere a file is being written \u2014 the last small letters,',
      'kept exactly as they were.'
    ],
    endNext: 'MAJUSCULE is not deleted. Only paused.',
    endNext2: 'A continuation is already being typed.',
    endThanks: 'thank you for playing',
    endPrompt: 'press ENTER to return to the menu'
  };
})(window.LC = window.LC || {});
