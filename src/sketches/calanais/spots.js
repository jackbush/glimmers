// Calanais — each month's larger drawing on the Annual ring, after Sprig's botanical plates: a
// fine-pen line, hatching on the shaded side, and washes of colour a little off the line. Each is
// built once from a few shapes (leaves, tapered stems, bodies traced through points) in a box from
// -1 to 1, y down.

/** @typedef {[number, number][]} Pts */

const f = (v) => +v.toFixed(3);
const TAU = Math.PI * 2;

/** Points as path data, closed or open. */
const path = (pts, close = false) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${f(x)},${f(y)}`).join('') + (close ? 'Z ' : ' ');

/** A Catmull-Rom curve through `pts`, `n` samples a span, open or closed. */
function spline(pts, n = 8, closed = false) {
  /** @type {Pts} */
  const out = [];
  const m = pts.length, spans = closed ? m : m - 1;
  const at = (i) => (closed ? pts[((i % m) + m) % m] : pts[Math.max(0, Math.min(m - 1, i))]);
  for (let i = 0; i < spans; i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    for (let k = 0; k < n; k++) {
      const u = k / n;
      const c = (a, b, c2, d) => b + 0.5 * u * (c2 - a + u * (2 * a - 5 * b + 4 * c2 - d + u * (3 * (b - c2) + d - a)));
      out.push([c(p0[0], p1[0], p2[0], p3[0]), c(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  if (!closed) out.push(pts[m - 1]);
  return out;
}

/** The unit normal to the left of the curve at sample i (y down, so "left" of a curve going right is up). */
function normal(pts, i) {
  const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
  return [dy / l, -dx / l];
}

/** The curve moved sideways by `d(t)` (t 0 to 1 along it), to its left for positive d. */
function offset(pts, d) {
  return pts.map((p, i) => {
    const n = normal(pts, i), k = d(i / (pts.length - 1));
    return /** @type {[number, number]} */ ([p[0] + n[0] * k, p[1] + n[1] * k]);
  });
}

/** A tapered tube round a spine, `w0` wide at its start and `w1` at its end. */
function tube(spine, w0, w1) {
  const w = (t) => (w0 + (w1 - w0) * t) / 2;
  return [...offset(spine, w), ...offset(spine, (t) => -w(t)).reverse()];
}

/**
 * Hatching: short strokes into a shape from its edge, from sample `a` to `b` every `step`, `len`
 * long at the middle of the run and tapering at its ends, leaning `lean` of their length along it.
 * `side` 1 goes to the curve's left, -1 its right.
 */
function hatch(pts, a, b, step, len, side = 1, lean = 0.3) {
  let d = '';
  for (let i = a; i <= b; i += step) {
    const p = pts[i], n = normal(pts, i), t = (i - a) / Math.max(1, b - a);
    const k = len * (0.35 + 0.65 * Math.sin(Math.PI * t));
    const tx = -n[1], ty = n[0];
    d += `M${f(p[0] + n[0] * side * 0.01)},${f(p[1] + n[1] * side * 0.01)}L${f(p[0] + (n[0] * side + tx * lean) * k)},${f(p[1] + (n[1] * side + ty * lean) * k)} `;
  }
  return d;
}

/** The band inside an edge, from sample a to b, `w` deep at its middle: a darker wash on the shaded side. */
function band(pts, a, b, w, side = 1) {
  const run = pts.slice(a, b + 1);
  const inner = offset(run, (t) => side * w * Math.sin(Math.PI * t));
  return path([...run, ...inner.reverse()], true);
}

/**
 * A leaf from (x, y) at angle `ang` (radians, 0 pointing right, y down), `len` long and `wid` wide
 * at its widest, bending `bend` of its length to its left. Returns its outline, midrib and edges.
 */
function leaf(x, y, ang, len, wid, bend = 0, n = 16, fat = 0.8) {
  const c = Math.cos(ang), s = Math.sin(ang), px = s, py = -c;
  /** @type {Pts} */
  const rib = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, along = len * t, side = bend * len * t * t;
    rib.push([x + c * along + px * side, y + s * along + py * side]);
  }
  const w = (t) => wid * 0.5 * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.85)), fat);
  const left = offset(rib, w), right = offset(rib, (t) => -w(t));
  return { out: [...left, ...right.slice(0, -1).reverse()], rib, left, right };
}

/** A leaf's veins: from the midrib out to each edge, forward. */
function veins(l, k = 4) {
  let d = '';
  const n = l.rib.length - 1;
  for (let j = 1; j <= k; j++) {
    const i = Math.round((j / (k + 1)) * n * 0.9), e = Math.min(n, i + Math.round(n * 0.18));
    for (const edge of [l.left, l.right]) {
      const r = l.rib[i], p = edge[e];
      d += `M${f(r[0])},${f(r[1])}L${f(r[0] + (p[0] - r[0]) * 0.8)},${f(r[1] + (p[1] - r[1]) * 0.8)} `;
    }
  }
  return d;
}

/** Points on an ellipse round (x, y), turned `rot`, `n` of them, for closed shapes. */
const ellipse = (x, y, rx, ry, rot = 0, n = 24) => Array.from({ length: n }, (_, i) => {
  const a = (i / n) * TAU, ex = Math.cos(a) * rx, ey = Math.sin(a) * ry;
  return /** @type {[number, number]} */ ([x + ex * Math.cos(rot) - ey * Math.sin(rot), y + ex * Math.sin(rot) + ey * Math.cos(rot)]);
});

/** A rounded petal from (x, y) out at angle `ang`, `len` long, nicked at its tip by `notch`. */
function petal(x, y, ang, len, wid, notch = 0) {
  const c = Math.cos(ang), s = Math.sin(ang);
  const at = (u, v) => /** @type {[number, number]} */ ([x + c * u * len - s * v * wid, y + s * u * len + c * v * wid]);
  return spline([at(0, 0), at(0.35, -0.42), at(0.8, -0.5), at(1, -0.22), at(1 - notch, 0), at(1, 0.22), at(0.8, 0.5), at(0.35, 0.42)], 5, true);
}

/** Collects a drawing: its line, its hatching and its washes by colour. */
function sheet() {
  const s = { line: '', shade: '', wash: /** @type {Record<string, string>} */ ({}) };
  return {
    s,
    line(d) { s.line += d; },
    shade(d) { s.shade += d; },
    wash(colour, d) { s.wash[colour] = (s.wash[colour] || '') + d; },
    /** A closed shape: outlined, washed in `colour`. */
    shape(pts, colour) { const d = path(pts, true); s.line += d; if (colour) this.wash(colour, d); },
    done() { return { line: s.line, shade: s.shade, wash: Object.entries(s.wash).map(([c, d]) => /** @type {[string, string]} */ ([d, c])) }; },
  };
}

/** A few blades of grass from a base, fanned, for ground under things. */
function tuft(g, x, y, n, h, spread, colour, seed = 0) {
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (i / Math.max(1, n - 1) - 0.5) * spread + Math.sin(seed + i * 2.3) * 0.12;
    const l = leaf(x + (i - n / 2) * 0.02, y, a, h * (0.7 + 0.3 * Math.abs(Math.sin(seed + i * 1.7))), 0.035, (i % 2 ? 1 : -1) * 0.18, 10, 0.6);
    g.shape(l.out, colour);
  }
}

/** Ripples on water: short broken lines. */
function ripples(y0, rows, spread = 1) {
  let d = '';
  for (let r = 0; r < rows; r++) {
    const y = y0 + r * 0.09, w = spread * (1 - r * 0.18);
    for (let k = 0; k < 3; k++) {
      const x0 = -w + k * w * 0.72 + (r % 2) * 0.15, x1 = x0 + w * 0.45;
      d += `M${f(x0)},${f(y)}Q${f((x0 + x1) / 2)},${f(y - 0.025)} ${f(x1)},${f(y)} `;
    }
  }
  return d;
}

// --- January: an eider drake on the water ---
function eider() {
  const g = sheet();
  // Water first, a band of soft swell.
  g.wash('#3c5466', path(spline([[-1, 0.3], [-0.5, 0.26], [0, 0.3], [0.5, 0.26], [1, 0.3], [1, 0.46], [0.5, 0.42], [0, 0.47], [-0.5, 0.42], [-1, 0.46]], 6, true), true));
  // Body, from the tail round the back and over the head to the bill, then under the breast.
  const body = spline([[-0.92, 0.1], [-0.7, -0.1], [-0.3, -0.16], [0.08, -0.2], [0.24, -0.4], [0.42, -0.56], [0.6, -0.54], [0.72, -0.44], [0.95, -0.3], [0.74, -0.25], [0.6, -0.12], [0.55, 0.06], [0.42, 0.24], [0, 0.32], [-0.5, 0.3], [-0.82, 0.22]], 8, true);
  g.wash('#eeeae0', path(body, true));
  g.line(path(body, true));
  // Black flank and belly, under a line from the breast to the tail.
  const flank = spline([[-0.88, 0.08], [-0.5, 0.06], [-0.1, 0.08], [0.3, 0.12], [0.5, 0.15]], 8);
  g.line(path(flank));
  g.wash('#26231f', path([...flank, [0.42, 0.24], [0, 0.32], [-0.5, 0.3], [-0.82, 0.22]], true));
  // Black cap, pale green nape, a rosy breast.
  g.shape(spline([[0.28, -0.42], [0.42, -0.55], [0.6, -0.53], [0.64, -0.46], [0.42, -0.42]], 6, true), '#26231f');
  g.wash('#9fb37a', path(spline([[0.18, -0.36], [0.3, -0.42], [0.36, -0.3], [0.3, -0.24], [0.18, -0.27]], 5, true), true));
  g.wash('#e8cfb4', path(spline([[0.3, -0.1], [0.5, -0.16], [0.55, 0.0], [0.42, 0.08], [0.32, 0.02]], 5, true), true));
  // The bill, olive-grey, and the eye.
  g.wash('#a9ad8a', path([[0.72, -0.44], [0.95, -0.3], [0.74, -0.25], [0.68, -0.36]], true));
  g.line('M0.72,-0.38 L0.86,-0.31 ' + path(ellipse(0.6, -0.42, 0.016, 0.016, 0, 8), true));
  // Tertials curling over the flank.
  g.line(path(spline([[-0.6, -0.06], [-0.32, -0.15], [-0.08, -0.11], [-0.28, -0.04]], 6)));
  g.line(path(spline([[-0.44, -0.09], [-0.18, -0.15], [0.02, -0.07]], 6)));
  // Shading under the breast and along the flank; its reflection and the ripples.
  g.shade(hatch(body, 88, 118, 2, 0.1, 1, 0.4));
  g.shade(hatch(flank, 2, 30, 2, 0.08, -1, 0.2));
  g.wash('#1d2a33', path(spline([[-0.7, 0.36], [0, 0.38], [0.45, 0.36], [0.2, 0.44], [-0.5, 0.42]], 5, true), true));
  g.line(ripples(0.5, 3, 0.9));
  return g.done();
}

// --- February: a raven overhead, its fingered wings spread ---
function raven() {
  const g = sheet();
  for (const s of [1, -1]) {
    const m = (pts) => pts.map(([x, y]) => /** @type {[number, number]} */ ([x * s, y]));
    // The primaries first, so the arm of the wing covers their bases.
    for (let k = 0; k < 5; k++) {
      const a = -0.5 + k * 0.24, bx = 0.66 + k * 0.012, by = -0.3 + k * 0.07;
      const lf = leaf(bx * s, by, s > 0 ? a : Math.PI - a, 0.32 - k * 0.025, 0.085, 0, 10, 0.55);
      g.shape(lf.out, '#26262c');
      g.line(path(lf.rib.slice(0, 8)));
    }
    const arm = spline(m([[0.06, -0.3], [0.3, -0.4], [0.58, -0.4], [0.74, -0.32], [0.76, -0.12], [0.62, 0.0], [0.5, 0.04], [0.38, 0.05], [0.26, 0.08], [0.12, 0.08]]), 6, true);
    g.shape(arm, '#2a2a30');
    // Scalloped secondaries, the coverts' edge, and a sheen on the coverts.
    let sc = '';
    for (let k = 0; k < 5; k++) {
      const x0 = (0.14 + k * 0.11) * s, x1 = (0.25 + k * 0.11) * s, y = 0.08 - k * 0.012;
      sc += `M${f(x0)},${f(y)}Q${f((x0 + x1) / 2)},${f(y + 0.05)} ${f(x1)},${f(y - 0.01)} `;
    }
    g.line(sc + path(spline(m([[0.1, -0.2], [0.35, -0.26], [0.6, -0.26]]), 6)));
    g.wash('#4a5070', path(spline(m([[0.12, -0.26], [0.35, -0.33], [0.58, -0.33], [0.6, -0.24], [0.35, -0.2], [0.12, -0.16]]), 5, true), true));
  }
  // Body, head with its heavy bill, and the wedge of the tail.
  g.shape(spline([[-0.12, 0.3], [0.12, 0.3], [0.2, 0.6], [0, 0.7], [-0.2, 0.6]], 4, true), '#26262c');
  g.line('M0,0.36 L0,0.66 M-0.06,0.36 L-0.12,0.62 M0.06,0.36 L0.12,0.62 ');
  const body = spline([[0, -0.5], [0.08, -0.42], [0.1, -0.3], [0.13, 0.0], [0.1, 0.25], [0, 0.36], [-0.1, 0.25], [-0.13, 0.0], [-0.1, -0.3], [-0.08, -0.42]], 6, true);
  g.shape(body, '#1f1f25');
  g.shape(spline([[-0.045, -0.47], [0, -0.66], [0.045, -0.47]], 3), '#3a3a40');
  g.shade(hatch(body, 20, 40, 2, 0.06, 1, 0.2));
  return g.done();
}

// --- March: a cast antler in the heather ---
function antler() {
  const g = sheet();
  const beam = spline([[-0.82, 0.55], [-0.45, 0.32], [-0.05, 0.0], [0.3, -0.38], [0.48, -0.82]], 8);
  g.shape(tube(beam, 0.13, 0.05), '#d8c3a0');
  g.shade(hatch(offset(beam, (t) => -(0.13 - 0.08 * t) / 2), 2, 28, 2, 0.05, 1, 0.2));
  // Burr at the base, then tines off the beam.
  g.shape(ellipse(-0.85, 0.57, 0.08, 0.11, -0.6, 14), '#a88a64');
  const tines = [[[-0.62, 0.45], [-0.72, 0.18], [-0.62, -0.05]], [[-0.4, 0.28], [-0.42, 0.02], [-0.3, -0.2]], [[0.12, -0.15], [0.38, -0.18], [0.62, -0.32]], [[0.36, -0.52], [0.58, -0.62], [0.72, -0.82]]];
  for (const t of tines) g.shape(tube(spline(/** @type {Pts} */ (t), 6), 0.07, 0.025), '#d8c3a0');
  g.wash('#a88a64', band(tube(beam, 0.13, 0.05), 0, 18, 0.04, 1));
  // Heather and moss underneath.
  g.wash('#556045', path(spline([[-1, 0.92], [-0.6, 0.66], [-0.1, 0.7], [0.4, 0.62], [0.95, 0.78], [1, 0.92]], 6, true), true));
  for (let i = 0; i < 9; i++) {
    const x = -0.9 + i * 0.22, y = 0.78 + 0.05 * Math.sin(i * 2.1);
    g.line(`M${f(x)},${f(y + 0.12)}Q${f(x - 0.03)},${f(y)} ${f(x + 0.04)},${f(y - 0.12)} `);
    g.shade(hatch(spline([[x - 0.08, y + 0.08], [x, y - 0.02], [x + 0.08, y + 0.08]], 4), 0, 8, 2, 0.04, -1, 0));
  }
  g.wash('#8f6a86', path(ellipse(0.55, 0.66, 0.08, 0.04, 0, 10), true) + path(ellipse(-0.3, 0.68, 0.07, 0.035, 0, 10), true));
  return g.done();
}

// --- April: primroses ---
function primrose() {
  const g = sheet();
  // The rosette of crinkled leaves.
  const leaves = [[-0.05, 0.95, -2.5, 0.85, 0.42, 0.15], [0.05, 0.95, -0.55, 0.85, 0.4, -0.12], [0, 0.95, -1.95, 0.75, 0.36, 0.1], [0, 0.95, -1.2, 0.7, 0.34, -0.08]];
  for (const [x, y, a, l, w, b] of leaves) {
    const lf = leaf(x, y, a, l, w, b, 18, 0.7);
    g.shape(lf.out, '#7f8a55');
    g.line(path(lf.rib) + veins(lf, 5));
    g.shade(hatch(lf.right, 3, 15, 1, 0.07, 1, 0.3));
    g.wash('#5f6d42', band(lf.out, 2, 16, 0.06, -1));
  }
  // Flowers: five notched petals, a deeper eye, on hairy stalks.
  const flowers = [[-0.3, -0.38, 0.36, 0.2], [0.38, -0.12, 0.3, 0.7], [-0.08, 0.2, 0.26, 1.1]];
  for (const [x, y, r, rot] of flowers) {
    g.line(`M${f(x)},${f(y)}Q${f(x * 0.6)},${f((y + 0.95) / 2)} 0,0.95 `);
    for (let k = 0; k < 5; k++) g.shape(petal(x, y, rot + (k / 5) * TAU, r, r * 0.95, 0.2), '#f1dd8a');
    g.shape(ellipse(x, y, r * 0.2, r * 0.2, 0, 10), '#e8a33a');
    for (let k = 0; k < 5; k++) {
      const a = rot + (k / 5) * TAU;
      g.shade(`M${f(x + Math.cos(a) * r * 0.25)},${f(y + Math.sin(a) * r * 0.25)}L${f(x + Math.cos(a) * r * 0.55)},${f(y + Math.sin(a) * r * 0.55)} `);
    }
  }
  // A bud.
  g.line('M0.55,0.4 Q0.4,0.7 0.05,0.95 ');
  g.shape(ellipse(0.6, 0.34, 0.05, 0.1, 0.6, 12), '#cfc178');
  return g.done();
}

// --- May: thrift on the rocks ---
function thrift() {
  const g = sheet();
  // The rock and the cushion of narrow leaves on it.
  const rock = spline([[-1, 0.98], [-0.85, 0.72], [-0.4, 0.62], [0.2, 0.6], [0.75, 0.68], [1, 0.98]], 6, true);
  g.shape(rock, '#6f6a62');
  g.shade(hatch(rock, 6, 34, 2, 0.12, -1, -0.2));
  g.wash('#b9b08a', path(ellipse(0.55, 0.78, 0.09, 0.04, 0, 10), true) + path(ellipse(-0.55, 0.82, 0.06, 0.03, 0, 10), true));
  for (let i = 0; i < 16; i++) {
    const x = -0.6 + i * 0.08, a = -Math.PI / 2 + (i - 7.5) * 0.11;
    const lf = leaf(x, 0.66, a, 0.18 + 0.06 * Math.sin(i), 0.03, (i % 2 ? 0.3 : -0.3), 8, 0.6);
    g.shape(lf.out, '#5f6d4b');
  }
  // Three heads on bare stalks: a ball of florets over a papery collar.
  const heads = [[-0.35, -0.5, 0.26], [0.32, -0.25, 0.22], [0.0, -0.08, 0.17]];
  for (const [x, y, r] of heads) {
    g.line(`M${f(x)},${f(y + r * 0.6)}Q${f(x * 0.8 + 0.02)},${f((y + 0.66) / 2)} ${f(x * 0.5)},0.64 `);
    g.wash('#e4a3bd', path(ellipse(x, y, r, r * 0.9, 0, 20), true));
    g.wash('#c9708f', band(ellipse(x, y, r, r * 0.9, 0, 20), 1, 11, r * 0.3, 1));
    // The head's lumpy edge, and its florets as small dark stars all over it.
    g.line(path(ellipse(x, y, r, r * 0.9, 0, 22).map(([px, py], j) => /** @type {[number, number]} */ ([x + (px - x) * (1 + 0.06 * Math.sin(j * 2.7)), y + (py - y) * (1 + 0.06 * Math.sin(j * 2.7))])), true));
    for (let k = 0; k < 18; k++) {
      const a = k * 2.4, d = r * 0.85 * Math.sqrt((k + 0.5) / 18);
      const fx = x + Math.cos(a) * d, fy = y + Math.sin(a) * d * 0.9, fr = r * 0.09;
      for (let j = 0; j < 5; j++) {
        const b = a + (j / 5) * TAU;
        g.shade(`M${f(fx)},${f(fy)}l${f(Math.cos(b) * fr)},${f(Math.sin(b) * fr)} `);
      }
    }
    g.shape(spline([[x - r * 0.45, y + r * 0.75], [x, y + r * 1.0], [x + r * 0.45, y + r * 0.75], [x, y + r * 0.85]], 4, true), '#b9a27a');
  }
  return g.done();
}

// --- June: common cottongrass ---
function cottongrass() {
  const g = sheet();
  // Grassy leaves from the base.
  for (const [x, a, l, b] of [[-0.3, -1.85, 0.75, 0.25], [0.2, -1.2, 0.7, -0.3], [-0.05, -1.55, 0.55, 0.1], [0.35, -1.0, 0.5, 0.2], [-0.45, -2.2, 0.5, -0.15]]) {
    const lf = leaf(x, 1, a, l, 0.06, b, 12, 0.5);
    g.shape(lf.out, '#7f8a55');
    g.shade(hatch(lf.left, 2, 10, 2, 0.03, -1, 0.3));
  }
  // Stems, each ending in drooping tufts of fine hairs.
  const heads = [[-0.45, -0.45, -0.2], [0.05, -0.68, 0.1], [0.55, -0.32, 0.3]];
  for (const [x, y, lean] of heads) {
    g.line(path(spline([[x * 0.4, 1], [x * 0.8, 0.3], [x, y + 0.08]], 8)));
    g.wash('#8a6a4a', path(ellipse(x, y + 0.06, 0.025, 0.05, 0, 8), true));
    // Two or three tufts hanging from the top.
    for (let t = 0; t < 3; t++) {
      const tx = x + (t - 1) * 0.1 + lean * 0.05, ty = y + 0.12 + Math.abs(t - 1) * 0.05;
      g.line(`M${f(x)},${f(y + 0.04)}Q${f((x + tx) / 2)},${f(y - 0.02)} ${f(tx)},${f(ty)} `);
      const fluff = ellipse(tx, ty + 0.13, 0.11, 0.15, lean * 0.4, 18);
      g.wash('#efece4', path(fluff, true));
      for (let k = 0; k < 13; k++) {
        const a = Math.PI / 2 + (k / 12 - 0.5) * 2.2 + lean * 0.3, len = 0.17 + 0.06 * Math.sin(k * 1.7 + t);
        g.line(`M${f(tx)},${f(ty)}Q${f(tx + Math.cos(a) * len * 0.5 + lean * 0.03)},${f(ty + Math.sin(a) * len * 0.3)} ${f(tx + Math.cos(a) * len)},${f(ty + Math.sin(a) * len)} `);
      }
    }
  }
  return g.done();
}

/** An urn-shaped bell hanging from (x, y), `r` across, its mouth down and turned by `rot`. */
function bell(x, y, r, rot = 0) {
  const c = Math.cos(rot), s = Math.sin(rot);
  const at = (u, v) => /** @type {[number, number]} */ ([x + c * u * r - s * v * r, y + s * u * r + c * v * r]);
  return spline([at(0, 0), at(0.55, 0.3), at(0.6, 1.1), at(0.35, 1.45), at(0.15, 1.35), at(0, 1.5), at(-0.15, 1.35), at(-0.35, 1.45), at(-0.6, 1.1), at(-0.55, 0.3)], 4, true);
}

// --- July: bell heather ---
function bellheather() {
  const g = sheet();
  const stems = [[[0.0, 1], [-0.1, 0.4], [-0.2, -0.3], [-0.28, -0.85]], [[0.05, 1], [0.25, 0.5], [0.38, -0.1], [0.5, -0.5]], [[0, 1], [-0.35, 0.65], [-0.65, 0.2]]];
  for (const st of stems) {
    const sp = spline(/** @type {Pts} */ (st), 8);
    g.shape(tube(sp, 0.04, 0.015), '#6b4a3a');
    // Whorls of needle leaves up the stem.
    for (let i = 4; i < sp.length - 6; i += 3) {
      const [x, y] = sp[i], n = normal(sp, i);
      for (const side of [1, -1]) g.line(`M${f(x)},${f(y)}L${f(x + n[0] * side * 0.07 + 0.01)},${f(y + n[1] * side * 0.07 - 0.04)} `);
    }
    g.wash('#3f4a32', path(offset(sp.slice(4, -6), () => 0.05), false) + path(offset(sp.slice(4, -6), () => -0.05).reverse()) + 'Z ');
    // Bells crowded at the top, hanging round the stem.
    const top = sp.length - 1;
    for (let k = 0; k < 7; k++) {
      const i = top - 2 - k * 2, [x, y] = sp[Math.max(0, i)];
      const side = k % 2 ? 1 : -1;
      const bx = x + side * 0.08, by = y + 0.02;
      g.line(`M${f(x)},${f(y)}L${f(bx)},${f(by)} `);
      const b = bell(bx, by, 0.1, side * 0.35);
      g.shape(b, '#a3305c');
      g.wash('#7a1f45', band(b, 2, 18, 0.035, side > 0 ? 1 : -1));
      g.shade(hatch(b, 3, 15, 3, 0.04, side > 0 ? 1 : -1, 0.2));
    }
  }
  return g.done();
}

// --- August: ling ---
function ling() {
  const g = sheet();
  const branches = [[[0, 1], [0.02, 0.4], [-0.05, -0.2], [-0.15, -0.95]], [[0.01, 0.55], [0.25, 0.2], [0.42, -0.25], [0.5, -0.75]], [[-0.03, 0.3], [-0.3, 0.05], [-0.5, -0.3], [-0.62, -0.65]]];
  for (const br of branches) {
    const sp = spline(/** @type {Pts} */ (br), 10);
    g.shape(tube(sp, 0.035, 0.012), '#6b4a3a');
    // Scale leaves pressed to the lower stem.
    for (let i = 2; i < sp.length * 0.45; i += 2) {
      const [x, y] = sp[i], n = normal(sp, i);
      g.line(`M${f(x + n[0] * 0.015)},${f(y + n[1] * 0.015)}L${f(x + n[0] * 0.045 - 0.005)},${f(y + n[1] * 0.045 - 0.03)} `);
    }
    // A long spike of tiny flowers up the top half, each four-lobed, on both sides.
    for (let i = Math.floor(sp.length * 0.45); i < sp.length - 1; i++) {
      const [x, y] = sp[i], n = normal(sp, i), side = i % 2 ? 1 : -1;
      const fx = x + n[0] * side * 0.045, fy = y + n[1] * side * 0.045;
      const fl = ellipse(fx, fy, 0.035, 0.028, i, 8);
      g.shape(fl, i % 3 ? '#b48ab8' : '#c9a6cc');
      g.line(`M${f(fx - 0.015)},${f(fy)}L${f(fx + 0.015)},${f(fy)} `);
    }
    g.wash('#8a5f92', path(offset(sp.slice(Math.floor(sp.length * 0.45)), () => 0.05), false) + path(offset(sp.slice(Math.floor(sp.length * 0.45)), () => 0.01).reverse()) + 'Z ');
  }
  return g.done();
}

// --- September: deergrass turning ---
function deergrass() {
  const g = sheet();
  const blades = 15;
  for (let i = 0; i < blades; i++) {
    const t = i / (blades - 1), a = -Math.PI / 2 + (t - 0.5) * 2.4;
    const len = 1.15 - Math.abs(t - 0.5) * 0.9, bend = (t - 0.5) * 0.5 + Math.sin(i * 1.9) * 0.1;
    const lf = leaf((t - 0.5) * 0.25, 0.98, a, len, 0.045, bend, 14, 0.4);
    const warm = i % 3 === 0 ? '#d68c4c' : i % 3 === 1 ? '#b9632f' : '#c9a05a';
    g.shape(lf.out, warm);
    // A tiny brown seed head at the tip of the taller ones.
    if (len > 0.9) g.shape(ellipse(lf.rib[14][0], lf.rib[14][1], 0.02, 0.035, a + Math.PI / 2, 8), '#5c4030');
  }
  // The base of the tussock, shaded.
  const base = spline([[-0.3, 1], [-0.22, 0.8], [0, 0.72], [0.22, 0.8], [0.3, 1]], 6);
  g.shade(hatch(base, 0, 24, 2, 0.12, -1, 0.1));
  g.wash('#7a4a2a', path([...base], true));
  return g.done();
}

// --- October: a stag roaring in the rut, head and neck ---
function stag() {
  const g = sheet();
  // A second antler behind, then the head and neck thrown back.
  const antlers = (dx, dy, colour) => {
    const m = (pts) => /** @type {Pts} */ (pts.map(([x, y]) => [x + dx, y + dy]));
    const beam = spline(m([[0.12, -0.42], [0.04, -0.64], [-0.14, -0.82], [-0.38, -0.92], [-0.56, -0.9]]), 8);
    g.shape(tube(beam, 0.07, 0.03), colour);
    for (const t of [[[0.1, -0.48], [0.26, -0.58], [0.38, -0.74]], [[0.06, -0.6], [0.2, -0.74], [0.26, -0.88]], [[-0.1, -0.78], [-0.04, -0.9], [-0.04, -1]], [[-0.34, -0.91], [-0.32, -1]], [[-0.46, -0.92], [-0.54, -1]], [[-0.5, -0.91], [-0.66, -0.84]]]) {
      g.shape(tube(spline(m(t), 4), 0.04, 0.012), colour);
    }
    g.shade(hatch(offset(beam, () => -0.03), 4, 28, 3, 0.03, 1, 0));
  };
  antlers(-0.12, 0.04, '#b9a27a');
  const head = spline([[-0.4, 1], [-0.3, 0.45], [-0.16, 0.0], [-0.04, -0.28], [0.08, -0.4], [0.26, -0.47], [0.52, -0.6], [0.76, -0.7], [0.86, -0.62], [0.58, -0.44], [0.8, -0.46], [0.72, -0.34], [0.46, -0.24], [0.24, -0.16], [0.3, 0.15], [0.36, 0.55], [0.46, 1]], 6, true);
  g.shape(head, '#8c4a2b');
  // Shaggy mane down the throat and the back of the neck.
  const mane = spline([[0.26, -0.14], [0.06, 0.05], [0.02, 0.3], [0.14, 0.58], [0.38, 0.6], [0.32, 0.2]], 5, true);
  g.wash('#5c3a26', path(mane, true));
  let hair = '';
  for (let i = 0; i < 10; i++) {
    const t = i / 9, x = 0.27 + Math.sin(t * Math.PI) * 0.06, y = -0.1 + t * 0.66;
    hair += `M${f(x)},${f(y)}q-0.06,0.05 -0.04,0.12 `;
  }
  g.line(hair);
  g.shade(hatch(head, 2, 22, 2, 0.12, -1, -0.2));
  // Ear laid back, eye, the paler muzzle, the open mouth.
  const ear = leaf(0.06, -0.34, -2.6, 0.26, 0.11, 0.05, 10, 0.9);
  g.shape(ear.out, '#6e3a22');
  g.wash('#c9a27a', path(spline([[0.62, -0.64], [0.84, -0.68], [0.84, -0.58], [0.64, -0.52]], 4, true), true));
  g.wash('#3a2018', path([[0.58, -0.44], [0.86, -0.6], [0.8, -0.46]], true));
  g.line(path(ellipse(0.32, -0.46, 0.024, 0.016, -0.4, 8), true) + 'M0.74,-0.66 l0.05,-0.01 ');
  antlers(0, 0, '#d8c3a0');
  // His breath in the cold.
  g.line('M0.9,-0.72 Q0.98,-0.8 0.93,-0.9 M0.92,-0.62 Q1,-0.7 0.99,-0.82 ');
  return g.done();
}

// --- November: scarlet waxcaps in the old grassland ---
function waxcap() {
  const g = sheet();
  const caps = [[-0.35, -0.1, 0.42, '#cf432c', '#a32b1e'], [0.45, 0.2, 0.3, '#ee8a3e', '#c9602a'], [0.05, 0.42, 0.18, '#d8572f', '#a83a22']];
  for (const [x, y, r, c1, c2] of caps) {
    const stem = tube(spline([[x, y + 0.02], [x + 0.02, (y + 0.9) / 2], [x - 0.02, 0.9]], 6), r * 0.35, r * 0.3);
    g.shape(stem, c1 === '#cf432c' ? '#ee8a3e' : '#f0b060');
    g.shade(hatch(stem.slice(0, stem.length / 2), 2, stem.length / 2 - 2, 2, r * 0.12, -1, 0));
    // A shiny convex cap, gills underneath.
    const cap = spline([[x - r, y + 0.02], [x - r * 0.85, y - r * 0.55], [x, y - r * 0.85], [x + r * 0.85, y - r * 0.55], [x + r, y + 0.02], [x, y + r * 0.12]], 6, true);
    g.shape(cap, String(c1));
    g.wash(String(c2), band(cap, 0, 12, r * 0.3, -1));
    // A wet highlight left as paper.
    g.line(path(spline([[x - r * 0.5, y - r * 0.5], [x - r * 0.15, y - r * 0.72], [x + r * 0.2, y - r * 0.72]], 4)));
    for (let k = 1; k < 8; k++) {
      const gx = x - r + (2 * r * k) / 8;
      g.line(`M${f(gx)},${f(y + 0.03)}L${f(x + (gx - x) * 0.4)},${f(y + r * 0.1)} `);
    }
  }
  // Grass round them.
  tuft(g, -0.75, 0.92, 5, 0.4, 0.8, '#7f8a55', 1);
  tuft(g, 0.25, 0.92, 4, 0.32, 0.7, '#7f8a55', 3);
  tuft(g, 0.82, 0.92, 4, 0.36, 0.6, '#7f8a55', 5);
  g.line('M-1,0.92 Q0,0.88 1,0.92 ');
  return g.done();
}

// --- December: a snow bunting on the tideline ---
function bunting() {
  const g = sheet();
  const body = spline([[-0.85, 0.08], [-0.55, -0.15], [-0.15, -0.25], [0.15, -0.45], [0.42, -0.5], [0.58, -0.4], [0.62, -0.3], [0.55, -0.12], [0.45, 0.1], [0.2, 0.28], [-0.2, 0.3], [-0.55, 0.2]], 8, true);
  g.shape(body, '#f2efe6');
  g.shade(hatch(body, 64, 84, 2, 0.08, 1, 0.3));
  // Sandy cap and cheek, a buff breast band.
  g.wash('#c8a079', path(spline([[0.1, -0.4], [0.3, -0.52], [0.52, -0.46], [0.44, -0.38], [0.25, -0.36]], 5, true), true));
  g.wash('#d9b98c', path(spline([[0.35, -0.12], [0.5, -0.1], [0.45, 0.05], [0.3, 0.0]], 4, true), true));
  // The wing: black primaries at the tip, then sandy tertials with dark centres, white before them.
  const prim = leaf(-0.25, 0.08, Math.PI + 0.1, 0.62, 0.16, 0.05, 12, 0.7);
  g.shape(prim.out, '#2a2622');
  for (let k = 0; k < 3; k++) {
    const t = leaf(0.16 - k * 0.13, -0.06 + k * 0.035, Math.PI + 0.22, 0.44, 0.2, -0.05, 12, 0.8);
    g.shape(t.out, '#c8a079');
    const c = leaf(0.16 - k * 0.13, -0.06 + k * 0.035, Math.PI + 0.22, 0.38, 0.09, -0.05, 10, 0.8);
    g.wash('#4a3a2a', path(c.out, true));
  }
  // Bill and eye.
  g.shape([[0.58, -0.4], [0.72, -0.34], [0.58, -0.3]], '#e0b84a');
  g.line(path(ellipse(0.46, -0.4, 0.018, 0.018, 0, 8), true));
  // Legs, then pebbles and a strand of wrack on the shore.
  g.line('M0.05,0.28 L0.02,0.55 L-0.06,0.6 M0.02,0.55 L0.1,0.6 M0.22,0.25 L0.24,0.55 L0.16,0.6 M0.24,0.55 L0.32,0.6 ');
  g.wash('#6b5a2a', path(spline([[-1, 0.62], [-0.7, 0.58], [-0.4, 0.62], [-0.1, 0.58], [-0.1, 0.62], [-0.4, 0.66], [-0.7, 0.63], [-1, 0.66]], 4, true), true));
  for (const [x, y, rx, ry, c] of [[-0.6, 0.72, 0.18, 0.09, '#9a948a'], [-0.15, 0.7, 0.12, 0.06, '#b8b2a6'], [0.4, 0.74, 0.2, 0.1, '#8a847a'], [0.85, 0.7, 0.1, 0.05, '#c4beb2'], [0.1, 0.84, 0.14, 0.07, '#a39d92']]) {
    const p = ellipse(+x, +y, +rx, +ry, 0, 16);
    g.shape(p, String(c));
    g.shade(hatch(p, 1, 7, 1, +ry * 0.6, 1, 0));
  }
  return g.done();
}

/**
 * The larger drawings, one per month, by name: a line, hatching, and one wash per colour.
 * @type {Record<string, { line: string, shade: string, wash: [string, string][] }>}
 */
export const SPOTS = { eider: eider(), raven: raven(), antler: antler(), primrose: primrose(), thrift: thrift(), cottongrass: cottongrass(), bellheather: bellheather(), ling: ling(), deergrass: deergrass(), stag: stag(), waxcap: waxcap(), bunting: bunting() };
