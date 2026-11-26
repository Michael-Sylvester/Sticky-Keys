/* ============================================================================
   MAIN — boot and the loop. Nothing else lives here.
   ========================================================================= */
(function (LC) {
  'use strict';

  var lastT = 0;

  function frame(t) {
    if (!lastT) lastT = t;
    var dt = (t - lastT) / 1000;
    lastT = t;
    if (dt > 1 / 24) dt = 1 / 24;   // clamp so a tab-switch can't teleport you
    if (dt < 0) dt = 0;

    LC.Flow.update(dt);
    LC.Render.frame();
  LC.Screen.tick();
  LC.Screen.draw();

    window.requestAnimationFrame(frame);
  }

  function boot() {
    var cv = document.getElementById('c');
    LC.Render.init(cv.getContext('2d'));
    LC.Screen.init(cv.getContext('2d'));

    LC.Input.init();
    LC.Flow.init();
    LC.Screen.open();

    /* ?room=3 jumps straight to a room. Handy for testing, harmless in the
       shipped build. */
    try {
      var m = /[?&]room=(\d+)/.exec(window.location.search || '');
      if (m) LC.Rooms.load(parseInt(m[1], 10) - 1);
    } catch (e) { /* file:// with no query string */ }

    window.requestAnimationFrame(frame);
  }

  /* ---- debug hook: used by tools/headless.mjs, harmless in production ---- */
  window.__dbg = function () {
    var S = LC.S;
    return {
      state: S.mode,
      roomIndex: S.roomIndex,
      p: S.p,
      f: S.f,
      room: S.room,
      levelCount: LC.Rooms.count(),
      grid: S.grid,
      roomW: S.roomW,
      doors: S.doors,
      enemies: S.enemies,
      ink: S.ink,
      dispensers: S.dispensers,
      boss: S.boss,
      msg: S.msg,
      TILE: LC.T.TILE,
      ROWS: LC.T.ROWS
    };
  };
  window.__loadRoom = function (n) { LC.Rooms.load(n); };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window.LC = window.LC || {});
