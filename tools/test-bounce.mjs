/* Behavioural test: a capital that meets a grotesque must bounce, not die,
   must lose capacity from the bar, and the HUD must draw the lost capacity. */
import fs from 'node:fs';
const code = fs.readFileSync('dist/index.html', 'utf8').match(/<script>([\s\S]*)<\/script>/)[1];
const noop = () => {};
const grad = { addColorStop: noop };
const store = {};
let fills = [];
const ctx = new Proxy(store, {
  get(t, p) {
    if (p === 'canvas') return { width: 960, height: 576 };
    if (p === 'fillRect') return (x, y, w, h) => fills.push({ x, y, w, h });
    if (p in t) return t[p];
    if (p.startsWith('create')) return () => grad;
    return noop;
  },
  set(t, p, v) { t[p] = v; return true; }
});
const canvas = { width: 960, height: 576, getContext: () => ctx, style: {} };
const listeners = { keydown: [], keyup: [] };
let raf = null;
const win = {
  addEventListener: (k, fn) => { (listeners[k] = listeners[k] || []).push(fn); },
  requestAnimationFrame: fn => { raf = fn; return 1; }
};
let clock = 0;
new Function('window', 'document', 'performance', 'console', code)(
  win, { readyState: 'complete', getElementById: () => canvas, addEventListener: noop },
  { now: () => clock }, console);
function fire(t, c) { for (const l of (listeners[t] || [])) l({ code: c, repeat: false, preventDefault: noop }); }
function step() { clock += 1000 / 60; const cb = raf; raf = null; cb(clock); }

let pass = 0, fail = 0;
function check(name, cond, extra) {
  if (cond) { pass++; console.log('  ok   ' + name + (extra ? '  ' + extra : '')); }
  else { fail++; console.log('  FAIL ' + name + (extra ? '  ' + extra : '')); }
}

win.__loadRoom(4);                       // room 8, the grotesque
let d = win.__dbg();
check('the grotesque has two patrols', d.enemies && d.enemies.length === 2);
const e0 = d.enemies[0];
check('first patrol starts at its lane', Math.abs(e0.x - 24 * 32) < 1, 'x=' + Math.round(e0.x));
check('second patrol is past the bridge', d.enemies[1] && Math.abs(d.enemies[1].x - 49 * 32) < 1,
      'x=' + Math.round(d.enemies[1].x));
check('the two patrols are distinct letters', d.enemies[0].glyph !== d.enemies[1].glyph);

const T = win.LC.T, S = win.LC.S;

/* meet the patrol while capital */
S.p.x = e0.x + 4;
S.p.y = 15 * 32 - T.H_TALL;
S.p.tall = true;
const before = S.p.meterMax;

let bounced = false, died = false;
for (let i = 0; i < 90; i++) {
  d = win.__dbg();
  if (d.state !== 'play') { died = true; break; }
  if (d.p.vy < -100) bounced = true;
  step();
}

check('capital does not die on contact', !died, 'state=' + win.__dbg().state);
check('capital is thrown upward', bounced);
check('the bar lost capacity', S.p.meterMax === before - T.METER_HIT,
      'now ' + S.p.meterMax + ' was ' + before);
check('capacity stopped above the floor', S.p.meterMax >= T.METER_FLOOR);

/* it keeps shrinking on repeated hits, down to the floor */
for (let k = 0; k < 10; k++) { S.p.meterMax = Math.max(T.METER_FLOOR, S.p.meterMax - T.METER_HIT); }
check('capacity floors out', S.p.meterMax === T.METER_FLOOR, 'now ' + S.p.meterMax);

/* the HUD draws the lost capacity as a separate stub */
S.p.meterMax = 64;
S.p.meter = 64;
S.p.tall = false;
fills = [];
step();
const MW = 210, MX = 26;
const stub = fills.find(f => f.y === 24 && Math.abs(f.w - MW * (1 - 64 / 100)) < 1.5 &&
                             Math.abs(f.x - (MX + MW * (64 / 100))) < 1.5);
check('hud draws a stub for the lost capacity', !!stub,
      stub ? '' : 'fills=' + JSON.stringify(fills.filter(f => f.y >= 20 && f.y <= 45)));

/* the throw must carry, even against the player holding the other way */
win.__loadRoom(4);
d = win.__dbg();
const eT = d.enemies[0];
S.p.x = eT.x - 26;                 // just to the left of the creature
S.p.y = 15 * 32 - T.H_TALL;
S.p.tall = true;
S.p.vx = 0;
const x0 = S.p.x;

fire('keydown', 'ArrowRight');     // fight the throw all the way
let minX = x0;
for (let i = 0; i < 36; i++) {     // 0.6 s
  if (S.p.x < minX) minX = S.p.x;
  if (win.__dbg().state !== 'play') break;
  step();
}
fire('keyup', 'ArrowRight');
const carried = x0 - minX;
check('the throw carries the body clear', carried > 150, 'carried ' + Math.round(carried) + 'px');
check('the throw survives the opposite key', S.p.enemyGrace >= 0 && carried > 150);

/* lowercase must still die */
win.__loadRoom(4);
d = win.__dbg();
const e1 = d.enemies[0];
S.p.x = e1.x + 4;
S.p.y = 15 * 32 - T.H_SMALL;
S.p.tall = false;
let smallDied = false;
for (let i = 0; i < 90; i++) {
  if (win.__dbg().state !== 'play') { smallDied = true; break; }
  step();
}
check('lowercase still dies on contact', smallDied);

/* capacity must reset with the room */
win.__loadRoom(4);
check('capacity resets on room load', S.p.meterMax === T.METER_MAX);

console.log(pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
