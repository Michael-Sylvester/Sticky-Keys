/* Levels group rooms; a level may also be one continuous world written as
   sections. Check the grouping, the merge offsets, the seams, the HUD text,
   and that the margin only appears at a level's end. */
import fs from 'node:fs';
const code = fs.readFileSync('dist/index.html', 'utf8').match(/<script>([\s\S]*)<\/script>/)[1];
const noop = () => {};
const grad = { addColorStop: noop };
const store = {};
let texts = [], arcs = [];
const ctx = new Proxy(store, {
  get(t, p) {
    if (p === 'canvas') return { width: 960, height: 576 };
    if (p === 'fillText') return (s, x, y) => texts.push(String(s));
    if (p === 'arc') return (x, y, r) => arcs.push({ x, y, r });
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
function step() { clock += 1000 / 60; const cb = raf; raf = null; cb(clock); }

let pass = 0, fail = 0;
function check(name, cond, extra) {
  if (cond) { pass++; console.log('  ok   ' + name + (extra ? '  ' + extra : '')); }
  else { fail++; console.log('  FAIL ' + name + (extra ? '  ' + extra : '')); }
}

const R = win.LC.Rooms;
const N = R.count();

check('seven rooms are loaded', N === 7, 'got ' + N);
check('they make seven levels', R.levelCount() === 7, 'got ' + R.levelCount());
check('every level is a single room now',
      [0,1,2,3,4,5,6].every(i => R.roomInLevel(i).of === 1));
check('room 6 is level 6', R.levelOf(5) === 6);
check('room 6 is a level end', R.isLevelEnd(5) === true);

/* ---- the merge itself, on a synthetic room ---- */
const merged = R.flatten({
  name: 't', front: null,
  sections: [
    { w: 10, start: { tx: 1, row: 15 }, plats: [{ row: 15, x0: 0, x1: 9 }] },
    {
      w: 10,
      goal: { tx: 8, row: 15 },
      plats: [{ row: 15, x0: 0, x1: 9 }],
      enemies: [{ from: 2, to: 4, row: 15, speed: 50, glyph: 'X' }],
      doors: [{ sw: { x: 3, y: 13 }, clear: [{ row: 6, row2: 14, x0: 5, x1: 5 }] }]
    }
  ]
});
check('merged width is the sum of the sections', merged.w === 20, 'got ' + merged.w);
check('the second section is offset by ten',
      merged.plats[1].x0 === 10 && merged.plats[1].x1 === 19,
      JSON.stringify(merged.plats[1]));
check('the goal is offset', merged.goal.tx === 18, 'got ' + merged.goal.tx);
check('patrols are offset',
      merged.enemies[0].from === 12 && merged.enemies[0].to === 14,
      JSON.stringify(merged.enemies[0]));
check('switches are offset', merged.doors[0].sw.x === 13, 'got ' + merged.doors[0].sw.x);
check('terrain a switch changes is offset',
      merged.doors[0].clear[0].x0 === 15, 'got ' + merged.doors[0].clear[0].x0);
check('the start comes from the first section', merged.start.tx === 1);

/* ---- the real level 6, a maze ---- */
win.__loadRoom(5);
const d = win.__dbg();
check('level 6 is a single screen', d.roomW === 72, 'got ' + d.roomW);
check('the margin is at the far right', d.room.goal.tx === 68, 'got ' + d.room.goal.tx);
check('the switch is under the breakable floor',
      d.doors.length === 1 && d.doors[0].sw.x === 42, 'got ' + (d.doors[0] && d.doors[0].sw.x));
check('two patrols are in the room', d.enemies.length === 2);
check('the bridge is not there at load',
      d.grid[10][55] !== 1 && d.grid[10][58] !== 1);
let cracked = 0;
for (let x = 0; x < d.roomW; x++) if (d.grid[10][x] === 2) cracked++;
check('the upper floor can be broken', cracked > 0, cracked + ' cracked tiles');
check('the shelf below is solid', d.grid[13][40] === 1 && d.grid[13][44] === 1);

/* ---- hud and margin ---- */
win.__loadRoom(6);
texts = [];
step();
const hud = texts.find(t => t.indexOf('level') === 0);
check('hud drops the room count on a single-room level', hud === 'level 7 / 7',
      'got ' + JSON.stringify(hud));

function marginDrawn(roomIndex) {
  win.__loadRoom(roomIndex);
  texts = [];
  step();
  return texts.indexOf(win.LC.Text.margin) >= 0;
}
check('margin drawn at the end of the last level', marginDrawn(5) === true);
check('room 1 reaches its margin', marginDrawn(0) === true);

/* the dots feature is kept for multi-room levels, so check it draws directly */
arcs = [];
win.LC.Render.dots({ x: 100, y: 400, w: 28, h: 96 });
check('the room-end dots draw three circles',
      arcs.filter(a => a.r < 6).length === 3, 'got ' + arcs.length);

console.log(pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
