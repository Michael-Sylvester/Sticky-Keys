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
      Render.intro();
      Render.boss();
      Render.dispensers();
      Render.ink();
      Render.enemies();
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

    /* ---- the intro ------------------------------------------------------
       A stranger alone on the page. The word comes down on it. Played once,
       at the top of the fight, and any key cuts it short. */
    intro: function () {
      var S = LC.S, T = LC.T;
      if (S.mode !== 'intro') return;
      var t = S.introT;
      var word = (S.room && S.room.boss && S.room.boss.word) || T.BOSS_WORD;
      /* world coordinates: the scene plays at the middle of the arena */
      var cx = (S.roomW * T.TILE) / 2;
      var groundY = 15 * T.TILE;

      var squashed = t >= T.INTRO_HIT;
      var flat = squashed ? Math.min(1, (t - T.INTRO_HIT) / 0.18) : 0;

      /* the stranger, flattening where it stands */
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = T.C.ink;
      ctx.font = 'bold 42px Georgia, serif';
      ctx.translate(cx, groundY - 4);
      ctx.scale(1 + flat * 0.9, 1 - flat * 0.55);
      ctx.fillText('a', 0, 0);
      ctx.restore();

      /* the word: down, then back up */
      var drop = 0;
      if (t > T.INTRO_DROP) {
        var k = Math.min(1, (t - T.INTRO_DROP) / (T.INTRO_HIT - T.INTRO_DROP));
        drop = k * 200;
        if (squashed) {
          var up = Math.min(1, (t - T.INTRO_HIT) / (T.INTRO_LEN - T.INTRO_HIT));
          drop = 200 * (1 - up);
        }
      }

      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = 'bold ' + T.BOSS_H + 'px Georgia, serif';
      ctx.fillStyle = T.C.front;
      ctx.shadowColor = 'rgba(192,36,24,0.6)';
      ctx.shadowBlur = 22;
      ctx.fillText(word, cx, 150 + drop);
      ctx.restore();

      /* the impact flash */
      if (squashed && t - T.INTRO_HIT < 0.14) {
        ctx.save();
        ctx.globalAlpha = 1 - (t - T.INTRO_HIT) / 0.14;
        ctx.fillStyle = 'rgba(192,36,24,0.30)';
        ctx.fillRect(0, 0, T.W, T.H);
        ctx.restore();
      }


    },

    /* ---- the boss ------------------------------------------------------
       A red all-caps word, with the landing band telegraphed on the floor and
       a life bar above it. */
    boss: function () {
      var S = LC.S, T = LC.T, b = S.boss;
      if (!b) return;
      if (S.mode === 'intro') return;   // the intro draws its own word
      var t = performance.now();

      /* the telegraph: a band on the floor where it will come down */
      if (b.mode === 'telegraph' || b.mode === 'descend') {
        var floorY = T.ROWS * T.TILE - T.TILE;
        ctx.save();
        ctx.fillStyle = 'rgba(192,36,24,' + (b.mode === 'descend' ? 0.30 : 0.16) + ')';
        ctx.fillRect(b.targetX, b.y + b.h, b.w, Math.max(0, floorY - (b.y + b.h)));
        ctx.restore();
      }

      /* the word, or the pieces of it once it is done */
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = T.C.front;
      ctx.shadowColor = 'rgba(192,36,24,0.5)';
      ctx.shadowBlur = 18 + 6 * Math.sin(t / 240);

      if (b.mode === 'dying') {
        var k = Math.min(1, b.t / T.BOSS_DEATH_HOLD);
        ctx.font = 'bold ' + (b.h - 6) + 'px Georgia, serif';
        for (var i = 0; i < b.word.length; i++) {
          /* each letter falls a little further, shrinks, and fades */
          var drift = k * (26 + i * 13);
          var shr = 1 - k * 0.55;
          ctx.globalAlpha = Math.max(0, 1 - k * 1.15);
          ctx.font = 'bold ' + Math.round((b.h - 6) * shr) + 'px Georgia, serif';
          ctx.fillText(b.word[i],
                       b.x + (i + 0.5) * T.BOSS_CHAR_W + (i - 1.5) * k * 14,
                       b.y + b.h / 2 + drift);
        }
        ctx.globalAlpha = 1;
      } else if (b.mode === 'summon') {
        var s2 = 1 + 0.16 * Math.sin(b.t * 18);
        ctx.globalAlpha = 0.85 + 0.15 * Math.sin(b.t * 24);
        ctx.shadowBlur = 34;
        ctx.font = 'bold ' + Math.round((b.h - 6) * s2) + 'px Georgia, serif';
        ctx.fillText(b.word, b.x + b.w / 2, b.y + b.h / 2);
        ctx.globalAlpha = 1;
      } else {
        ctx.font = 'bold ' + (b.h - 6) + 'px Georgia, serif';
        ctx.fillText(b.word, b.x + b.w / 2, b.y + b.h / 2);
      }
      ctx.restore();

      /* the life bar */
      if (b.mode === 'dying') return;
      var lw = 150, lx = T.W / 2 - lw / 2, ly = 236;
      ctx.save();
      ctx.fillStyle = 'rgba(27,24,21,0.14)';
      ctx.fillRect(lx - 2, ly - 2, lw + 4, 10);
      ctx.fillStyle = T.C.front;
      ctx.fillRect(lx, ly, lw * (b.lives / b.maxLives), 6);
      ctx.restore();
    },

    /* ---- ink boxes -----------------------------------------------------
       A squat box on the surface with ink visible inside it and a spout on
       top, so it reads as a thing that makes ink rather than a drop itself. */
    dispensers: function () {
      var S = LC.S, T = LC.T;
      if (!S.dispensers) return;
      for (var i = 0; i < S.dispensers.length; i++) {
        var b = S.dispensers[i];
        var w = T.DISPENSER_W, h = T.DISPENSER_H;
        var x = b.x + (T.TILE - w) / 2, y = b.y - h;
        var ready = b.t / b.period;

        ctx.save();
        /* the body */
        ctx.fillStyle = T.C.ink;
        ctx.globalAlpha = 0.92;
        ctx.fillRect(x, y, w, h);
        /* the spout */
        ctx.fillRect(x + w / 2 - 3, y - 5, 6, 5);
        /* the ink level inside, filling as the next drop gathers */
        ctx.globalAlpha = 1;
        ctx.fillStyle = T.C.paper || '#efe9dc';
        ctx.fillRect(x + 3, y + 3, w - 6, h - 6);
        ctx.fillStyle = T.C.ink;
        var lvl = (h - 6) * (0.25 + 0.75 * ready);
        ctx.fillRect(x + 3, y + h - 3 - lvl, w - 6, lvl);

        /* the label, so the box says what it is for */
        ctx.textAlign = 'center';
        ctx.font = 'bold 10px Georgia, serif';
        ctx.globalAlpha = 0.62 + ready * 0.3;
        ctx.fillText(LC.Text.dispenser, x + w / 2, y - 9);
        ctx.textAlign = 'left';
        ctx.restore();
      }
    },

    /* ---- ink ----------------------------------------------------------- */
    ink: function () {
      var S = LC.S, T = LC.T;
      if (!S.ink) return;
      var t = S.time;
      for (var i = 0; i < S.ink.length; i++) {
        var k = S.ink[i];
        if (k.taken) continue;
        var y = k.y - Math.sin(t * 2.2 + k.phase * 6.28) * 3;
        ctx.save();
        ctx.fillStyle = T.C.ink;
        var alpha = 0.9;
        if (k.life !== undefined && k.life < T.INK_BLINK) {
          alpha = 0.35 + 0.35 * (0.5 + 0.5 * Math.sin(t * 0.022));
        }
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(k.x, y, k.r, 0, Math.PI * 2);
        ctx.fill();
        /* the point of the nib, so it reads as a drop rather than a dot */
        ctx.beginPath();
        ctx.moveTo(k.x, y - k.r * 2.1);
        ctx.lineTo(k.x - k.r * 0.62, y - k.r * 0.35);
        ctx.lineTo(k.x + k.r * 0.62, y - k.r * 0.35);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    },

    /* the menu button, in screen space */
    menuRect: function () {
      var T = LC.T;
      return { x: T.W - 84, y: 52, w: 62, h: 22 };
    },

    /* ---- context bridge for the screen layer --------------------------- */
    screenCtx: function (what) {
      if (what === 'save') ctx.save();
      else if (what === 'left') { ctx.textAlign = 'left'; ctx.restore(); }
    },

    /* ---- patrols ------------------------------------------------------- */
    enemies: function () {
      var S = LC.S, T = LC.T;
      if (!S.enemies) return;
      for (var i = 0; i < S.enemies.length; i++) {
        var e = S.enemies[i];
        ctx.save();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'alphabetic';
        ctx.font = 'bold ' + Math.round(e.h * 0.95) +
          'px "Old English Text MT", "UnifrakturMaguntia", Georgia, serif';
        ctx.fillStyle = T.C.ink;
        ctx.shadowColor = 'rgba(192,36,24,0.55)';
        ctx.shadowBlur = 12;
        ctx.fillText(e.glyph, e.x + e.w / 2, e.y + e.h);
        ctx.restore();
      }
    },

    /* ---- the dots: the way on, inside a level ---------------------------
       A room in the middle of a level has no margin to reach, so it marks its
       end with three dots sitting on the surface. They lift and brighten as
       the player closes on them, which reads as "jump onto these". */
    dots: function (g) {
      var T = LC.T, S = LC.S, p = S.p;
      var t = performance.now();
      var cx = g.x + g.w / 2;
      var cy = g.y + g.h - 22;
      var pulse = 0.5 + 0.5 * Math.sin(t / 300);
      var near = p ? Math.max(0, 1 - Math.abs((p.x + T.P_W / 2) - cx) / 220) : 0;

      ctx.save();
      ctx.fillStyle = T.C.goal;
      for (var i = -1; i <= 1; i++) {
        ctx.globalAlpha = 0.38 + pulse * 0.34 + near * 0.22;
        ctx.beginPath();
        ctx.arc(cx + i * 19, cy - near * 5 - pulse * 2 * (i === 0 ? 1 : 0.6),
                4.2 + near * 0.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    },

    /* ---- the margin ---------------------------------------------------- */
    goal: function () {
      var T = LC.T;
      /* inside a level there is nothing to reach yet: the room simply ends.
         Only the last room of a level shows the margin. */
      if (!LC.S.room || !LC.S.room.goal) return;
      if (LC.S.room.noMargin) return;
      if (!LC.Rooms.isLevelEnd(LC.S.roomIndex)) {
        Render.dots(LC.Rooms.goalRect());
        return;
      }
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
      if (S.mode === 'intro') return;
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

      /* the lost capacity sits at the end of the track as a hatched stub */
      var cap = p ? (p.meterMax || T.METER_MAX) : T.METER_MAX;
      var capW = mw * (cap / T.METER_MAX);
      if (cap < T.METER_MAX) {
        ctx.fillStyle = 'rgba(192,36,24,0.20)';
        ctx.fillRect(mx + capW, my, mw - capW, mh);
      }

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
      var lv = LC.Rooms.levelOf(S.roomIndex);
      var lvTotal = LC.Rooms.levelCount();
      var ri = LC.Rooms.roomInLevel(S.roomIndex);
      var where = ri.of > 1 ? '  ·  room ' + ri.n + ' / ' + ri.of : '';
      ctx.fillText('level ' + lv + ' / ' + lvTotal + where, T.W - 26, my + 13);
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

      /* a room's hint stays on screen for as long as the player is in it */
      if (S.mode === 'play' && S.room && S.room.hint) {
        ctx.globalAlpha = 0.5;
        ctx.fillStyle = T.C.ink;
        ctx.font = 'italic 15px Georgia, serif';
        /* the first room also carries the tutorial block, so its hint sits below it */
      ctx.fillText(S.room.hint, T.W / 2, S.roomIndex === 0 ? 184 : 104);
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
        ctx.fillStyle = 'rgba(14,13,12,0.92)';
        ctx.fillRect(0, 0, T.W, T.H);

        ctx.fillStyle = '#f2ece0';
        ctx.font = 'bold 40px Georgia, serif';
        ctx.fillText(LC.Text.endHeading, T.W / 2, 176);

        ctx.font = '17px Georgia, serif';
        ctx.fillStyle = 'rgba(242,236,224,0.82)';
        for (var b = 0; b < LC.Text.endBody.length; b++) {
          ctx.fillText(LC.Text.endBody[b], T.W / 2, 230 + b * 28);
        }

        ctx.font = 'italic 17px Georgia, serif';
        ctx.fillStyle = 'rgba(242,236,224,0.62)';
        ctx.fillText(LC.Text.endNext, T.W / 2, 356);
        ctx.fillText(LC.Text.endNext2, T.W / 2, 382);

        ctx.font = 'bold 26px Georgia, serif';
        ctx.fillStyle = '#f2ece0';
        ctx.fillText(LC.Text.endThanks, T.W / 2, 452);

        ctx.font = '14px Georgia, serif';
        ctx.fillStyle = 'rgba(242,236,224,0.55)';
        ctx.fillText(LC.Text.endPrompt, T.W / 2, 512);
      }

      /* the controls, on screen at all times */
      if (S.mode !== 'done') {
        ctx.globalAlpha = 0.40;
        ctx.fillStyle = T.C.ink;
        ctx.font = '12px Georgia, serif';
        ctx.fillText(LC.Text.legend1, T.W / 2, T.H - 30);
        ctx.fillText(LC.Text.legend2, T.W / 2, T.H - 13);
        ctx.globalAlpha = 1;
      }

      ctx.restore();
    }
  };

  LC.Render = Render;
})(window.LC = window.LC || {});
