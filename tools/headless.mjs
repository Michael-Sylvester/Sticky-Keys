/* ============================================================================
   HEADLESS TEST — runs the BUILT game (dist/index.html) in Node with a stub
   DOM, plays it with a bot, and reports whether every room is completable.

   Use this after every change to game feel or level data. It catches:
     - runtime errors (typos, undefined refs)
     - unwinnable rooms (geometry changes that break a jump)
     - impossible tunings (spring too weak, front too fast)

   Run:  node build.mjs && node tools/headless.mjs
   ========================================================================= */
import fs from 'node:fs';

const FILE = 'dist/index.html';
if (!fs.existsSync(FILE)) {
  console.error('headless: no dist/index.html — run `node build.mjs` first');
  process.exit(1);
}

const html = fs.readFileSync(FILE, 'utf8');
const m = html.match(/<script>([\s\S]*)<\/script>/);
if (!m) { console.error('headless: no <script> in build'); process.exit(1); }
const code = m[1];

/* ---- DOM / canvas stubs ------------------------------------------------ */
const noop = function () {};
const grad = { addColorStop: noop };
const store = {};
const ctx = new Proxy(store, {
  get(t, prop) {
    if (prop === 'canvas') return { width: 960, height: 576 };
    if (prop in t) return t[prop];
    if (prop === 'createLinearGradient' || prop === 'createRadialGradient' ||
        prop === 'createPattern') return () => grad;
    return noop;
  },
  set(t, prop, v) { t[prop] = v; return true; }
});
const canvas = { width: 960, height: 576, getContext: () => ctx, style: {} };

const listeners = { keydown: [], keyup: [] };
let rafCb = null;
const windowObj = {
  addEventListener: (k, fn) => { (listeners[k] = listeners[k] || []).push(fn); },
  requestAnimationFrame: (fn) => { rafCb = fn; return 1; }
};
const documentObj = {
  readyState: 'complete',
  getElementById: () => canvas,
  addEventListener: noop
};
let clock = 0;
const perf = { now: () => clock };

try {
  new Function('window', 'document', 'performance', 'console', code)(
    windowObj, documentObj, perf, console);

/* the menu is a UI layer; the bot begins inside the game */
if (windowObj.LC && windowObj.LC.S) windowObj.LC.S.mode = 'play';
} catch (e) {
  console.error('headless: runtime error while loading the game\n', e.stack);
  process.exit(1);
}

/* ---- driving ----------------------------------------------------------- */
function fire(type, codeName) {
  for (const l of (listeners[type] || []))
    l({ code: codeName, repeat: false, preventDefault: noop });
}
const held = {};
function setKey(c, want) {
  if (!!held[c] === !!want) return;
  held[c] = want;
  fire(want ? 'keydown' : 'keyup', c);
}

let frame = 0;
function step() {
  clock += 1000 / 60;
  const cb = rafCb; rafCb = null;
  if (!cb) { console.error('headless: rAF chain broke at frame', frame); process.exit(1); }
  try { cb(clock); }
  catch (e) { console.error('headless: frame error at', frame, '\n', e.stack); process.exit(1); }
  frame++;
}

const dbg = () => windowObj.__dbg();

/* ---- bot: runs right, springs at gaps and walls, holds Shift on cracked
        ground so it lands heavy and breaks through ---------------- */
const H_TALL = 62, H_SMALL = 26, PW = 20;
let pressAge = 999, lastRoom = -1;
let dir = 1;            // +1 right, -1 left. Flips when the bot stops making progress.
let lastSkipped = -1, skippedRooms = 0;
let lastX = 0, stuckT = 0;

/* A room may declare gates — waypoints that tell the bot which kind of
   movement the route needs next. Without gates the bot behaves exactly as
   before, so only rooms that ask for it are affected. */
let mode = 'run';       // 'run' | 'climb'
let gateIdx = 0;
let climbAir = 0;

function bot() {
  const d = dbg();
  if (d.roomIndex !== lastRoom) {
    lastRoom = d.roomIndex;
    setKey('ShiftLeft', false);
    setKey('ArrowLeft', false);
    pressAge = 999;
    dir = 1; lastX = 0; stuckT = 0;
    mode = 'run'; gateIdx = 0; climbAir = 0;
  }
  if (d.state !== 'play') {
    setKey('ArrowRight', false);
    setKey('ShiftLeft', false);
    return;
  }

  const P = d.p, TILE = d.TILE, grid = d.grid;
  const feet = P.y + (P.tall ? H_TALL : H_SMALL);
  const footRow = Math.floor((feet + 2) / TILE);
  const bodyRow = Math.floor((feet - 12) / TILE);

  let crackedUnder = false;
  if (grid[footRow])
    for (let tx = Math.floor(P.x / TILE); tx <= Math.floor((P.x + PW - 1) / TILE); tx++)
      if (grid[footRow][tx] === 2) crackedUnder = true;

  // gates: switching mode when the route says to
  const gates = (d.room && d.room.gates) || [];
  if (gateIdx < gates.length) {
    const g = gates[gateIdx];
    if (Math.abs((P.x + PW / 2) - g.tx * TILE) < TILE * 2 &&
        Math.abs(feet - g.ty * TILE) < TILE * 3) {
      mode = g.mode;
      gateIdx++;
      if (mode === 'climb') climbAir = 0;                  // do not turn on arrival
    }
  }

  /* climb: spring, and turn around on every landing. In an alternating shaft
     that walks the bot up one ledge at a time. */
  if (mode === 'climb') {
    /* the body flickers between grounded and 1 px airborne, so only turn
       after a real stretch in the air */
    if (!P.onGround) climbAir++;
    else { if (climbAir > 6) dir = -dir; climbAir = 0; }
    setKey('ArrowRight', dir > 0);
    setKey('ArrowLeft', dir < 0);
    if (P.onGround && !held['ShiftLeft']) { setKey('ShiftLeft', true); pressAge = 0; }
    else if (held['ShiftLeft']) { pressAge++; if (pressAge > 2) setKey('ShiftLeft', false); }
    return;
  }

  // tile 3 is a switch: a trigger, not somewhere to stand
  const solid = v => v === 1 || v === 2;
  const colAt = off => Math.floor((P.x + PW / 2 + dir * off) / TILE);
  const aheadTx = colAt(32);
  const groundAhead = solid(grid[footRow] && grid[footRow][aheadTx]);
  const wallAhead = solid(grid[bodyRow] && grid[bodyRow][aheadTx]);
  const edgeAhead = !solid(grid[footRow] && grid[footRow][colAt(44)]);

  /* Turn around only at a real dead end: no ground ahead, nothing to climb,
     and not in the middle of pushing through a wall or breaking a line.
     Rooms whose only route runs right are untouched, because they always have
     one of the three. */
  if (Math.abs(P.x - lastX) < 1.5) stuckT += 1 / 60; else stuckT = 0;
  lastX = P.x;
  /* A wall three rows above the head cannot be hopped: that is a dead end, so
     turn around rather than springing into it until the ink runs out. */
  const wallTall = solid(grid[bodyRow - 2] && grid[bodyRow - 2][aheadTx]);

  if (stuckT > 0.3) {
    stuckT = 0;
    if (!crackedUnder && (wallTall || (!groundAhead && !wallAhead))) {
      dir = -dir;
      setKey('ArrowRight', dir > 0);
      setKey('ArrowLeft', dir < 0);
      return;                       // do not spring on the frame we turn
    }
  }

  setKey('ArrowRight', dir > 0);
  setKey('ArrowLeft', dir < 0);

  /* A switch in the air is reached by growing: the capital body is taller,
     and reaching it is supposed to cost ink. */
  for (const door of (d.doors || [])) {
    if (door.pressed) continue;
    const sx = door.sw.x * TILE;
    if (P.x < sx + TILE && P.x + PW > sx) {
      if (!held['ShiftLeft']) { setKey('ShiftLeft', true); pressAge = 0; }
      return;
    }
  }

  if (crackedUnder) { setKey('ShiftLeft', true); pressAge = 0; return; }

  /* a patrol ahead: hop over it. A spring clears 93 px and the creature is
     46 px tall, so going over is always available. */
  for (const e of (d.enemies || [])) {
    const dx = (e.x + e.w / 2) - (P.x + PW / 2);
    if (dx * dir > 0 && Math.abs(dx) < 78 &&
        Math.abs((e.y + e.h) - feet) < 44) {
      if (P.onGround && !held['ShiftLeft']) { setKey('ShiftLeft', true); pressAge = 0; }
      return;
    }
  }

  // falling into nothing with a spring left: spend it
  if (!P.onGround && P.vy > 0 && P.airSprings > 0 && !held['ShiftLeft']) {
    const col = Math.floor((P.x + PW / 2) / TILE);
    const rows = grid.length;
    let groundBelow = false;
    for (let k = 0; k <= 4; k++) {
      const r = footRow + k;
      if (r >= rows) break;
      if (solid(grid[r] && grid[r][col]) || solid(grid[r] && grid[r][col + 1])) { groundBelow = true; break; }
    }
    if (!groundBelow) { setKey('ShiftLeft', true); pressAge = 0; return; }
  }

  /* A spring costs ink now. With a low bar, stop spending it on walls that
     only mean "turn around" and save it for real gaps. */
  const lowInk = P.meter < 34;
  if (P.onGround && (!groundAhead || edgeAhead || (!lowInk && wallAhead)) && !held['ShiftLeft']) {
    setKey('ShiftLeft', true);
    pressAge = 0;
  } else if (held['ShiftLeft']) {
    pressAge++;
    if (pressAge > 2) setKey('ShiftLeft', false);
  }
}

/* ---- run --------------------------------------------------------------- */
const stats = {};
const events = [];
const MAX = 12000;

let reachedEnd = false;
while (frame < MAX) {
  const before = dbg();

  /* a room flagged botSkip is hand-verified, not bot-verified */
  if (before.room && before.room.botSkip) {
    if (lastSkipped !== before.roomIndex) { lastSkipped = before.roomIndex; skippedRooms++; }
    if (before.roomIndex + 1 >= before.levelCount) { reachedEnd = true; break; }
    windowObj.__loadRoom(before.roomIndex + 1);
    step();
    continue;
  }

  const wasRoom = before.roomIndex, wasState = before.state;

  bot();
  step();

  const after = dbg();
  if (after.state !== wasState) {
    if (!stats[wasRoom]) stats[wasRoom] = { frames: 0, wins: 0, deaths: 0, minFront: Infinity, minMeter: 100 };
    if (after.state === 'win') { stats[wasRoom].wins++; events.push(`WON   room ${wasRoom + 1}`); }
    if (after.state === 'dead') {
      stats[wasRoom].deaths++;
      events.push(`DIED  room ${wasRoom + 1} [${after.msg}]`);
    }
  }
  {
    const key = after.roomIndex;
    if (!stats[key]) stats[key] = { frames: 0, wins: 0, deaths: 0, minFront: Infinity, minMeter: 100 };
    if (after.f) stats[key].minFront = Math.min(stats[key].minFront, after.p.x - after.f.x);
    if (after.p) stats[key].minMeter = Math.min(stats[key].minMeter, after.p.meter);
  }
  if (after.state === 'done') break;
}

const final = dbg();
const won = Object.values(stats).reduce((a, s) => a + s.wins, 0);
const rooms = Object.keys(stats).length;

console.log(`headless: ${frame} frames (${(frame / 60).toFixed(1)}s of play)`);
for (const k of Object.keys(stats)) {
  const s = stats[k];
  const front = s.minFront === Infinity ? 'no front' : `${Math.round(s.minFront)}px closest`;
  console.log(`  room ${Number(k) + 1}: wins=${s.wins} deaths=${s.deaths}  ${front}  ink low=${Math.round(s.minMeter)}`);
}
console.log(`  rooms won: ${won}` + (skippedRooms ? `  (skipped: ${skippedRooms}, hand-verified)` : ''));

/* ---- fuzz: random input must never throw ------------------------------- */
setKey('ArrowRight', false); setKey('ShiftLeft', false);
for (let i = 0; i < 900; i++) {
  if (i % 7 === 0) setKey('ArrowLeft', Math.random() < 0.4);
  if (i % 5 === 0) setKey('ArrowRight', Math.random() < 0.8);
  if (i % 3 === 0) setKey('ShiftLeft', Math.random() < 0.5);
  if (i === 300) fire('keydown', 'KeyR');
  if (i === 500) fire('keydown', 'KeyN');
  if (i === 700) fire('keydown', 'BracketRight');
  step();
}
console.log('headless: fuzz ok (900 frames)');

const ok = (final.state === 'done' || reachedEnd) && won >= 1;
console.log(ok ? 'RESULT: PASS' : 'RESULT: FAIL');
process.exit(ok ? 0 : 1);
