// Calanais — the stones of Calanais I in plan, in metres from the centre of the circle (x east,
// y north). Not a survey: the layout is rebuilt from the published figures (Wikipedia, after
// Ashmore and Burl): a ring of 13 flattened on its east side, 13.4 m north to south and 12 m east
// to west; the monolith 0.8 m west of centre, its broad faces north and south; the chambered cairn
// between it and the east side; the avenue running 83 m north-north-east, 9 stones on its east
// side and 10 on its west, 6 m apart at the circle and 6.7 m at its far end; the east row of 5 over
// 23 m, aimed 2 m south of centre; the south row of 5 over 27 m, aimed 1 m west; the west row of 4
// over 13 m, aimed 1 m south. The rows' bearings are approximate.

import { rng } from '../../kit/random.js';

/**
 * @typedef {{ x: number, y: number, w: number, d: number, angle: number, height: number, group: string }} Stone
 * x, y: centre (m); w, d: its width along `angle` and its thickness (m); angle: radians,
 * anticlockwise from east, in plan (y north); height: m; group: 'circle' (the monolith too), 'avenue', 'east', 'south' or 'west'.
 */

/**
 * Labels for the plan: the words, the point they name (m), and the line from it, which runs
 * north-east (dir 1) or south-west (dir -1) for `len` metres to the words.
 * @type {{ text: string, x: number, y: number, dir: number, len: number }[]}
 */
export const LABELS = [
  { text: 'Circle', x: -4.7, y: -4.7, dir: -1, len: 8 },
  { text: 'Monolith', x: -0.4, y: 0.3, dir: 1, len: 16 },
  { text: 'Cairn', x: 2.6, y: -3.5, dir: -1, len: 16 },
  { text: 'Avenue', x: 10.1, y: 38.8, dir: 1, len: 8 },
  { text: 'East row', x: 26.2, y: 4.5, dir: 1, len: 8 },
  { text: 'South row', x: -1.9, y: -27, dir: -1, len: 8 },
  { text: 'West row', x: -17, y: -2.2, dir: -1, len: 8 },
];

const RAD = Math.PI / 180;

/**
 * A row of `n` stones along bearing `bearing` (degrees from north), from `r0` to `r1` metres out
 * from the point (ax, ay) it's aimed at, and its axis from that point to its far end.
 */
function row(out, axes, group, n, bearing, r0, r1, ax, ay, height) {
  const dx = Math.sin(bearing * RAD), dy = Math.cos(bearing * RAD);
  axes.push({ group, x0: ax, y0: ay, x1: ax + dx * r1, y1: ay + dy * r1 });
  for (let i = 0; i < n; i++) {
    const r = r0 + ((r1 - r0) * i) / Math.max(1, n - 1);
    out.push({ x: ax + dx * r, y: ay + dy * r, w: 1.1, d: 0.35, angle: Math.atan2(dy, dx), height, group });
  }
}

/**
 * @typedef {{ group: string, x0: number, y0: number, x1: number, y1: number }} Axis
 * @returns {{ stones: Stone[], axes: Axis[], cairn: { x: number, y: number, r: number } }}
 */
export function layout() {
  /** @type {Stone[]} */
  const stones = [];
  /** @type {Axis[]} */
  const axes = [];

  // The ring: 13 stones, the east half pressed flat.
  for (let i = 0; i < 13; i++) {
    const a = (i / 13) * 2 * Math.PI + 0.12; // from north, clockwise
    const sx = Math.sin(a), sy = Math.cos(a);
    const rx = sx > 0 ? 5.4 : 6.6;
    stones.push({ x: sx * rx, y: sy * 6.7, w: 1.2, d: 0.35, angle: Math.atan2(-sx * 6.7, sy * rx), height: 3, group: 'circle' });
  }

  // The monolith: 4.8 m tall, 1.5 m wide, broad faces north and south.
  stones.push({ x: -0.8, y: 0, w: 1.5, d: 0.3, angle: 0, height: 4.8, group: 'circle' });

  // The avenue, from just outside the ring to 83 m out, its sides spreading from 6 m to 6.7 m.
  const bearing = 10, ux = Math.sin(bearing * RAD), uy = Math.cos(bearing * RAD);
  axes.push({ group: 'avenue', x0: 0, y0: 0, x1: ux * 83, y1: uy * 83 });
  const sides = [[-1, 10, 3.5], [1, 9, 2.6]]; // west (taller), east
  for (const [side, n, height] of sides) {
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1);
      const r = 9 + f * 74;
      const half = (3 + f * 0.35) * side;
      stones.push({ x: ux * r + uy * half, y: uy * r - ux * half, w: 1.1, d: 0.35, angle: Math.atan2(uy, ux), height: height * (1 - f * 0.4), group: 'avenue' });
    }
  }

  row(stones, axes, 'east', 5, 76, 9, 32, 0, -2, 2.2);
  row(stones, axes, 'south', 5, 182, 9, 36, -1, 0, 2.4);
  row(stones, axes, 'west', 4, 266, 9, 22, 0, -1, 2);

  // Every stone a little different: none of them is a neat slab.
  const r = rng(7);
  for (const s of stones) {
    s.w *= 0.8 + r() * 0.45;
    s.d *= 0.8 + r() * 0.4;
    s.angle += (r() - 0.5) * 0.25;
  }

  return { stones, axes, cairn: { x: 2.6, y: -0.3, r: 3.2 } };
}

/**
 * A stone's outline: an irregular slab of `k` corners in metres, into `out` as x, y pairs.
 * @param {Stone} s
 * @param {() => number} r
 * @param {number} rough 0–1, how far the corners wander
 */
export function outline(s, r, rough, k = 9) {
  const out = new Float32Array(k * 2);
  const c = Math.cos(s.angle), sn = Math.sin(s.angle);
  for (let i = 0; i < k; i++) {
    const a = (i / k) * 2 * Math.PI;
    // A rounded rectangle, then pushed about.
    const ex = Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), 0.5) * s.w / 2;
    const ey = Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), 0.5) * s.d / 2;
    const j = 1 + (r() - 0.5) * rough;
    const lx = ex * j, ly = ey * j;
    out[i * 2] = s.x + lx * c - ly * sn;
    out[i * 2 + 1] = s.y + lx * sn + ly * c;
  }
  return out;
}
