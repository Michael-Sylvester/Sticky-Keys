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

function bot() {
  const d = dbg();
  if (d.roomIndex !== lastRoom) {
    lastRoom = d.roomIndex;
    setKey('ShiftLeft', false);
    pressAge = 999;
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
  const aheadTx = Math.floor((P.x + PW + 12) / TILE);

  let crackedUnder = false;
  if (grid[footRow])
    for (let tx = Math.floor(P.x / TILE); tx <= Math.floor((P.x + PW - 1) / TILE); tx++)
      if (grid[footRow][tx] === 2) crackedUnder = true;

  setKey('ArrowRight', true);

  // a switch is pressed by being capital while standing under it
  for (const door of (d.doors || [])) {
    if (door.pressed) continue;
    const sx = door.sw.x * TILE;
    if (P.x < sx + TILE && P.x + PW > sx) {
      if (!held['ShiftLeft']) { setKey('ShiftLeft', true); pressAge = 0; }
      return;
    }
  }

  if (crackedUnder) { setKey('ShiftLeft', true); pressAge = 0; return; }

  // tile 3 is a switch: a trigger, not somewhere to stand
  const solid = v => v === 1 || v === 2;
  const groundAhead = solid(grid[footRow] && grid[footRow][aheadTx]);
  const wallAhead = solid(grid[bodyRow] && grid[bodyRow][aheadTx]);
  const edgeAhead = !solid(grid[footRow] && grid[footRow][Math.floor((P.x + PW + 30) / TILE)]);

  if (P.onGround && (!groundAhead || wallAhead || edgeAhead) && !held['ShiftLeft']) {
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

while (frame < MAX) {
  const before = dbg();
  const wasRoom = before.roomIndex, wasState = before.state;

  bot();
  step();

  const after = dbg();
  if (after.state !== wasState) {
    if (!stats[wasRoom]) stats[wasRoom] = { frames: 0, wins: 0, deaths: 0, minFront: Infinity };
    if (after.state === 'win') { stats[wasRoom].wins++; events.push(`WON   room ${wasRoom + 1}`); }
    if (after.state === 'dead') {
      stats[wasRoom].deaths++;
      events.push(`DIED  room ${wasRoom + 1} [${after.msg}]`);
    }
  }
  if (after.f) {
    const key = after.roomIndex;
    if (!stats[key]) stats[key] = { frames: 0, wins: 0, deaths: 0, minFront: Infinity };
    stats[key].minFront = Math.min(stats[key].minFront, after.p.x - after.f.x);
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
  console.log(`  room ${Number(k) + 1}: wins=${s.wins} deaths=${s.deaths}  ${front}`);
}
console.log(`  rooms won: ${won}`);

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

const ok = final.state === 'done' && won === rooms && rooms >= 1;
console.log(ok ? 'RESULT: PASS' : 'RESULT: FAIL');
process.exit(ok ? 0 : 1);
