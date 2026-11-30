/* ============================================================================
   SCREENS — the menu layer above the game.

   Modes: 'menu', 'story', 'about'. The world is already loaded behind them, so
   the room itself is the backdrop. Nothing in the flow advances while one of
   these is up; the play/dead/win machine is untouched.

   Progress is saved to localStorage as the next room to play, written when a
   room is won. Continue is only offered when that key exists.
   ========================================================================= */
(function (LC) {
  'use strict';

  var SAVE_KEY = 'stickykeys.room';

  var TITLE = 'STICKY KEYS';
  var SUB = 'you are the last lowercase letter on a page being retyped in caps';
  var STORY = [
    'The page is being retyped.',
    '',
    'Everything on it is becoming a capital.',
    '',
    'You are the last small letter that has not been found.',
    'SHIFT is the only thing you have: it makes you tall, it makes you',
    'heavy, and it makes you slow.',
    '',
    'Reach the margin.'
  ];
  var ABOUT = [
    'A one-button platformer about holding SHIFT.',
    '',
    'ARROWS   move',
    'SHIFT    hold to spring up and become capital. release to shrink.',
    '         capital is heavy, slow, and breaks lines. lowercase is quick.',
    '         stay capital too long and you LOCK.',
    '',
    'Ink is the only way to fill the bar back up.',
    '',
    'Game Off 2026 - theme: SHIFT',
    'made with vanilla JavaScript and a canvas'
  ];

  var ctx = null;

  var Screen = {

    /* given the canvas context once, at boot */
    init: function (context) { ctx = context; },

    open: function () {
      LC.Rooms.load(0);          // the room is the backdrop
      LC.S.mode = 'menu';
      LC.S.menuIdx = 0;
    },

    hasSave: function () {
      try { return localStorage.getItem(SAVE_KEY) !== null; } catch (e) { return false; }
    },

    savedRoom: function () {
      try {
        var v = localStorage.getItem(SAVE_KEY);
        var n = v === null ? 0 : parseInt(v, 10);
        if (!isFinite(n) || n < 0) n = 0;
        return Math.min(n, LC.Rooms.count() - 1);
      } catch (e) { return 0; }
    },

    save: function (roomIndex) {
      try {
        localStorage.setItem(SAVE_KEY, String(Math.max(0, roomIndex)));
      } catch (e) { /* private mode: no save, no complaint */ }
    },

    items: function () {
      var out = [{ id: 'start', label: 'START GAME' }];
      if (Screen.hasSave()) out.push({ id: 'continue', label: 'CONTINUE' });
      out.push({ id: 'about', label: 'ABOUT' });
      return out;
    },

    /* where each menu item sits, in screen space. The renderer draws at these
       coordinates and the mouse is tested against them, so the two cannot
       drift apart. */
    itemRect: function (m) {
      var T = LC.T;
      return { x: T.W / 2 - 170, y: 320 + m * 40 - 24, w: 340, h: 40 };
    },

    /* mouse over the menu: highlight whatever is under the pointer */
    hover: function (x, y) {
      var S = LC.S;
      if (S.mode !== 'menu') return false;
      var items = Screen.items();
      for (var m = 0; m < items.length; m++) {
        var r = Screen.itemRect(m);
        if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
          S.menuIdx = m;
          return true;
        }
      }
      return false;
    },

    /* mouse click: choose whatever is under the pointer */
    click: function (x, y) {
      var S = LC.S;

      if (S.mode === 'story') { S.mode = 'play'; LC.Rooms.load(0); return true; }
      if (S.mode === 'about') { S.mode = 'menu'; S.menuIdx = 0; return true; }
      if (S.mode !== 'menu') return false;

      var items = Screen.items();
      for (var m = 0; m < items.length; m++) {
        var r = Screen.itemRect(m);
        if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
          S.menuIdx = m;
          Screen.choose();
          return true;
        }
      }
      return false;
    },

    /* act on the highlighted item */
    choose: function () {
      var S = LC.S;
      var items = Screen.items();
      var it = items[S.menuIdx] || items[0];
      if (it.id === 'start') { Screen.save(0); S.mode = 'story'; }
      else if (it.id === 'continue') { S.mode = 'play'; LC.Rooms.load(Screen.savedRoom()); }
      else { S.mode = 'about'; }
    },

    key: function (k) {
      var S = LC.S;

      if (S.mode === 'about') { S.mode = 'menu'; S.menuIdx = 0; return; }

      if (S.mode === 'story') {
        if (k === 'Enter' || k === 'Space') { LC.S.mode = 'play'; LC.Rooms.load(0); }
        return;
      }

      var items = Screen.items();
      if (k === 'ArrowUp' || k === 'KeyW') {
        S.menuIdx = (S.menuIdx + items.length - 1) % items.length; return;
      }
      if (k === 'ArrowDown' || k === 'KeyS') {
        S.menuIdx = (S.menuIdx + 1) % items.length; return;
      }
      if (k !== 'Enter' && k !== 'Space') return;
      Screen.choose();
    },

    /* called every frame from the renderer */
    tick: function () {
      var S = LC.S;
      if (S.mode === 'win') Screen.save(S.roomIndex + 1);
    },

    draw: function () {
      var S = LC.S, T = LC.T;
      var playing = (S.mode === 'menu' || S.mode === 'story' || S.mode === 'about');
      if (!playing) return;

      if (!ctx) return;                 /* never take the loop down */

      /* screen space, whatever the world pass left behind */
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.save();

      /* a wash so the page reads as a backdrop */
      ctx.fillStyle = 'rgba(239,233,220,0.86)';
      ctx.fillRect(0, 0, T.W, T.H);

      ctx.textAlign = 'center';

      if (S.mode === 'about') {
        ctx.fillStyle = T.C.ink;
        ctx.font = 'bold 26px Georgia, serif';
        ctx.fillText('ABOUT', T.W / 2, 150);
        ctx.font = '15px Georgia, serif';
        for (var i = 0; i < ABOUT.length; i++) {
          ctx.fillText(ABOUT[i], T.W / 2, 196 + i * 24);
        }
        ctx.font = '13px Georgia, serif';
        ctx.fillStyle = 'rgba(27,24,21,0.55)';
        ctx.fillText('any key', T.W / 2, T.H - 60);
        ctx.textAlign = 'left';
        ctx.restore();
        return;
      }

      if (S.mode === 'story') {
        ctx.fillStyle = T.C.ink;
        ctx.font = 'bold 22px Georgia, serif';
        ctx.fillText('THE PAGE IS BEING RETYPED', T.W / 2, 150);
        ctx.font = '16px Georgia, serif';
        for (var j = 0; j < STORY.length; j++) {
          ctx.fillText(STORY[j], T.W / 2, 196 + j * 24);
        }
        ctx.fillStyle = T.C.front;
        ctx.font = 'bold 15px Georgia, serif';
        ctx.fillText('ENTER to begin', T.W / 2, T.H - 70);
        ctx.textAlign = 'left';
        ctx.restore();
        return;
      }

      /* the menu */
      ctx.fillStyle = T.C.ink;
      ctx.font = 'bold 44px Georgia, serif';
      ctx.fillText(TITLE, T.W / 2, 214);
      ctx.font = 'italic 15px Georgia, serif';
      ctx.fillStyle = 'rgba(27,24,21,0.65)';
      ctx.fillText(SUB, T.W / 2, 244);

      var items = Screen.items();
      ctx.font = 'bold 20px Georgia, serif';
      for (var m = 0; m < items.length; m++) {
        var on = (m === S.menuIdx);
        ctx.fillStyle = on ? T.C.front : 'rgba(27,24,21,0.55)';
        ctx.fillText((on ? '>  ' : '') + items[m].label + (on ? '  <' : ''),
                     T.W / 2, 320 + m * 40);
      }

      ctx.font = '12px Georgia, serif';
      ctx.fillStyle = 'rgba(27,24,21,0.45)';
      ctx.fillText('arrows to choose  ·  enter to select', T.W / 2, T.H - 60);
      ctx.textAlign = 'left';
      ctx.restore();
    }
  };

  LC.Screen = Screen;
})(window.LC = window.LC || {});
