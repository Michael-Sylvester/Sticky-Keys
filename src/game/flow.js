/* ============================================================================
   FLOW — the mode machine: play / dead / win / done.
   Owns the win check, the restart tempo, and the debug commands.
   ========================================================================= */
(function (LC) {
  'use strict';

  var Flow = {

    init: function () {
      LC.Input.onShiftPress = function () { LC.Player.press(); };
      LC.Input.onShiftRelease = function () { LC.Player.release(); };
      LC.Input.onCommand = Flow.command;
    },

    start: function () {
      LC.Rooms.load(0);
    },

    die: function (message) {
      var S = LC.S;
      if (S.mode !== 'play') return;
      S.mode = 'dead';
      S.stateT = 0;
      S.msg = message;
      LC.Fx.shake(13);
      LC.Audio.play('death');
      LC.Particles.burst(S.p.x + LC.T.P_W / 2, S.p.y + LC.Player.height() / 2,
                         22, LC.T.C.front, 260);
    },

    command: function (k) {
      var S = LC.S;

      if (k === 'KeyR') { LC.Rooms.load(S.roomIndex); return; }
      if (k === 'KeyN') { LC.Rooms.load((S.roomIndex + 1) % LC.Rooms.count()); return; }

      /* live difficulty tuning: [ and ] change the caps speed in this room */
      if (k === 'BracketLeft' && S.f) { S.f.speed = Math.max(20, S.f.speed - 10); return; }
      if (k === 'BracketRight' && S.f) { S.f.speed += 10; return; }

      if (k === 'KeyM') { LC.Audio.setMuted(!LC.Audio.isMuted()); return; }

      if (k === 'Enter' && S.mode === 'done') { LC.Rooms.load(0); return; }
    },

    update: function (dt) {
      var S = LC.S, T = LC.T;

      S.time += dt;
      S.frames++;

      switch (S.mode) {

        case 'dead':
          S.stateT += dt;
          if (S.stateT > T.DEATH_HOLD) LC.Rooms.load(S.roomIndex);
          LC.Camera.update(dt);
          LC.Particles.update(dt);
          LC.Fx.update(dt);
          return;

        case 'win':
          S.stateT += dt;
          LC.Camera.update(dt);
          LC.Particles.update(dt);
          LC.Fx.update(dt);
          if (S.stateT > T.WIN_HOLD) {
            if (S.roomIndex + 1 < LC.Rooms.count()) LC.Rooms.load(S.roomIndex + 1);
            else S.mode = 'done';
          }
          return;

        case 'done':
          LC.Particles.update(dt);
          LC.Fx.update(dt);
          return;
      }

      /* ---- playing ----------------------------------------------------- */
      LC.Player.update(dt);
      if (S.mode !== 'play') return;          // player may have died just now

      LC.Doors.update();

      LC.Front.update(dt);
      if (S.mode !== 'play') return;

      var body = { x: S.p.x, y: S.p.y, w: T.P_W, h: LC.Player.height() };
      if (LC.util.overlap(body, LC.Rooms.goalRect())) {
        S.mode = 'win';
        S.stateT = 0;
        LC.Audio.play('win');
        LC.Particles.burst(S.p.x + T.P_W / 2, S.p.y + LC.Player.height() / 2,
                           26, T.C.goal, 240);
        LC.Fx.shake(6);
      }

      if (S.bannerT > 0) S.bannerT -= dt;

      LC.Camera.update(dt);
      LC.Particles.update(dt);
      LC.Fx.update(dt);
    }
  };

  LC.Flow = Flow;
})(window.LC = window.LC || {});
