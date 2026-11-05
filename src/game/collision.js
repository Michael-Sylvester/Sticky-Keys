/* ============================================================================
   COLLISION — tile AABB. Axis-separated resolution, which is boring and
   correct and has shipped a thousand platformers.
   ========================================================================= */
(function (LC) {
  'use strict';

  var Collision = {

    tileAt: function (tx, ty) {
      var S = LC.S, T = LC.T;
      if (ty < 0 || ty >= T.ROWS || tx < 0 || tx >= S.roomW) return 0;
      return S.grid[ty][tx];
    },

    /* 0 empty, 1 line, 2 cracked line, 3 switch (a trigger, not an obstacle) */
    isSolidCode: function (code) { return code === 1 || code === 2; },

    solidAt: function (tx, ty) {
      return Collision.isSolidCode(Collision.tileAt(tx, ty));
    },

    /* would a body of w x h at (x,y) be clear of geometry? */
    fits: function (x, y, w, h) {
      var T = LC.T;
      var x0 = Math.floor(x / T.TILE), x1 = Math.floor((x + w - 1) / T.TILE);
      var y0 = Math.floor(y / T.TILE), y1 = Math.floor((y + h - 1) / T.TILE);
      for (var ty = y0; ty <= y1; ty++)
        for (var tx = x0; tx <= x1; tx++)
          if (Collision.solidAt(tx, ty)) return false;
      return true;
    },

    moveX: function (dx) {
      var S = LC.S, T = LC.T, p = S.p;
      p.x += dx;
      var y0 = Math.floor(p.y / T.TILE);
      var y1 = Math.floor((p.y + LC.Player.height() - 1) / T.TILE);

      if (dx > 0) {
        var x1 = Math.floor((p.x + T.P_W - 1) / T.TILE);
        for (var ty = y0; ty <= y1; ty++)
          if (Collision.solidAt(x1, ty)) { p.x = x1 * T.TILE - T.P_W; p.vx = 0; break; }
      } else if (dx < 0) {
        var x0 = Math.floor(p.x / T.TILE);
        for (var ty2 = y0; ty2 <= y1; ty2++)
          if (Collision.solidAt(x0, ty2)) { p.x = (x0 + 1) * T.TILE; p.vx = 0; break; }
      }

      if (p.x < 0) { p.x = 0; p.vx = 0; }
      if (p.x > S.roomW * T.TILE - T.P_W) { p.x = S.roomW * T.TILE - T.P_W; p.vx = 0; }
    },

    moveY: function (dy) {
      var S = LC.S, T = LC.T, p = S.p;
      p.y += dy;
      var x0 = Math.floor(p.x / T.TILE);
      var x1 = Math.floor((p.x + T.P_W - 1) / T.TILE);
      var prevGround = p.onGround;
      p.onGround = false;

      if (dy > 0) {
        var y1 = Math.floor((p.y + LC.Player.height() - 1) / T.TILE);
        for (var tx = x0; tx <= x1; tx++) {
          if (Collision.solidAt(tx, y1)) {
            var impact = p.vy;
            p.y = y1 * T.TILE - LC.Player.height();
            p.vy = 0;
            p.onGround = true;
            if (!prevGround) p.airSprings = T.AIR_SPRINGS;
            if (impact > T.IMPACT_DUST) {
              LC.Particles.burst(p.x + T.P_W / 2, p.y + LC.Player.height(), 5,
                                 'rgba(27,24,21,0.45)', 120);
            }
            Collision.land(y1, impact, x0, x1);
            break;
          }
        }
      } else if (dy < 0) {
        var y0 = Math.floor(p.y / T.TILE);
        for (var tx2 = x0; tx2 <= x1; tx2++)
          if (Collision.solidAt(tx2, y0)) { p.y = (y0 + 1) * T.TILE; p.vy = 0; break; }
      }
    },

    /* a capital body landing on a cracked line shatters it */
    land: function (row, impact, x0, x1) {
      var S = LC.S, T = LC.T, p = S.p;
      if (!p.tall || impact < T.IMPACT_BREAK) return;

      var broke = false;
      for (var tx = x0; tx <= x1; tx++) {
        if (Collision.tileAt(tx, row) === 2) {
          S.grid[row][tx] = 0;
          LC.Particles.burst(tx * T.TILE + 16, row * T.TILE, 14, LC.T.C.cracked, 220);
          broke = true;
        }
      }
      if (broke) {
        LC.Fx.shake(11);
        LC.Audio.play('break_line');
        p.vy = 120;               // keep falling through the new hole
        p.onGround = false;
      }
    }
  };

  LC.Collision = Collision;
})(window.LC = window.LC || {});
