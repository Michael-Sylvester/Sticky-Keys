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
        coyote: 0,
        airSprings: T.AIR_SPRINGS,
        meter: T.METER_START,
        meterMax: T.METER_MAX,
        enemyGrace: 0,
        stun: 0,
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

      if (p.meter < T.METER_PRESS) {           // not enough ink to shift
        LC.Audio.play('shiftBlocked');
        return false;
      }

      var feet = p.y + T.H_SMALL;
      if (!LC.Collision.fits(p.x, feet - T.H_TALL, T.P_W, T.H_TALL)) {
        LC.Audio.play('shiftBlocked');          // no headroom, no spring
        return false;
      }

      p.meter = Math.max(0, p.meter - T.METER_PRESS);

      p.tall = true;
      p.y = feet - T.H_TALL;

      if (p.onGround || p.coyote > 0) {
        p.vy = T.SPRING;
        p.onGround = false;
        p.coyote = 0;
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

      /* a bounce throws the body and takes the steering away for a moment,
         so holding the opposite key cannot cancel it */
      if (p.stun > 0) {
        p.stun = Math.max(0, p.stun - dt);
      } else {
        var speed = p.tall ? T.RUN_TALL : T.RUN_SMALL;
        var target = dir * speed;
        var accel = p.onGround ? T.ACCEL_GROUND : T.ACCEL_AIR;
        p.vx += u.clamp(target - p.vx, -accel * dt, accel * dt);
      }
      if (Math.abs(p.vx) < 3) p.vx = 0;

      /* vertical */
      p.vy += T.GRAV * dt;
      if (p.vy > T.MAX_FALL) p.vy = T.MAX_FALL;

      LC.Collision.moveX(p.vx * dt);
      LC.Collision.moveY(p.vy * dt);

      /* a body running on flat ground alternates between grounded and 1px
         airborne every frame. Without this grace period half of all presses
         would spend the weak mid-air spring instead of the full one. */
      if (p.onGround) p.coyote = T.COYOTE;
      else p.coyote = Math.max(0, p.coyote - dt);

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
        p.meter = Math.min(p.meterMax, p.meter + T.METER_REFILL * dt);
      }

      /* squash decay */
      p.squash = Math.max(0, p.squash - dt * 5);

      /* grace after being bounced off a grotesque */
      if (p.enemyGrace > 0) p.enemyGrace = Math.max(0, p.enemyGrace - dt);
    }
  };

  /* ---- bounced off a grotesque while capital --------------------------
     Capital is armour: contact does not kill, it throws the body clear and
     takes a bite out of the bar's capacity. Repeated hits in one room leave a
     bar too short to hold a capital for long, which is the real cost. */
  Player.capsHit = function (e) {
    var S = LC.S, T = LC.T, p = S.p;
    if (!p || S.mode !== 'play' || p.enemyGrace > 0) return;

    var midP = p.x + T.P_W / 2;
    var midE = e.x + e.w / 2;

    p.vy = T.BOUNCE;
    p.vx = (midP < midE ? -1 : 1) * T.BOUNCE_X;
    p.onGround = false;
    p.coyote = 0;
    p.airSprings = T.AIR_SPRINGS;
    p.squash = 1;
    p.enemyGrace = T.BOUNCE_GRACE;
    p.stun = T.BOUNCE_STUN;

    /* the bar loses capacity, never below the floor */
    p.meterMax = Math.max(T.METER_FLOOR, p.meterMax - T.METER_HIT);
    if (p.meter > p.meterMax) p.meter = p.meterMax;

    LC.Audio.play('bounce');
    if (LC.FX && LC.FX.shake) LC.FX.shake(6);
  };

  LC.Player = Player;
})(window.LC = window.LC || {});
