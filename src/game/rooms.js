/* ============================================================================
   ROOMS — builds a level's tile grid from its data and resets the world.
   ========================================================================= */
(function (LC) {
  'use strict';

  var Rooms = {

    count: function () { return LC.Levels.length; },

    load: function (index) {
      var S = LC.S, T = LC.T;

      index = Math.max(0, Math.min(index, LC.Levels.length - 1));
      S.roomIndex = index;
      S.room = LC.Levels[index];
      S.roomW = S.room.w;

      /* ---- build the grid ---------------------------------------------- */
      S.grid = [];
      for (var y = 0; y < T.ROWS; y++) S.grid.push(new Uint8Array(S.roomW));

      (S.room.plats || []).forEach(function (pl) {
        var rowEnd = (pl.row2 === undefined) ? pl.row : pl.row2;
        var code = (pl.kind === 'cracked') ? 2 : 1;
        for (var ry = pl.row; ry <= rowEnd; ry++)
          for (var rx = pl.x0; rx <= pl.x1; rx++)
            if (rx >= 0 && rx < S.roomW && ry >= 0 && ry < T.ROWS) S.grid[ry][rx] = code;
      });

      /* ---- switches and the terrain they change -------------------------- */
      LC.Doors.reset(S.room);

      /* ---- player ------------------------------------------------------ */
      S.p = LC.Player.create(S.room.start.tx, S.room.start.row);

      /* ---- caps front --------------------------------------------------- */
      S.f = LC.Front.create(S.p, S.room.front);

      /* ---- reset the world ---------------------------------------------- */
      S.mode = 'play';
      S.stateT = 0;
      S.msg = '';
      S.bannerT = T.BANNER_TIME;
      S.shakeT = 0;
      S.shakeMag = 0;
      LC.Particles.clear();

      /* shift must be re-pressed in the new room, or a held key would
         auto-spring you the instant the room loads */
      LC.Input.clearShift();

      LC.Camera.snap(S.p, S.roomW, T);
    },

    /* the margin: the rectangle you must touch to finish the room */
    goalRect: function () {
      var S = LC.S, T = LC.T;
      var gx = S.room.goal.tx * T.TILE;
      var gy = S.room.goal.row * T.TILE;
      return { x: gx - 6, y: gy - 86, w: 28, h: 96 };
    }
  };

  LC.Rooms = Rooms;
})(window.LC = window.LC || {});
