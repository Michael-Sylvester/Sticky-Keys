/* ============================================================================
   ROOMS — builds a level's tile grid from its data and resets the world.
   ========================================================================= */
(function (LC) {
  'use strict';

  var Rooms = {

    count: function () { return LC.Levels.length; },

    /* A level may span several rooms. Each room carries an optional `level`;
       without one, its own position is its level number. */
    levelOf: function (index) {
      var room = LC.Levels[index];
      return (room && room.level) ? room.level : index + 1;
    },

    /* { n, of } — this room's place within its level */
    roomInLevel: function (index) {
      var lv = LC.Rooms.levelOf(index);
      var n = 0, of = 0;
      for (var i = 0; i < LC.Levels.length; i++) {
        if (LC.Rooms.levelOf(i) === lv) {
          of++;
          if (i <= index) n++;
        }
      }
      return { n: n, of: of };
    },

    /* the margin is only reached at the end of a level, not at every room */
    isLevelEnd: function (index) {
      if (index + 1 >= LC.Levels.length) return true;
      return LC.Rooms.levelOf(index + 1) !== LC.Rooms.levelOf(index);
    },

    levelCount: function () {
      var max = 0;
      for (var i = 0; i < LC.Levels.length; i++) {
        var n = LC.Rooms.levelOf(i);
        if (n > max) max = n;
      }
      return max;
    },

    /* A room may be written as `sections` instead of `plats`: several
       stretches laid end to end and played as one continuous world. Each
       section carries its own `w`, and everything inside it is offset by the
       widths of the sections before it. Death restarts the whole thing. */
    flatten: function (room) {
      if (!room.sections) return room;

      var out = {
        name: room.name,
        level: room.level,
        front: room.front,
        note: room.note,
        hint: room.hint,
        plats: [], doors: [], enemies: [],
        start: null, goal: null, w: 0
      };

      var off = 0;
      room.sections.forEach(function (sec, i) {
        (sec.plats || []).forEach(function (pl) {
          out.plats.push({
            row: pl.row, row2: pl.row2,
            x0: pl.x0 + off, x1: pl.x1 + off, kind: pl.kind
          });
        });
        (sec.doors || []).forEach(function (d) {
          out.doors.push({
            sw: { x: d.sw.x + off, y: d.sw.y },
            clear: (d.clear || []).map(function (c) {
              return { row: c.row, row2: c.row2, x0: c.x0 + off, x1: c.x1 + off };
            }),
            fill: (d.fill || []).map(function (c) {
              return { row: c.row, row2: c.row2, x0: c.x0 + off, x1: c.x1 + off };
            })
          });
        });
        if (sec.dispensers) {
          if (!out.dispensers) out.dispensers = [];
          sec.dispensers.forEach(function (b) {
            out.dispensers.push({ tx: b.tx + off, row: b.row, period: b.period });
          });
        }
        if (sec.ink !== undefined) {
          if (!out.ink) out.ink = [];
          sec.ink.forEach(function (k) {
            out.ink.push({ tx: k.tx + off, row: k.row });
          });
        }
        (sec.enemies || []).forEach(function (e) {
          out.enemies.push({
            from: e.from + off, to: e.to + off,
            row: e.row, speed: e.speed, glyph: e.glyph
          });
        });
        if (i === 0 && sec.start) out.start = { tx: sec.start.tx, row: sec.start.row };
        if (sec.goal) out.goal = { tx: sec.goal.tx + off, row: sec.goal.row };
        off += sec.w;
      });

      out.w = off;
      return out;
    },

    load: function (index) {
      var S = LC.S, T = LC.T;

      index = Math.max(0, Math.min(index, LC.Levels.length - 1));
      S.roomIndex = index;
      S.room = Rooms.flatten(LC.Levels[index]);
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

      /* ---- patrols ------------------------------------------------------ */
      LC.Enemies.reset(S.room);

      /* ---- ink ---------------------------------------------------------- */
      LC.Ink.reset(S.room, S.grid, S.roomW, T.ROWS);

      /* ---- the boss ------------------------------------------------------ */
      LC.Boss.reset(S.room);


      /* ---- player ------------------------------------------------------ */
      S.p = LC.Player.create(S.room.start.tx, S.room.start.row);

      /* ---- caps front --------------------------------------------------- */
      S.f = LC.Front.create(S.p, S.room.front);

      /* ---- reset the world ---------------------------------------------- */
      S.mode = 'play';
      S.ending = false;
      /* a boss room may open on a short scene before the player is let in */
      if (S.boss && S.room.boss && S.room.boss.intro) {
        S.mode = 'intro';
        S.introT = 0;
      }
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
