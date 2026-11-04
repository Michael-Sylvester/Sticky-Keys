/* ============================================================================
   PARTICLES — ink flecks. Deliberately cheap: plain objects, fixed pool rules,
   no allocation in the hot loop beyond the burst itself.
   ========================================================================= */
(function (LC) {
  'use strict';

  var Particles = {
    burst: function (x, y, n, col, spd) {
      var S = LC.S;
      for (var i = 0; i < n; i++) {
        var a = Math.random() * Math.PI * 2;
        var s = spd * (0.4 + Math.random());
        S.particles.push({
          x: x, y: y,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s - 60,
          life: 0.5 + Math.random() * 0.4,
          max: 0.9,
          col: col,
          r: 1.5 + Math.random() * 2.5
        });
      }
    },

    clear: function () { LC.S.particles.length = 0; },

    update: function (dt) {
      var list = LC.S.particles;
      for (var i = list.length - 1; i >= 0; i--) {
        var q = list[i];
        q.vy += 900 * dt;
        q.x += q.vx * dt;
        q.y += q.vy * dt;
        q.life -= dt;
        if (q.life <= 0) list.splice(i, 1);
      }
    },

    draw: function (ctx) {
      var list = LC.S.particles;
      for (var i = 0; i < list.length; i++) {
        var q = list[i];
        ctx.globalAlpha = Math.max(0, q.life / q.max);
        ctx.fillStyle = q.col;
        ctx.fillRect(q.x - q.r / 2, q.y - q.r / 2, q.r, q.r);
      }
      ctx.globalAlpha = 1;
    }
  };

  LC.Particles = Particles;
})(window.LC = window.LC || {});
