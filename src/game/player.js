/* ============================================================================
   PLAYER — the whole game is in this file.

   Three rules:
     1. Shift is your jump.  Pressing it springs you upward AND makes you
        capital. There is no separate jump button.
     2. Capital is dangerous.  The meter drains while you hold it. Empty it
        and you LOCK, permanently capital, and die.
     3. Capital is heavy and slow.  You fit through fewer gaps and you cannot
        outrun the caps front while wearing it.

   GROWTH ANCHORS AT THE FEET. Growing raises the head; shrinking lowers it.
   That one detail is why mid-air shrinking never teleports you into geometry.
   ========================================================================= */
(function (LC) {
  'use strict';

  var Player = {

    create: function (spawnTx, spawnRow) {
      var T = LC.T;
      return {
        x: spawnTx * T.TILE + 6,
        y: spawnRow * T.TILE - T.H_SMALL,
        vx: 0, vy: 0,
        tall: false,
        onGround: true,
        airSprings: T.AIR_SPRINGS,
        meter: T.METER_START,
        locked: false,
        squash: 0
      };
    },

    height: function () {
      var S = LC.S, T = LC.T;
      return (S.p && S.p.tall) ? T.H_TALL : T.H_SMALL;
    },

    /* ---- SHIFT pressed -------------------------------------------------
       Returning false means "the spring was refused", which is useful for
       feedback (a low ceiling should feel like a wall, not a missed input). */
    press: function () {
      var S = LC.S, T = LC.T, p = S.p;
      if (!p || S.mode !== 'play' || p.locked) return false;
      if (p.tall) return false;                 // must release before re-springing

      var feet = p.y + T.H_SMALL;
      if (!LC.Collision.fits(p.x, feet - T.H_TALL, T.P_W, T.H_TALL)) {
        LC.Audio.play('shiftBlocked');          // no headroom, no spring
        return false;
      }

      p.tall = true;
      p.y = feet - T.H_TALL;

      if (p.onGround) {
        p.vy = T.SPRING;
        p.onGround = false;
        p.airSprings = T.AIR_SPRINGS;
        LC.Audio.play('shiftUp');
      } else if (p.airSprings > 0) {
        p.vy = T.AIR_SPRING;
        p.airSprings--;
        LC.Audio.play('airSpring');
      } else {
        LC.Audio.play('faint');
      }

      p.squash = 1;
      LC.Fx.shake(5);
      LC.Particles.burst(p.x + T.P_W / 2, p.y + T.H_TALL, 8, T.C.player, 140);
      return true;
    },

    release: function () {
      var S = LC.S, T = LC.T, p = S.p;
      if (!p || !p.tall) return;
      var feet = p.y + T.H_TALL;
      p.tall = false;
      p.y = feet - T.H_SMALL;
      p.squash = 1;
      LC.Audio.play('shiftDown');
    },

    /* ---- per-frame ----------------------------------------------------- */
    update: function (dt) {
      var S = LC.S, T = LC.T, p = S.p;
      var u = LC.util;

      /* horizontal */
      var dir = 0;
      if (LC.Input.anyDown('ArrowLeft', 'KeyA')) dir -= 1;
      if (LC.Input.anyDown('ArrowRight', 'KeyD')) dir += 1;

      var speed = p.tall ? T.RUN_TALL : T.RUN_SMALL;
      var target = dir * speed;
      var accel = p.onGround ? T.ACCEL_GROUND : T.ACCEL_AIR;
      p.vx += u.clamp(target - p.vx, -accel * dt, accel * dt);
      if (Math.abs(p.vx) < 3) p.vx = 0;

      /* vertical */
      p.vy += T.GRAV * dt;
      if (p.vy > T.MAX_FALL) p.vy = T.MAX_FALL;

      LC.Collision.moveX(p.vx * dt);
      LC.Collision.moveY(p.vy * dt);

      /* fallen off the page */
      if (p.y > T.WORLD_H + 260) LC.Flow.die(LC.Text.deathFell);

      /* the meter */
      if (p.tall) {
        p.meter -= T.METER_DRAIN * dt;
        if (p.meter <= 0) {
          p.meter = 0;
          p.locked = true;
          LC.Flow.die(LC.Text.deathLocked);
        }
      } else {
        p.meter = Math.min(T.METER_MAX, p.meter + T.METER_REFILL * dt);
      }

      /* squash decay */
      p.squash = Math.max(0, p.squash - dt * 5);
    }
  };

  LC.Player = Player;
})(window.LC = window.LC || {});
