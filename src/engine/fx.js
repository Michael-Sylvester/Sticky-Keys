/* ============================================================================
   FX — screen shake. One place, so every impact in the game agrees on it.
   ========================================================================= */
(function (LC) {
  'use strict';

  LC.Fx = {
    shake: function (magnitude) {
      var S = LC.S;
      S.shakeMag = Math.max(S.shakeMag, magnitude);
      S.shakeT = LC.T.SHAKE_TIME;
    },

    update: function (dt) {
      var S = LC.S;
      if (S.shakeT > 0) {
        S.shakeT -= dt;
        if (S.shakeT <= 0) S.shakeMag = 0;
      }
    },

    /* current pixel offset, random per frame */
    offset: function () {
      var S = LC.S;
      if (S.shakeT <= 0) return { x: 0, y: 0 };
      var m = S.shakeMag * (S.shakeT / LC.T.SHAKE_TIME);
      return { x: (Math.random() - 0.5) * m * 2, y: (Math.random() - 0.5) * m * 2 };
    }
  };
})(window.LC = window.LC || {});
