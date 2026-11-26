/* ============================================================================
   THE BOSS — MAJUSCULE. A red all-caps word that floats, tracks the player,
   telegraphs where it will land, and slams.

   Contact resolves by the player's form:
     capital  the boss recoils off it, loses a life, and hangs higher for longer
     small    the body takes a heavy ink penalty; at zero ink it is killed

   There is no front in this room. The boss is the pressure.
   ========================================================================= */
(function (LC) {
  'use strict';

  var Boss = {

    reset: function (room) {
      var S = LC.S, T = LC.T;
      var b = room && room.boss;
      if (!b) { S.boss = null; return; }

      var word = b.word || T.BOSS_WORD;
      var homeY = b.row * T.TILE;

      S.boss = {
        word: word,
        x: b.tx * T.TILE,
        y: homeY,
        homeY: homeY,
        w: word.length * T.BOSS_CHAR_W,
        h: T.BOSS_H,
        lives: b.lives || T.BOSS_LIVES,
        maxLives: b.lives || T.BOSS_LIVES,
        phase2At: b.phase2At || T.BOSS_PHASE2_AT,
        phase: 1,
        mode: 'hover',
        t: 0,
        targetX: b.tx * T.TILE,
        slamBottom: 0
      };
    },

    /* the column it is about to drop down, for the telegraph */
    band: function () {
      var S = LC.S;
      if (!S.boss) return null;
      return { x: S.boss.targetX, w: S.boss.w };
    },

    /* the state to enter once contact has been resolved */
    afterHit: function (b) {
      b.t = 0;
      if (b.dead) { b.mode = 'dying'; LC.S.ending = true; return; }
      if (b.summon) { b.mode = 'summon'; b.summoned = false; b.summon = false; LC.Audio.play('summon'); return; }
      b.mode = 'recoil';
    },

    hurt: function () {
      var S = LC.S, T = LC.T, b = S.boss;
      if (!b || b.lives <= 0) return;

      b.lives--;
      b.t = -T.BOSS_UP;                     // hangs higher for longer
      LC.Audio.play('crush');
      LC.Fx.shake(10);
      LC.Particles.burst(b.x + b.w / 2, b.y + b.h, 20, T.C.capsBar, 240);

      /* it sheds ink where it was hit */
      for (var i = 0; i < T.BOSS_SPILL; i++) {
        S.ink.push({
          x: b.x + b.w / 2 + (i - 0.5) * 26,
          y: b.y + b.h,
          r: T.INK_R,
          taken: false,
          phase: 0.4,
          vy: 0,
          falls: true,
          life: T.INK_FADE
        });
      }

      /* Record what should happen next. The caller owns the state machine and
         would otherwise overwrite this with a recoil. */
      if (b.lives <= 0) {
        b.dead = true;
        (S.enemies || []).forEach(function (e) {
          e.glyph = e.glyph.toLowerCase();
          e.speed = 0;
          e.dir = 0;
        });
      } else if (b.lives <= b.phase2At && b.phase === 1) {
        b.phase = 2;
        b.summon = true;
      }
    },

    /* Contact is a body question, not a footing question: a capital letter in
       mid-air meets the word just as hard as one standing on the floor. */
    hitPlayer: function () {
      var S = LC.S, T = LC.T, p = S.p, b = S.boss;
      var body = { x: p.x, y: p.y, w: T.P_W, h: LC.Player.height() };
      if (!LC.util.overlap(body, { x: b.x, y: b.y, w: b.w, h: b.h })) return false;

      if (p.tall) {
        /* both are thrown: the word recoils, the letter is knocked clear */
        p.vy = T.BOUNCE * 0.85;
        p.vx = (p.x + T.P_W / 2 < b.x + b.w / 2 ? -1 : 1) * T.BOUNCE_X * 0.55;
        p.onGround = false;
        p.coyote = 0;
        p.airSprings = T.AIR_SPRINGS;
        p.stun = T.BOUNCE_STUN;
        p.enemyGrace = T.BOUNCE_GRACE;
        Boss.hurt();
        return true;
      }

      p.meter -= T.BOSS_PENALTY;
      LC.Fx.shake(12);
      LC.Audio.play('bodyHit');
      if (p.meter <= 0) {
        p.meter = 0;
        LC.Flow.die(LC.Text.deathBoss);
      }
      return true;
    },

    update: function (dt) {
      var S = LC.S, T = LC.T, b = S.boss, p = S.p;
      if (!b || !p || S.mode !== 'play') return;

      b.t += dt;

      if (b.mode === 'summon') {
        b.t += dt;
        /* the creatures arrive as it finishes calling them */
        if (!b.summoned && b.t >= T.BOSS_SUMMON * 0.7) {
          b.summoned = true;
          (S.room.phase2Enemies || []).forEach(function (e) {
            S.enemies.push(LC.Enemies.make(e));
            LC.Particles.burst(e.from * T.TILE, e.row * T.TILE - 20, 12, T.C.front, 200);
          });
        }
        if (b.t >= T.BOSS_SUMMON) { b.mode = 'hover'; b.t = 0; b.summoned = false; }
        return;
      }

      if (b.mode === 'dying') {
        if (b.t > T.BOSS_DEATH_HOLD) LC.Flow.endGame();
        return;
      }

      if (b.mode === 'hover') {
        /* drift toward the player, slowly enough to be read */
        var want = p.x + T.P_W / 2 - b.w / 2;
        b.x += (want - b.x) * Math.min(1, dt * 1.6);
        b.x = Math.max(T.TILE, Math.min(b.x, S.roomW * T.TILE - b.w - T.TILE));
        if (b.t > (b.t < 0 ? T.BOSS_UP : T.BOSS_HOVER)) {
          b.targetX = b.x;
          b.mode = 'telegraph';
          b.t = 0;
        }
        return;
      }

      if (b.mode === 'telegraph') {
        if (b.t >= T.BOSS_TELEGRAPH) { b.mode = 'descend'; b.t = 0; }
        return;
      }

      if (b.mode === 'descend') {
        b.y += T.BOSS_SLAM * dt;

        /* catch the body on the way down, not only where it lands */
        if (Boss.hitPlayer()) { Boss.afterHit(b); return; }
        /* stop on the first solid tile in its column, or on the floor */
        var col = Math.floor((b.x + b.w / 2) / T.TILE);
        var row = Math.floor((b.y + b.h) / T.TILE);
        var solid = row >= 0 && row < T.ROWS && LC.Collision.solidAt(col, row);
        if (solid || b.y + b.h >= T.ROWS * T.TILE) {
          b.y = row * T.TILE - b.h;
          b.y = Math.max(b.homeY, b.y);
          LC.Audio.play('slam');
          Boss.hitPlayer();
          if (b.dead || b.summon) { Boss.afterHit(b); return; }
          b.mode = 'impact';
          b.t = 0;
        }
        return;
      }

      if (b.mode === 'impact') {
        if (b.t >= T.BOSS_IMPACT_HOLD) { b.mode = 'recoil'; b.t = 0; }
        return;
      }

      if (b.mode === 'recoil') {
        b.y -= T.BOSS_RECOIL * dt;
        if (b.y <= b.homeY) { b.y = b.homeY; b.mode = 'hover'; b.t = 0; }
      }
    }
  };

  LC.Boss = Boss;
})(window.LC = window.LC || {});
