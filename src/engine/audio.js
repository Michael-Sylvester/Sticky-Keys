/* ============================================================================
   AUDIO

   Every sound is a NAME. A cue with a recording plays the recording from
   assets/audio/; a cue without one falls back to the synthesised patch in
   `patch` below, so a missing file degrades rather than goes silent.

   Files are WAV by project decision. The whole set is under a megabyte.
   ========================================================================= */
(function (LC) {
  'use strict';

  var actx = null;
  var muted = false;

  /* ---- the recorded sounds ------------------------------------------------
     Each cue may have a real file behind it. If it does not load (missing,
     blocked, or no WebAudio) the synthesised patch underneath still plays, so
     the game is never silent. */
  var SAMPLE_DIR = 'assets/audio/';
  var FILES = {
    shiftUp:      'ShiftUp Clunk.wav',
    shiftBlocked: 'ShiftUp Jamming sound.wav',
    break_line:   'Paper Tear.wav',
    win:          'Typwriter Bell.wav',
    bell:         'Typwriter Bell.wav',
    advance:      'mixkit-typewriter-classic-return-1381.wav'
  };
  var samples = {};

  function loadSamples() {
    if (!actx || !window.fetch) return;
    Object.keys(FILES).forEach(function (cue) {
      var url = SAMPLE_DIR + encodeURIComponent(FILES[cue]);
      fetch(url)
        .then(function (r) { return r.arrayBuffer(); })
        .then(function (buf) { return actx.decodeAudioData(buf); })
        .then(function (decoded) { samples[cue] = decoded; })
        .catch(function () { /* falls back to the synth patch */ });
    });
  }

  function unlock() {
    if (actx) {
      if (actx.state === 'suspended' && actx.resume) actx.resume();
      return;
    }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { actx = new AC(); } catch (e) { actx = null; }
    loadSamples();
  }

  function tone(freq, dur, type, vol, freq2) {
    if (!actx || muted) return;
    try {
      var t0 = actx.currentTime;
      var o = actx.createOscillator();
      var g = actx.createGain();
      o.type = type || 'square';
      o.frequency.setValueAtTime(freq, t0);
      if (freq2) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq2), t0 + dur);
      g.gain.setValueAtTime(vol, t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g);
      g.connect(actx.destination);
      o.start(t0);
      o.stop(t0 + dur + 0.02);
    } catch (e) { /* audio is never load-bearing */ }
  }

  /* --- the sound table ---------------------------------------------------
     Replace a function body here with a sample player and nothing else in
     the codebase changes. Keep the names. */
  var patch = {
    shiftUp:   function () { tone(150, 0.10, 'square', 0.07, 90); },
    shiftDown: function () { tone(320, 0.05, 'square', 0.03, 260); },
    airSpring: function () { tone(220, 0.08, 'triangle', 0.06, 140); },
    faint:     function () { tone(180, 0.05, 'square', 0.04, 150); },
    shiftBlocked: function () { tone(120, 0.04, 'square', 0.03, 110); },
    break_line:function () { tone(90, 0.22, 'sawtooth', 0.09, 45); },
    death:     function () { tone(240, 0.45, 'sawtooth', 0.10, 55); },
    win:       function () {
      tone(880, 0.35, 'sine', 0.08, 1320);
      tone(1320, 0.5, 'sine', 0.05, 1760);
    },
    ink:       function () { tone(880, 0.07, 'sine', 0.05, 1320); },
    bounce:    function () { tone(90, 0.18, 'square', 0.09, 45); tone(420, 0.10, 'triangle', 0.05, 620); },
    bell:      function () { tone(1568, 0.6, 'sine', 0.05, 1400); }
  };

  LC.Audio = {
    unlock: unlock,
    tone: tone,
    patch: patch,
    play: function (name) {
      if (!muted && actx && samples[name]) {
        try {
          var src = actx.createBufferSource();
          src.buffer = samples[name];
          src.connect(actx.destination);
          src.start();
          return;
        } catch (e) { /* fall through to the synth */ }
      }
      var fn = patch[name];
      if (fn) { try { fn(); } catch (e) {} }
    },
    isMuted: function () { return muted; },
    setMuted: function (m) { muted = !!m; }
  };
})(window.LC = window.LC || {});
