/* ============================================================================
   CAMERA — follows the player, clamped to the room.
   The player sits at CAM_LEAD_X across and CAM_LEAD_Y down, which is why
   you can see the space you are about to jump into rather than where you were.
   ========================================================================= */
(function (LC) {
  'use strict';

  var Camera = {
    target: function (p, roomW, T) {
      var tx = p.x + T.P_W / 2 - T.VIEW_W * T.CAM_LEAD_X;
      var ty = p.y + (p.tall ? T.H_TALL : T.H_SMALL) - T.VIEW_H * T.CAM_LEAD_Y;
      return {
        x: LC.util.clamp(tx, 0, Math.max(0, roomW * T.TILE - T.VIEW_W)),
        y: LC.util.clamp(ty, 0, Math.max(0, T.WORLD_H - T.VIEW_H))
      };
    },

    /* instant placement, used when a room loads */
    snap: function (p, roomW, T) {
      var t = Camera.target(p, roomW, T);
      LC.S.cam.x = t.x;
      LC.S.cam.y = t.y;
    },

    update: function (dt) {
      var S = LC.S, T = LC.T;
      if (!S.p) return;
      var t = Camera.target(S.p, S.roomW, T);
      S.cam.x = LC.util.damp(S.cam.x, t.x, T.CAM_FOLLOW, dt);
      S.cam.y = LC.util.damp(S.cam.y, t.y, T.CAM_FOLLOW, dt);
    }
  };

  LC.Camera = Camera;
})(window.LC = window.LC || {});
