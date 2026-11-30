/* ============================================================================
   INPUT — the whole controller is: left, right, and Shift.

   Shift is wired through press/release callbacks so the player module owns
   what shifting *means*. Input only knows that a key changed.
   ========================================================================= */
(function (LC) {
  'use strict';

  var keys = {};
  var shiftHeld = false;

  var Input = {
    keys: keys,

    onShiftPress: null,
    onShiftRelease: null,
    onCommand: null,       // (name) for debug/shortcut keys

    isDown: function (code) { return !!keys[code]; },
    anyDown: function (a, b) { return !!(keys[a] || keys[b]); },
    shiftIsHeld: function () { return shiftHeld; },
    clearShift: function () { shiftHeld = false; },

    init: function () {
      window.addEventListener('keydown', function (e) {
        var k = e.code;
        if (k === 'ShiftLeft' || k === 'ShiftRight' || k === 'Space' ||
            k === 'ArrowLeft' || k === 'ArrowRight' ||
            k === 'ArrowUp' || k === 'ArrowDown') {
          e.preventDefault();
        }
        if (e.repeat) return;

        LC.Audio.unlock();
        keys[k] = true;

        if (k === 'ShiftLeft' || k === 'ShiftRight') {
          if (!shiftHeld) {
            shiftHeld = true;
            if (Input.onShiftPress) Input.onShiftPress();
          }
          return;
        }

        /* Space is both a jump and a way to confirm in menus, so it does the
           shift press and still reaches the command layer */
        if (k === 'Space') {
          if (!shiftHeld) {
            shiftHeld = true;
            if (Input.onShiftPress) Input.onShiftPress();
          }
          if (Input.onCommand) Input.onCommand(k);
          return;
        }

        if (Input.onCommand) Input.onCommand(k);
      });

      window.addEventListener('keyup', function (e) {
        var k = e.code;
        keys[k] = false;
        if (k === 'ShiftLeft' || k === 'ShiftRight' || k === 'Space') {
          shiftHeld = false;
          if (Input.onShiftRelease) Input.onShiftRelease();
        }
      });

      window.addEventListener('blur', function () {
        keys = Input.keys = {};
        shiftHeld = false;
      });
    }
  };

  LC.Input = Input;
})(window.LC = window.LC || {});
