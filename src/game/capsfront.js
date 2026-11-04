/* ============================================================================
   CAPS FRONT — the retyping.

   It starts BEHIND the player and sweeps toward the margin in pulses:
   moveDur seconds of sweeping, then pauseDur seconds resting at a carriage
   return. The pause is the player's thinking window and it is announced by
   the bell. Only the moving edge kills; text it has already passed is safe,
   solid, and taller.

   TUNE THIS PER ROOM (see data/levels.js). It is the difficulty dial.
   ========================================================================= */
(function (LC) {
  'use strict';

  var Front = {

    create: function (player, def) {
      if (!def) return null;
      return {
        x: Math.max(0, player.x - LC.T.FRONT_LEAD),
        speed: def.speed,
        moveDur: def.moveDur,
        pauseDur: def.pauseDur,
        moveT: def.moveDur,
        pauseT: LC.T.FRONT_GRACE,
        moving: true,
        bellRung: false
      };
    },

    update: function (dt) {
      var S = LC.S, f = S.f, T = LC.T;
      if (!f) return;

      if (f.pauseT > 0) {
        f.pauseT -= dt;
        f.moving = false;
        f.bellRung = false;
      } else {
        if (!f.moving) LC.Audio.play('bell');   // the bell marks the restart
        f.moving = true;
        f.x += f.speed * dt;
        f.moveT -= dt;
        if (f.moveT <= 0) {
          f.moveT = f.moveDur;
          f.pauseT = f.pauseDur;
        }
      }

      /* caught */
      if (S.p.x < f.x - T.FRONT_DEATH_PAD) LC.Flow.die(LC.Text.deathCaught);

      /* the typist finished the page without you */
      var g = LC.Rooms.goalRect();
      if (f.x >= g.x) LC.Flow.die(LC.Text.deathPageComplete);
    },

    /* has this tile been capitalised? drives the red/dark rendering */
    isCaps: function (tx) {
      var f = LC.S.f;
      if (!f) return false;
      return (tx * LC.T.TILE + LC.T.TILE * 0.5) < f.x;
    }
  };

  LC.Front = Front;
})(window.LC = window.LC || {});
