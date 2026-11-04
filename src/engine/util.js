/* ============================================================================
   UTIL — small pure helpers.
   ========================================================================= */
(function (LC) {
  'use strict';

  LC.util = {
    clamp: function (v, a, b) { return v < a ? a : (v > b ? b : v); },

    lerp: function (a, b, t) { return a + (b - a) * t; },

    /* exponential smoothing that behaves the same at any framerate */
    damp: function (a, b, rate, dt) { return a + (b - a) * Math.min(1, rate * dt); },

    overlap: function (a, b) {
      return a.x < b.x + b.w && a.x + a.w > b.x &&
             a.y < b.y + b.h && a.y + a.h > b.y;
    },

    rand: function (a, b) { return a + Math.random() * (b - a); }
  };
})(window.LC = window.LC || {});
