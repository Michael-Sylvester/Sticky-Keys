/* ============================================================================
   RENDER — everything is drawn with canvas primitives and real type.
   No sprite sheets, no atlas. The whole art direction is "a page of type".

   Draw order: backdrop -> lines -> margin -> caps front -> particles -> player
              -> vignette -> hud -> overlays
   ========================================================================= */
(function (LC) {
  'use strict';

  var ctx = null;

  var Render = {

    init: function (context) { ctx = context; },

    frame: function () {
      var S = LC.S, T = LC.T;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, T.W, T.H);
      ctx.fillStyle = T.C.paper;
      ctx.fillRect(0, 0, T.W, T.H);

      var sh = LC.Fx.offset();

      ctx.save();
      ctx.translate(sh.x, sh.y);
      ctx.scale(T.ZOOM, T.ZOOM);
      ctx.translate(-S.cam.x, -S.cam.y);

      Render.backdrop();
      Render.world();
      Render.goal();
      Render.front();
      LC.Particles.draw(ctx);
      if (S.mode === 'play' || S.mode === 'dead' || S.mode === 'win') Render.player();

      ctx.restore();

      Render.vignette();
      Render.hud();
      Render.overlays();
    },

    /* ---- background ---------------------------------------------------- */
    backdrop: function () {
      var S = LC.S, T = LC.T;
      var x0 = S.cam.x - 40, x1 = S.cam.x + T.VIEW_W + 40;

      /* ruled page lines */
      ctx.strokeStyle = 'rgba(27,24,21,0.06)';
      ctx.lineWidth = 1;
      for (var y = 0; y <= T.ROWS; y++) {
        ctx.beginPath();
        ctx.moveTo(x0, y * T.TILE + 0.5);
        ctx.lineTo(x1, y * T.TILE + 0.5);
        ctx.stroke();
      }

      /* faded watermark */
      ctx.save();
      ctx.globalAlpha = 0.05;
      ctx.fillStyle = T.C.ink;
      ctx.font = 'italic 120px Georgia, serif';
      ctx.fillText(LC.Text.watermark1, 60, 170);
      ctx.fillText(LC.Text.watermark2, 120, 330);
      ctx.restore();

      /* the margin rule */
      ctx.strokeStyle = 'rgba(31,122,77,0.09)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(S.roomW * T.TILE - 46, 0);
      ctx.lineTo(S.roomW * T.TILE - 46, T.WORLD_H);
      ctx.stroke();
    },

    /* ---- platforms ----------------------------------------------------- */
    seg: function (row, tx0, tx1, cracked, caps) {
      var T = LC.T, C = T.C;
      var x = tx0 * T.TILE, w = (tx1 - tx0 + 1) * T.TILE;
      var raise = caps ? 8 : 0;
      var y = row * T.TILE - raise;

      if (cracked) {
        ctx.fillStyle = caps ? '#5a2a20' : C.cracked;
        ctx.fillRect(x, y, w, T.TILE);
        ctx.strokeStyle = caps ? 'rgba(255,180,160,0.5)' : 'rgba(242,236,224,0.35)';
        ctx.lineWidth = 1.5;
        for (var i = x + 10; i < x + w; i += 24) {
          ctx.beginPath();
          ctx.moveTo(i, y + 3);
          ctx.lineTo(i + 7, y + T.TILE - 4);
          ctx.stroke();
        }
      } else {
        ctx.fillStyle = caps ? C.capsBar : C.ink;
        ctx.fillRect(x, y, w, T.TILE);
        ctx.fillStyle = caps ? 'rgba(255,190,170,0.45)' : 'rgba(242,236,224,0.26)';
        ctx.fillRect(x, y, w, 3);
      }

      /* the line of type living inside the platform */
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, w, T.TILE);
      ctx.clip();
      ctx.font = '18px Georgia, "Times New Roman", serif';
      ctx.fillStyle = caps ? 'rgba(255,205,190,0.30)' : 'rgba(242,236,224,0.20)';
      var txt = caps ? LC.Text.pangram.toUpperCase() : LC.Text.pangram;
      var step = txt.length * 9.2;
      var off = (row * 97) % step;
      for (var n = -1; n < Math.ceil(w / step) + 2; n++)
        ctx.fillText(txt, x - off + n * step, y + 24);
      ctx.restore();
    },

    /* a switch hangs on a cable from the machinery above the page */
    switchTile: function (row, tx) {
      var T = LC.T, C = T.C;
      var x = tx * T.TILE + T.TILE / 2;
      var y = row * T.TILE;
      var pressed = LC.Doors.isPressed(tx, row);
      var knobY = y + (pressed ? 12 : 21);

      ctx.save();

      ctx.strokeStyle = 'rgba(27,24,21,0.22)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, knobY - 7);
      ctx.stroke();

      if (!pressed) {
        ctx.strokeStyle = 'rgba(143,35,24,0.20)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, knobY, 13, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.fillStyle = pressed ? 'rgba(27,24,21,0.22)' : C.capsBar;
      ctx.beginPath();
      ctx.arc(x, knobY, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    },

    world: function () {
      var S = LC.S;
      for (var r = 0; r < LC.T.ROWS; r++) {
        var c = 0;
        while (c < S.roomW) {
          var t = S.grid[r][c];
          if (!t) { c++; continue; }
          if (t === 3) { Render.switchTile(r, c); c++; continue; }
          var caps = LC.Front.isCaps(c);
          var c2 = c;
          while (c2 + 1 < S.roomW && S.grid[r][c2 + 1] === t &&
                 LC.Front.isCaps(c2 + 1) === caps) c2++;
          Render.seg(r, c, c2, t === 2, caps);
          c = c2 + 1;
        }
      }
    },

    /* ---- the margin ---------------------------------------------------- */
    goal: function () {
      var T = LC.T;
      var g = LC.Rooms.goalRect();
      var pulse = 0.5 + 0.5 * Math.sin(performance.now() / 380);

      ctx.save();
      ctx.strokeStyle = T.C.goal;
      ctx.globalAlpha = 0.5 + pulse * 0.35;
      ctx.lineWidth = 3;
      ctx.setLineDash([10, 7]);
      ctx.beginPath();
      ctx.moveTo(g.x + g.w / 2, 0);
      ctx.lineTo(g.x + g.w / 2, T.WORLD_H);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.globalAlpha = 0.9;
      ctx.fillStyle = T.C.goal;
      ctx.font = 'bold 13px Georgia, serif';
      ctx.save();
      ctx.translate(g.x + g.w / 2 + 4, 44);
      ctx.rotate(Math.PI / 2);
      ctx.fillText(LC.Text.margin, 0, 0);
      ctx.restore();
      ctx.restore();
    },

    /* ---- the caps front ------------------------------------------------ */
    front: function () {
      var S = LC.S, T = LC.T, f = S.f;
      if (!f) return;
      var fx = f.x;

      /* the wash over everything already retyped */
      ctx.save();
      ctx.fillStyle = 'rgba(192,36,24,0.085)';
      ctx.fillRect(S.cam.x - 60, 0, Math.max(0, fx - (S.cam.x - 60)), T.WORLD_H);
      ctx.restore();

      var g = ctx.createLinearGradient(fx - 34, 0, fx + 14, 0);
      g.addColorStop(0, 'rgba(192,36,24,0)');
      g.addColorStop(0.55, 'rgba(192,36,24,0.30)');
      g.addColorStop(1, 'rgba(210,44,28,0.95)');
      ctx.fillStyle = g;
      ctx.fillRect(fx - 34, 0, 48, T.WORLD_H);

      ctx.fillStyle = f.moving ? T.C.frontEdge : T.C.frontEdgePaused;
      ctx.fillRect(fx, 0, 6, T.WORLD_H);

      /* jagged teeth */
      ctx.fillStyle = f.moving ? 'rgba(232,59,35,0.85)' : 'rgba(168,48,28,0.7)';
      for (var y = 0; y < T.WORLD_H; y += 28) {
        ctx.beginPath();
        ctx.moveTo(fx - 14, y);
        ctx.lineTo(fx, y + 14);
        ctx.lineTo(fx - 14, y + 28);
        ctx.closePath();
        ctx.fill();
      }
    },

    /* ---- the player ---------------------------------------------------- */
    player: function () {
      var S = LC.S, T = LC.T, p = S.p;
      var h = LC.Player.height();
      var cx = p.x + T.P_W / 2;
      var feet = p.y + h;

      var sq = p.squash;
      var sy = 1 + 0.30 * sq;
      var sx = 1 - 0.18 * sq;

      ctx.save();
      ctx.translate(cx, feet);
      ctx.scale(sx, sy);
      ctx.translate(-cx, -feet);

      ctx.shadowColor = 'rgba(28,95,216,0.5)';
      ctx.shadowBlur = 16;
      ctx.fillStyle = p.locked ? T.C.playerLocked : T.C.player;

      if (p.tall) {
        /* a capital I: a bar with serifs */
        ctx.fillRect(cx - 6, p.y + 8, 12, h - 14);
        ctx.fillRect(cx - 10, p.y + 2, 20, 6);
        ctx.fillRect(cx - 11, feet - 9, 22, 9);
      } else {
        /* a lowercase i: a stem and a dot */
        ctx.fillRect(cx - 4, p.y + 10, 8, h - 10);
        ctx.beginPath();
        ctx.arc(cx, p.y + 5, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      /* an eye, so it reads as a creature and not a rectangle */
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      if (p.tall) ctx.fillRect(cx - 2, p.y + 20, 4, 4);
      else ctx.fillRect(cx - 1.5, p.y + 18, 3, 3);
    },

    vignette: function () {
      var T = LC.T;
      var vg = ctx.createRadialGradient(T.W / 2, T.H / 2, T.H * 0.35,
                                        T.W / 2, T.H / 2, T.H * 0.95);
      vg.addColorStop(0, 'rgba(0,0,0,0)');
      vg.addColorStop(1, 'rgba(40,30,20,0.16)');
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, T.W, T.H);
    },

    /* ---- hud ----------------------------------------------------------- */
    hud: function () {
      var S = LC.S, T = LC.T, p = S.p;
      var mx = 26, my = 24, mw = 210, mh = 15;

      ctx.save();

      ctx.fillStyle = 'rgba(27,24,21,0.12)';
      ctx.fillRect(mx - 2, my - 2, mw + 4, mh + 4);

      var frac = p ? p.meter / T.METER_MAX : 1;
      ctx.fillStyle = frac > 0.55 ? '#1c5fd8' : (frac > 0.25 ? '#c98a1a' : '#c02418');
      ctx.fillRect(mx, my, mw * frac, mh);

      ctx.fillStyle = T.C.ink;
      ctx.font = 'bold 12px Georgia, serif';
      ctx.fillText(LC.Text.hudMeter, mx, my - 8);

      ctx.font = 'bold 30px Georgia, serif';
      ctx.fillStyle = (p && p.tall) ? T.C.ink : 'rgba(27,24,21,0.32)';
      ctx.fillText((p && p.tall) ? 'I' : 'i', mx + mw + 22, my + 16);

      ctx.textAlign = 'right';
      ctx.font = '12px Georgia, serif';
      ctx.fillStyle = 'rgba(27,24,21,0.55)';
      ctx.fillText((S.roomIndex + 1) + ' / ' + LC.Rooms.count(), T.W - 26, my + 13);
      if (S.f) ctx.fillText(LC.Text.hudSpeed + Math.round(S.f.speed), T.W - 26, my + 31);
      ctx.textAlign = 'left';

      ctx.restore();
    },

    /* ---- overlays ------------------------------------------------------ */
    overlays: function () {
      var S = LC.S, T = LC.T;

      ctx.save();
      ctx.textAlign = 'center';

      if (S.bannerT > 0 && S.mode === 'play') {
        ctx.globalAlpha = Math.min(1, S.bannerT / 0.6);
        ctx.fillStyle = 'rgba(27,24,21,0.78)';
        ctx.font = 'italic 26px Georgia, serif';
        ctx.fillText(S.room.name, T.W / 2, 74);

        if (S.roomIndex === 0) {
          ctx.font = '14px Georgia, serif';
          ctx.fillStyle = 'rgba(27,24,21,0.55)';
          ctx.fillText(LC.Text.tutorial1, T.W / 2, 102);
          ctx.fillText(LC.Text.tutorial2, T.W / 2, 122);
          ctx.font = 'italic 12px Georgia, serif';
          ctx.fillStyle = 'rgba(27,24,21,0.38)';
          ctx.fillText(LC.Text.tutorial3, T.W / 2, 142);
        }
        ctx.globalAlpha = 1;
      }

      if (S.mode === 'dead') {
        ctx.globalAlpha = Math.min(1, S.stateT / 0.25);
        ctx.fillStyle = 'rgba(192,36,24,0.10)';
        ctx.fillRect(0, 0, T.W, T.H);
        ctx.fillStyle = '#8f2318';
        ctx.font = 'bold 44px Georgia, serif';
        ctx.fillText(S.msg, T.W / 2, T.H / 2 - 4);
        ctx.font = 'italic 17px Georgia, serif';
        ctx.fillStyle = 'rgba(27,24,21,0.65)';
        ctx.fillText(LC.Text.deathRetry, T.W / 2, T.H / 2 + 34);
        ctx.globalAlpha = 1;
      }

      if (S.mode === 'win') {
        ctx.globalAlpha = Math.min(1, S.stateT / 0.3);
        ctx.fillStyle = 'rgba(31,122,77,0.10)';
        ctx.fillRect(0, 0, T.W, T.H);
        ctx.fillStyle = '#1f7a4d';
        ctx.font = 'bold 40px Georgia, serif';
        ctx.fillText(LC.Text.winLine, T.W / 2, T.H / 2);
        ctx.globalAlpha = 1;
      }

      if (S.mode === 'done') {
        ctx.fillStyle = 'rgba(14,13,12,0.9)';
        ctx.fillRect(0, 0, T.W, T.H);
        ctx.fillStyle = '#f2ece0';
        ctx.font = 'italic 20px Georgia, serif';
        ctx.fillText(LC.Text.endLine, T.W / 2, T.H / 2 - 42);
        ctx.font = 'bold 52px Georgia, serif';
        ctx.fillText(LC.Text.title, T.W / 2, T.H / 2 + 22);
        ctx.font = '15px Georgia, serif';
        ctx.fillStyle = 'rgba(242,236,224,0.6)';
        ctx.fillText(LC.Text.endPrompt, T.W / 2, T.H / 2 + 64);
      }

      ctx.restore();
    }
  };

  LC.Render = Render;
})(window.LC = window.LC || {});
