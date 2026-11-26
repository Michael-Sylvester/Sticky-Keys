/* ============================================================================
   ENEMIES — a capital that has become a creature.

   A patrol walks a stretch of one row, turning at each end, and kills on
   contact. Declared per room in levels.js:

     enemies: [ { from, to, row, speed, glyph } ]

   from and to are tiles; the patrol walks between them. glyph is the capital
   it wears, so a room can pick a shape that suits its line.
   ========================================================================= */
(function (LC) {
  'use strict';

  var Enemies = {

    make: function (e) {
      var T = LC.T;
      var minX = e.from * T.TILE;
      var maxX = (e.to + 1) * T.TILE - T.ENEMY_W;
      return {
        x: minX, y: e.row * T.TILE - T.ENEMY_H,
        w: T.ENEMY_W, h: T.ENEMY_H,
        dir: 1, minX: minX, maxX: maxX,
        speed: e.speed || 55,
        glyph: e.glyph || 'M'
      };
    },

    reset: function (room) {
      var S = LC.S, T = LC.T;
      var list = room.enemies || [];
      S.enemies = list.map(function (e) {
        var minX = e.from * T.TILE;
        var maxX = (e.to + 1) * T.TILE - T.ENEMY_W;
        return {
          x: minX,
          y: e.row * T.TILE - T.ENEMY_H,
          w: T.ENEMY_W,
          h: T.ENEMY_H,
          dir: 1,
          minX: minX,
          maxX: maxX,
          speed: e.speed || 55,
          glyph: e.glyph || 'M'
        };
      });
    },

    update: function (dt) {
      var S = LC.S, T = LC.T, p = S.p;
      if (!S.enemies || !S.enemies.length) return;

      var body = p ? { x: p.x, y: p.y, w: T.P_W, h: LC.Player.height() } : null;

      for (var i = 0; i < S.enemies.length; i++) {
        var e = S.enemies[i];

        e.x += e.dir * e.speed * dt;
        if (e.x <= e.minX) { e.x = e.minX; e.dir = 1; }
        if (e.x >= e.maxX) { e.x = e.maxX; e.dir = -1; }

        if (body && S.mode === 'play' &&
            LC.util.overlap(body, { x: e.x, y: e.y, w: e.w, h: e.h })) {
          if (p.tall) LC.Player.capsHit(e);
          else LC.Flow.die('the grotesque had it');
        }
      }
    }
  };

  LC.Enemies = Enemies;
})(window.LC = window.LC || {});
