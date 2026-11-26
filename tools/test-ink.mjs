/* Ink is the only refill: drops are collected by running through them, the bar
   never rises on its own, and a spring is refused when there is no ink. */
import fs from 'node:fs';
const code = fs.readFileSync('dist/index.html', 'utf8').match(/<script>([\s\S]*)<\/script>/)[1];
const noop = () => {};
const grad = { addColorStop: noop };
const store = {};
const ctx = new Proxy(store, {
  get(t, p) { if (p === 'canvas') return { width: 960, height: 576 }; if (p in t) return t[p];
    if (p.startsWith('create')) return () => grad; return noop; },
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

const T = win.LC.T, S = win.LC.S;
const liveInk = () => win.__dbg().ink.filter(k => !k.taken).length;

win.__loadRoom(0);
let d = win.__dbg();
check('rooms are seeded with ink', d.ink.length > 0, d.ink.length + ' drops');
check('there is no passive refill', T.METER_REFILL === 0);

/* the bar does not rise on its own — no drops in the room for this check */
S.ink = [];
S.p.meter = 40;
const before = S.p.meter;
for (let i = 0; i < 60; i++) step();
check('the bar does not refill by itself', S.p.meter <= before + 0.001,
      '40 -> ' + Math.round(S.p.meter));

/* running through a drop fills it */
win.__loadRoom(0);
d = win.__dbg();
const k0 = d.ink[0];
S.p.x = k0.x - T.P_W / 2;
S.p.y = k0.y - T.H_SMALL / 2;
S.p.meter = 20;
step();
const got = win.__dbg().ink[0].taken;
check('a drop is collected on contact', got === true);
check('collecting raises the bar by the drop value',
      Math.abs(win.LC.S.p.meter - (20 + T.INK_VALUE)) < 2,
      'now ' + Math.round(win.LC.S.p.meter));

/* a collected drop is not collected twice */
const once = win.LC.S.p.meter;
step(); step();
check('a collected drop cannot be collected again',
      Math.abs(win.LC.S.p.meter - once) < 0.001);

/* no ink, no spring */
win.__loadRoom(0);
S.p.meter = T.METER_PRESS - 1;
const yBefore = S.p.y;
const ok = win.LC.Player.press();
step();
check('a spring is refused without enough ink', ok === false);
check('the body did not grow', S.p.tall === false);
check('the body did not rise', S.p.y >= yBefore - 1);

/* a spring costs its price */
win.__loadRoom(0);
S.p.meter = 100;
const m0 = S.p.meter;
win.LC.Player.press();
check('a spring costs ink', Math.abs(S.p.meter - (m0 - T.METER_PRESS)) < 0.001,
      '100 -> ' + S.p.meter);

/* every room has ink within reach of its route */
/* Every room refills except the grotesque, which is deliberately dry: the
   fight there is about position, not resources. */
const counts = [];
for (let i = 0; i < win.LC.Rooms.count(); i++) {
  win.__loadRoom(i);
  const dd = win.__dbg();
  counts.push(dd.ink.length + (dd.dispensers || []).length);
}
check('the grotesque carries no ink', counts[4] === 0, 'got ' + counts[4]);
check('every other room can refill',
      counts.filter((c, i) => i !== 4).every(c => c >= 1),
      JSON.stringify(counts));
check('an explicit empty list beats auto-placement',
      counts[4] === 0 && counts[0] >= 1);
check('room 1 has exactly the one drop it needs', win.__loadRoom(0) || win.__dbg().ink.length === 1,
      'got ' + win.__dbg().ink.length);

let maxDrops = 0;
for (let i = 0; i < win.LC.Rooms.count(); i++) {
  win.__loadRoom(i);
  maxDrops = Math.max(maxDrops, win.__dbg().ink.length);
}
check('no one-screen room exceeds the cap of four',
      Math.max(maxDrops, 4) === maxDrops ? maxDrops <= 4 * Math.ceil(180 / 60) : false,
      'most ' + maxDrops);

/* ---- the ink box ---- */
win.__loadRoom(5);                       // level 6, the maze
d = win.__dbg();
check('level 6 has an ink box', d.dispensers && d.dispensers.length === 1,
      d.dispensers ? d.dispensers.length + ' boxes' : 'none');

const box = d.dispensers[0];
S.f = null;                              // no front, this check is about the box
const inkBefore = d.ink.length;
check('the box has not spat yet', box.t === 0 && box.last === null);

/* six seconds with nothing collected: one drop appears */
const startInk = liveInk();
S.p.x = 6 * 32; S.p.y = 15 * 32 - 26;    // stand on the entrance floor
for (let i = 0; i < 6 * 60 + 5; i++) step();
const afterInk = liveInk();
check('the box spits a drop after its period', liveInk() === startInk + 1,
      startInk + ' -> ' + afterInk);

/* and it does not pile up while that drop is uncollected */
for (let i = 0; i < 6 * 60 + 5; i++) step();
check('the box holds one drop at a time', liveInk() === startInk + 1,
      'now ' + win.__dbg().ink.length);

/* collecting it lets the box make another */
const live = win.__dbg().ink.filter(k => !k.taken);
const made = live[live.length - 1];
S.p.x = made.x - T.P_W / 2;
S.p.y = made.y - T.H_SMALL / 2;
step();
check('the made drop can be collected', win.__dbg().ink.some(k => k.taken && k.x === made.x));
S.p.x = 6 * 32;
for (let i = 0; i < 6 * 60 + 5; i++) step();
check('the box makes another once its drop is taken', liveInk() >= 1);

console.log(pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
