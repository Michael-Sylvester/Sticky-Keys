/* ============================================================================
   DOORS — ceiling switches and the terrain they change.

   The mechanic exists to force a rhythm: press while capital, then travel while
   lowercase. A switch is a non-solid tile (code 3) that fires when a CAPITAL
   body overlaps it. Firing does two things, both described per room in
   `levels.js`:

     clear : remove runs of tiles   (the standing line falls)
     fill  : add solid tiles        (the line becomes the floor of the chasm)

   Press state is per-room and rebuilt on every load, so a restart re-closes
   everything. Doors must never be mutated on the level data itself.
   ========================================================================= */
(function (LC) {
  'use strict';

  var Doors = {

    reset: function (room) {
      var list = room.doors || [];
      LC.S.doors = list.map(function (d) {
        return {
          sw: d.sw,
          clear: d.clear || [],
          fill: d.fill || [],
          pressed: false
        };
      });

      /* the switch itself is a tile so it renders and reads as a trigger.
         It is non-solid: Collision.isSolidCode ignores code 3. */
      LC.S.doors.forEach(function (d) {
        if (!d.sw) return;
        if (d.sw.y >= 0 && d.sw.y < LC.T.ROWS &&
            d.sw.x >= 0 && d.sw.x < LC.S.roomW) {
          LC.S.grid[d.sw.y][d.sw.x] = 3;
        }
      });
    },

    isPressed: function (tx, ty) {
      var list = LC.S.doors;
      if (!list) return false;
      for (var i = 0; i < list.length; i++) {
        if (list[i].sw.x === tx && list[i].sw.y === ty) return list[i].pressed;
      }
      return false;
    },

    /* fires for the body in either form: a switch responds to contact, not to
       how tall the letter happens to be */
    update: function () {
      var S = LC.S, T = LC.T, p = S.p;
      if (!p || !S.doors) return;

      for (var i = 0; i < S.doors.length; i++) {
        var d = S.doors[i];
        if (d.pressed) continue;

        var sx = d.sw.x * T.TILE;
        var sy = d.sw.y * T.TILE;
        var h = LC.Player.height();

        if (p.x < sx + T.TILE && p.x + T.P_W > sx &&
            p.y < sy + T.TILE && p.y + h > sy) {
          Doors.open(d);
        }
      }
    },

    open: function (d) {
      var T = LC.T;

      d.pressed = true;
      d.clear.forEach(function (run) { Doors.paint(run, 0); });
      d.fill.forEach(function (run) { Doors.paint(run, 1); });

      LC.Audio.play('switch');
      LC.Fx.shake(8);
      LC.Particles.burst(d.sw.x * T.TILE + T.TILE / 2,
                         d.sw.y * T.TILE + T.TILE / 2,
                         14, T.C.capsBar, 190);
    },

    paint: function (run, code) {
      var S = LC.S, T = LC.T;
      var rowEnd = (run.row2 === undefined) ? run.row : run.row2;
      for (var y = run.row; y <= rowEnd; y++)
        for (var x = run.x0; x <= run.x1; x++)
          if (x >= 0 && x < S.roomW && y >= 0 && y < T.ROWS) S.grid[y][x] = code;
    }
  };

  LC.Doors = Doors;
})(window.LC = window.LC || {});
