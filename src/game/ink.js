/* ============================================================================
   INK — the only way to fill the bar back up.

   The meter no longer refills on its own. Drops of ink sit along the route and
   are collected by running through them. Declared per room or per section:

     ink: [ { tx, row } ]

   tx and row are the tile the drop sits on; it floats just above the surface.
   ========================================================================= */
(function (LC) {
  'use strict';

  var Ink = {

    /* A room may place its own drops. If it does not, they are scattered
       automatically: one every INK_STEP tiles, sitting on the highest solid
       surface in that column with clear air above it. That keeps them on real
       ground and spread along the route, and it will work unchanged for the
       generated levels. */
    autoPlace: function (grid, roomW, rows, spawnTx) {
      var T = LC.T, out = [];
      function surfaceAt(x) {
        /* from the floor upward, so a column with a ceiling still yields a drop
           on the ground the player is actually running along */
        for (var r = rows - 1; r > 5; r--) {
          var v = grid[r][x];
          if ((v === 1 || v === 2) && !grid[r - 1][x] && !grid[r - 2][x]) return r;
        }
        return -1;
      }

      /* INK_MAX is the budget for one screen. A room several screens long gets
         that budget per screen, so a long level is not starved by a cap meant
         for a single stretch. */
      var budget = T.INK_MAX * Math.max(1, Math.ceil(roomW / 60));

      for (var x = 6; x < roomW - 3; x += T.INK_STEP) {
        if (out.length >= budget) break;
        if (spawnTx !== undefined && Math.abs(x - spawnTx) < 2) continue;
        /* if this column has no room to stand, look either side before
           giving up on the sample, so no sampled stretch goes without */
        var found = -1, at = x;
        for (var o = 0; o <= 3 && found < 0; o++) {
          for (var sgn = -1; sgn <= 1 && found < 0; sgn += 2) {
            var cx = x + o * sgn;
            if (cx < 1 || cx >= roomW - 1) continue;
            var r = surfaceAt(cx);
            if (r >= 0) { found = r; at = cx; }
          }
        }
        if (found >= 0) out.push({ tx: at, row: found });
      }
      return out;
    },

    /* An ink box sits on a surface and spits a drop every DISPENSER_PERIOD
       seconds, unless the drop it made last is still lying there. It is a
       supply of patience, not of ink: the bar stays topped up while the player
       works out a timing, but the front keeps closing. */
    /* A box may carry a second position in `alt`. It swaps to it every time
       it spits, so a single box cannot be camped: using it sends it across the
       room and the player has to cross to use it again. */
    makeDispenser: function (d) {
      var T = LC.T;
      return {
        x: d.tx * T.TILE,
        alt: (d.alt === undefined) ? null : d.alt * T.TILE,
        y: d.row * T.TILE,
        period: d.period || T.DISPENSER_PERIOD,
        t: 0,
        last: null
      };
    },

    reset: function (room, grid, roomW, rows) {
      var S = LC.S, T = LC.T;
      /* an explicit list — even an empty one — is respected as given. Only a
         room that says nothing at all gets drops placed for it. */
      var placed = (room.ink !== undefined)
        ? room.ink
        : Ink.autoPlace(grid, roomW, rows, room.start && room.start.tx);
      S.dispensers = (room.dispensers || []).map(Ink.makeDispenser);

      S.ink = placed.map(function (k) {
        return {
          x: k.tx * T.TILE + T.TILE / 2,
          y: k.row * T.TILE - T.INK_R - 6,
          r: T.INK_R,
          taken: false,
          phase: (k.tx * 37) % 100 / 100
        };
      });
    },

    update: function (dt) {
      var S = LC.S, T = LC.T, p = S.p;
      if (!p || S.mode !== 'play') return;
      if (!S.ink) S.ink = [];

      var bx = p.x, by = p.y, bw = T.P_W, bh = LC.Player.height();
      var t = S.time;

      /* the boxes first, so a drop they make can be collected this frame */
      for (var b = 0; b < S.dispensers.length; b++) {
        var box = S.dispensers[b];
        box.t += dt;
        if (box.t < box.period) continue;
        if (box.last && !box.last.taken) continue;   // one at a time, no pile-up
        box.t = 0;
        var drop = {
          x: box.x + T.TILE / 2,
          y: box.y - T.INK_R - 6,
          r: T.INK_R,
          taken: false,
          phase: 0.5,
          life: T.INK_FADE     /* a box's ink goes stale like a spilled one */
        };
        box.last = drop;
        S.ink.push(drop);

        /* the box moves to its other side, so the refill is always a journey */
        if (box.alt !== null) {
          var here = box.x;
          box.x = box.alt;
          box.alt = here;
        }
        LC.Particles.burst(drop.x, drop.y, 5, T.C.ink, 110);
      }

      /* Spilled drops fall to the first surface under them and go stale.
         A drop with no `falls` flag is a placed drop and never moves. */
      for (var f = 0; f < S.ink.length; f++) {
        var s = S.ink[f];
        if (s.taken) continue;

        /* anything with a life ages, whether it falls or sits on a surface */
        if (s.life !== undefined) {
          s.life -= dt;
          if (s.life <= 0) { s.taken = true; continue; }
        }

        if (!s.falls) continue;
        if (s.settled) continue;

        s.vy = (s.vy || 0) + T.INK_FALL * dt;
        var ny = s.y + s.vy * dt;
        var row = Math.floor((ny + s.r) / T.TILE);
        var col = Math.floor(s.x / T.TILE);

        if (row >= 0 && row < T.ROWS && LC.Collision.solidAt(col, row)) {
          s.y = row * T.TILE - s.r;
          s.vy = 0;
          s.settled = true;
        } else if (ny > T.ROWS * T.TILE) {
          s.taken = true;              // fell off the page
        } else {
          s.y = ny;
        }
      }

      for (var i = 0; i < S.ink.length; i++) {
        var k = S.ink[i];
        if (k.taken) continue;

        var ky = k.y - Math.sin(t * 2.2 + k.phase * 6.28) * 3;

        var nx = Math.max(bx, Math.min(k.x, bx + bw));
        var ny = Math.max(by, Math.min(ky, by + bh));
        var dx = k.x - nx, dy = ky - ny;

        if (dx * dx + dy * dy <= k.r * k.r) {
          k.taken = true;
          p.meter = Math.min(p.meterMax, p.meter + T.INK_VALUE);
          LC.Audio.play('ink');
          LC.Particles.burst(k.x, ky, 8, T.C.ink, 150);
        }
      }
    }
  };

  LC.Ink = Ink;
})(window.LC = window.LC || {});
