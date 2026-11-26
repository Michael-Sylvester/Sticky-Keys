/* ============================================================================
   MAIN — boot and the loop. Nothing else lives here.
   ========================================================================= */
(function (LC) {
  'use strict';

  var lastT = 0;
  var ctx = null;
  var hoverMenu = false;

  /* the way back to the menu, in screen space. Render.menuRect() returns the
     same numbers; this copy exists so the button can be drawn and hit-tested
     without the renderer, which keeps the two from drifting apart silently. */
  function menuRect() {
    var T = LC.T;
    return { x: T.W - 84, y: 52, w: 62, h: 22 };
  }

  function drawMenuButton() {
    var S = LC.S;
    if (!ctx) return;
    if (S.mode !== 'play' && S.mode !== 'dead' && S.mode !== 'win') return;

    var r = menuRect();
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    /* a hovered button lifts: a warmer fill, a darker edge */
    ctx.fillStyle = hoverMenu ? 'rgba(27,24,21,0.16)' : 'rgba(27,24,21,0.08)';
    ctx.fillRect(r.x, r.y, r.w, r.h);

    ctx.strokeStyle = hoverMenu ? 'rgba(27,24,21,0.85)' : 'rgba(27,24,21,0.45)';
    ctx.lineWidth = hoverMenu ? 2 : 1;
    ctx.strokeRect(r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1);

    ctx.fillStyle = hoverMenu ? 'rgba(27,24,21,0.95)' : 'rgba(27,24,21,0.68)';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(LC.Text.menuButton, r.x + r.w / 2, r.y + 15);
    ctx.textAlign = 'left';
    ctx.restore();
  }

  function toMenu() {
    var S = LC.S;
    if (S.mode === 'menu' || S.mode === 'story' || S.mode === 'about') return;
    LC.Screen.open();
  }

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
    drawMenuButton();

    window.requestAnimationFrame(frame);
  }

  function boot() {
    var cv = document.getElementById('c');
    ctx = cv.getContext('2d');

    LC.Render.init(ctx);
    LC.Screen.init(ctx);

    LC.Input.init();
    LC.Flow.init();
    LC.Screen.open();

    /* ?room=3 jumps straight to a room. Handy for testing, harmless in the
       shipped build. */
    try {
      var m = /[?&]room=(\d+)/.exec(window.location.search || '');
      if (m) LC.Rooms.load(parseInt(m[1], 10) - 1);
    } catch (e) { /* file:// with no query string */ }

    /* ---- the menu button: click it, or press Escape ---- */
    if (cv.addEventListener) cv.addEventListener('click', function (ev) {
      if (LC.S.mode === 'menu' || LC.S.mode === 'story' || LC.S.mode === 'about') return;
      var box = cv.getBoundingClientRect();
      var sx = (ev.clientX - box.left) * (LC.T.W / box.width);
      var sy = (ev.clientY - box.top) * (LC.T.H / box.height);
      var r = menuRect();
      if (sx >= r.x && sx <= r.x + r.w && sy >= r.y && sy <= r.y + r.h) toMenu();
    });

    window.addEventListener('keydown', function (ev) {
      if (ev.code === 'Escape') toMenu();
    });

    /* ---- hover state for the menu button ---- */
    if (cv.addEventListener) cv.addEventListener('mousemove', function (ev) {
      var box = cv.getBoundingClientRect();
      var sx = (ev.clientX - box.left) * (LC.T.W / box.width);
      var sy = (ev.clientY - box.top) * (LC.T.H / box.height);
      var r = menuRect();
      hoverMenu = (sx >= r.x && sx <= r.x + r.w && sy >= r.y && sy <= r.y + r.h);
      cv.style.cursor = hoverMenu ? 'pointer' : 'default';
    });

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
