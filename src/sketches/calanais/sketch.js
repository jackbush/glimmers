// Calanais — the stones of Calanais I in plan, mapped against what the bar at the bottom picks.
// Plan: the stones with their parts named. Moonrise: every
// moonrise from one major standstill to the next, each at its real bearing from the stones,
// further out the further away the Moon is, lit as it really was. Annual: the year on Lewis as a
// ring of small drawings. Poem: words going round the ring. Precession: the stars turning under a
// fixed north over the 25,772 years of the Earth's wobble. Swatches: colours from what lives there.
// Canvas 2D. The plan (whichever version the tab wants) and the band of every moonrise are drawn
// into their own canvases only when a param, the size or the tab changes; each frame copies them
// and draws what moves. Switching tabs cross-fades the old plan into the new one.

import { createPicker } from '../../kit/picker.js';
import { rng } from '../../kit/random.js';
import { LABELS, layout, outline } from './stones.js';
import { moonrises, CYCLE_DAYS, LATITUDE } from './lunar.js';
import { ENTRIES, YEAR_ROUND, KEYS, GLYPHS, SPOTS } from './annual.js';
import { POEM } from './poem.js';
import { SWATCHES } from './swatches.js';
import { CENTURIES, PERIOD, TILT, fromNorth, northAt, precessionSky } from './precession.js';


const TAU = Math.PI * 2;
const D = Math.PI / 180;
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MONO = 'ui-monospace, Menlo, monospace';
/** Under this width (CSS px), a phone: the words go top centre, clear of the picker. */
const PHONE = 700;
/** Space kept clear of the picker under the swatches and the words (CSS px). */
const BAR = 72;

const smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
/** The shortest turn from angle a to angle b. */
const turn = (a, b) => ((((b - a + Math.PI) % TAU) + TAU) % TAU) - Math.PI;
/** Catmull-Rom: the point `u` of the way from p1 to p2, on a curve that also passes p0 and p3. */
const curve = (p0, p1, p2, p3, u) =>
  p1 + 0.5 * u * (p2 - p0 + u * (2 * p0 - 5 * p1 + 4 * p2 - p3 + u * (3 * (p1 - p2) + p3 - p0)));
/** The same for angles in `a` at indices h, i, j, k, each taken the short way round from the last. */
function curveAngle(a, h, i, j, k, u) {
  const p1 = a[i], p0 = p1 + turn(p1, a[h]), p2 = p1 + turn(p1, a[j]), p3 = p2 + turn(a[j], a[k]);
  return curve(p0, p1, p2, p3, u);
}
/** `#rrggbb` a share `t` of the way from a to b, as a CSS colour. */
function mix(a, b, t) {
  const c = (i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t);
  return `rgb(${c(1)},${c(3)},${c(5)})`;
}

/** @type {import('../../kit/types').Sketch} */
export default function create({ canvas, P, model, set, capture }) {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D is not available in this browser.');
  let w = 1, h = 1, px = 1;

  // --- Data, worked out once ---
  const plan = layout();
  /** @type {Float32Array[]} */
  const shapes = [];
  const lift = new Float32Array(plan.stones.length);
  const rises = moonrises();
  const total = Math.round(CYCLE_DAYS).toLocaleString('en-GB');
  const dayText = new Array(rises.n);
  for (let i = 0; i < rises.n; i++) dayText[i] = `day ${(rises.day[i] + 1).toLocaleString('en-GB')} of ${total}`;
  let distMin = Infinity, distMax = 0, distSum = 0;
  for (let i = 0; i < rises.n; i++) {
    distMin = Math.min(distMin, rises.dist[i]);
    distMax = Math.max(distMax, rises.dist[i]);
    distSum += rises.dist[i];
  }
  const distMean = distSum / rises.n;

  // The year: every drawing on the ring, whatever kind. kind 0: dated, at the middle of its
  // months; 1: year-round; 2: a month's larger drawing.
  /** @type {{ words: string, kind: number, line: Path2D, wash: Path2D[], colour: string[] }[]} */
  const items = [];
  for (const [words, from, to, glyph, colour] of ENTRIES) {
    const g = GLYPHS[glyph];
    items.push({ words, kind: 0, line: new Path2D(g.line), wash: [new Path2D(g.wash)], colour: [colour || g.colour], from, to });
  }
  for (const [words, glyph, colour] of YEAR_ROUND) {
    const g = GLYPHS[glyph];
    items.push({ words, kind: 1, line: new Path2D(g.line), wash: [new Path2D(g.wash)], colour: [colour || g.colour], from: 1, to: 13 });
  }
  for (const [month, words, spot] of KEYS) {
    const g = SPOTS[spot];
    items.push({ words, kind: 2, line: new Path2D(g.line), wash: g.wash.map((q) => new Path2D(q[0])), colour: g.wash.map((q) => q[1]), from: month, to: month + 1 });
  }
  const N = items.length;
  const date = new Float32Array(N);
  for (let i = 0; i < N; i++) date[i] = ((((items[i].from + items[i].to) / 2 - 1) % 12) / 12) * TAU;
  // The year-round ones have no date: each goes in the middle of the widest gap left.
  {
    const taken = [];
    for (let i = 0; i < N; i++) if (items[i].kind !== 1) taken.push(date[i]);
    for (let i = 0; i < N; i++) {
      if (items[i].kind !== 1) continue;
      taken.sort((p, q) => p - q);
      let at = 0, widest = -1;
      for (let k = 0; k < taken.length; k++) {
        const next = k + 1 < taken.length ? taken[k + 1] : taken[0] + TAU;
        if (next - taken[k] > widest) { widest = next - taken[k]; at = (taken[k] + widest / 2) % TAU; }
      }
      date[i] = at;
      taken.push(at);
    }
  }
  // Placed from the biggest down, each as near its date as it fits.
  const order = Array.from({ length: N }, (_, i) => i).sort((p, q) => (items[q].kind === 2) - (items[p].kind === 2) || date[p] - date[q]);
  const angle = new Float32Array(N), radius = new Float32Array(N), size = new Float32Array(N);
  let seasonR = 1, ringIn = 1;
  // The arc that turns with the hand, drawn once pointing up (see paintArc).
  const arcSprite = document.createElement('canvas');

  // The year's hand: where it is (months from the start of January), and the pointer over the ring.
  let month = P.startMonth.value - 1;
  let pointerIn = false, pointerX = 0, pointerY = 0;
  canvas.addEventListener('pointermove', (e) => {
    const box = canvas.getBoundingClientRect();
    pointerX = ((e.clientX - box.left) * w) / box.width;
    pointerY = ((e.clientY - box.top) * h) / box.height;
    pointerIn = true;
  });
  canvas.addEventListener('pointerleave', () => { pointerIn = false; });

  // The sky for Precession, and its stars and lines within reach of the screen in screen px, from the
  // pole of the ecliptic, before it's turned (see drawPrecession).
  const sky = precessionSky();
  const starX = new Float32Array(sky.starL.length), starY = new Float32Array(sky.starL.length), starR = new Float32Array(sky.starL.length);
  const lineXY = new Float32Array(sky.lines.length);
  let starN = 0, lineN = 0;
  /** Degrees from overhead (the centre of the circle) to the pole of the ecliptic, which sits between it and the pole. */
  const ECLIPTIC_POLE = 90 - LATITUDE - TILT;

  // The tabs, and which version of the plan each one wants.
  const TABS = /** @type {string[]} */ (P.perspective.options);
  const planKey = (tab) => (tab === 'Plan' ? 'labels' : tab === 'Precession' ? 'precession' : tab === 'Swatches' ? 'swatches' : '');

  // The poem, a letter at a time, with a gap before it comes round again.
  const poemChars = Array.from(`${POEM}      `);
  const poemPos = new Float32Array(poemChars.length);
  // Each different letter is drawn once into a strip (fillText is slow, and the ring has hundreds);
  // each frame copies them out. poemX/poemW: each letter's place and width in the strip.
  const poemX = new Float32Array(poemChars.length), poemW = new Float32Array(poemChars.length);
  const poemStrip = document.createElement('canvas');
  const stripCtx = /** @type {CanvasRenderingContext2D} */ (poemStrip.getContext('2d'));
  let poemLoop = 1, stripH = 1, stripBase = 0;

  // --- Layers drawn only when a param, the size or the tab changes ---
  // Two plans: the one going (back) and the one coming (front), so a switch can cross-fade.
  const opaque = () => {
    const c = document.createElement('canvas');
    return { c, g: /** @type {CanvasRenderingContext2D} */ (c.getContext('2d', { alpha: false })) };
  };
  let back = opaque(), front = opaque();
  let frontKey = '', planFade = 1;
  const bandLayer = document.createElement('canvas');
  const bandCtx = /** @type {CanvasRenderingContext2D} */ (bandLayer.getContext('2d'));
  let builtVersion = -1, builtW = 0, builtH = 0;
  // The band's bounding box, so each frame copies only that much of it.
  let bandX = 0, bandY = 0, bandW = 1, bandH = 1;
  let cx = 0, cy = 0, half = 1, mpp = 1, degree = 1, phone = false;
  let fontSmall = '', fontWords = '', fontPoem = '';

  /** Screen position of a plan point in metres (y north). */
  const sx = (x) => cx + x * mpp;
  const sy = (y) => cy - y * mpp;
  /** Ecliptic (l, b) in screen px from the pole of the ecliptic, before it's turned: seen from above, like the plan, so longitude runs clockwise. */
  const ex = (l, b) => (90 - b) * degree * Math.cos(l * D);
  const ey = (l, b) => (90 - b) * degree * Math.sin(l * D);

  function rebuild() {
    builtVersion = model.version;
    builtW = w;
    builtH = h;
    cx = w / 2;
    cy = h / 2;
    half = Math.min(w, h) / 2;
    mpp = half / P.planMetres.value;
    degree = half / P.fieldDegrees.value;
    placeSky();
    phone = w / px < PHONE;
    fontSmall = `${11 * px}px ${MONO}`;
    fontWords = `${14 * px}px ${MONO}`;
    fontPoem = `${P.poemSize.value * px}px ${MONO}`;
    for (const c of [back.c, front.c, bandLayer]) {
      c.width = w;
      c.height = h;
    }
    shapeStones();
    frontKey = planKey(P.perspective.value);
    planFade = 1;
    paintPlan(front.g, frontKey);
    drawBand();
    placeItems();
    measurePoem();
  }

  /**
   * One version of the plan, `key` '' for the stones alone, 'labels' with their names, 'precession'
   * faint over the sky, or 'swatches' faint behind the swatches.
   */
  function paintPlan(g, key) {
    const bg = P.background.value, ink = P.ink.value, lw = P.lineWidth.value * px;
    // The circle first, the avenue and rows after it, the cairn faint.
    // Over Precession's sky every stone is the same weight.
    const base = (group) => (group === 'circle' ? 1 : group === 'cairn' ? P.cairnOpacity.value : P.pathTone.value);
    const tone = (group) => (key === 'precession' ? (group === 'cairn' ? P.cairnOpacity.value : 1) * P.precessionStones.value
      : base(group) * (key === 'swatches' ? P.swatchBack.value : 1));

    g.globalAlpha = 1;
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = ink;
    g.lineWidth = lw;
    g.lineJoin = 'round';

    // Axes: dashed, along the avenue and each row to the point it's aimed at.
    g.setLineDash([6 * px, 5 * px]);
    for (const ax of plan.axes) {
      g.globalAlpha = P.axisOpacity.value * tone(ax.group);
      g.beginPath();
      g.moveTo(sx(ax.x0), sy(ax.y0));
      g.lineTo(sx(ax.x1), sy(ax.y1));
      g.stroke();
    }

    // The cairn's kerb, dotted.
    g.globalAlpha = tone('cairn');
    g.setLineDash([lw, 3 * px]);
    g.lineCap = 'round';
    g.beginPath();
    g.arc(sx(plan.cairn.x), sy(plan.cairn.y), plan.cairn.r * mpp, 0, TAU);
    g.stroke();
    g.setLineDash([]);
    g.lineCap = 'butt';
    g.globalAlpha = 1;

    // Each stone seen from a point above the centre of the circle: its top larger and further
    // out than its foot, the further out and the taller it is, and contours up its sides.
    const eye = P.eyeHeight.value, lines = P.contourLines.value;
    for (let n = 0; n < plan.stones.length; n++) {
      const s = plan.stones[n], o = shapes[n], f = lift[n];
      const t = tone(s.group);
      if (t <= 0) continue;
      const side = P.sideTone.value * t;
      const z = eye - eye / f;

      // The sides: the foot, and a quad from each edge of the foot to the same edge of the top,
      // each wound the same way so they fill as one.
      g.fillStyle = mix(bg, ink, side);
      g.beginPath();
      trace(g, o, 1);
      for (let i = 0; i < o.length; i += 2) {
        const j = (i + 2) % o.length;
        const ax = o[i], ay = o[i + 1], bx = o[j], by = o[j + 1];
        const flip = (bx - ax) * (ay * f - ay) - (by - ay) * (ax * f - ax) < 0;
        g.moveTo(sx(ax), sy(ay));
        if (flip) {
          g.lineTo(sx(ax * f), sy(ay * f));
          g.lineTo(sx(bx * f), sy(by * f));
          g.lineTo(sx(bx), sy(by));
        } else {
          g.lineTo(sx(bx), sy(by));
          g.lineTo(sx(bx * f), sy(by * f));
          g.lineTo(sx(ax * f), sy(ay * f));
        }
        g.closePath();
      }
      g.fill('nonzero');

      if (lines > 0 && f > 1) {
        g.strokeStyle = mix(bg, ink, side * (1 - P.contourOpacity.value));
        g.beginPath();
        for (let k = 1; k <= lines; k++) {
          const zk = (z * k) / (lines + 1);
          trace(g, o, eye / (eye - zk));
        }
        g.stroke();
      }

      g.fillStyle = mix(bg, ink, t);
      g.beginPath();
      trace(g, o, f);
      g.fill();
    }

    if (key === 'labels') paintLabels(g, ink);
    if (key === 'swatches') paintSwatches(g);
  }

  /** Precession's stars (to Faintest star) and lines that can come on screen, in px from the pole of the ecliptic. */
  function placeSky() {
    const reach = Math.hypot(w / 2, h / 2) + ECLIPTIC_POLE * degree + 8 * px;
    starN = 0;
    for (let i = 0; i < sky.starL.length; i++) {
      const mag = sky.starMag[i], x = ex(sky.starL[i], sky.starB[i]), y = ey(sky.starL[i], sky.starB[i]);
      if (mag > P.starLimit.value || Math.hypot(x, y) > reach) continue;
      starX[starN] = x;
      starY[starN] = y;
      starR[starN++] = Math.max(P.starSmallest.value, P.starSize.value * Math.pow(10, -0.13 * mag)) * px;
    }
    const L = sky.lines;
    lineN = 0;
    for (let i = 0; i < L.length; i += 4) {
      const x0 = ex(L[i], L[i + 1]), y0 = ey(L[i], L[i + 1]), x1 = ex(L[i + 2], L[i + 3]), y1 = ey(L[i + 2], L[i + 3]);
      if (Math.hypot(x0, y0) > reach && Math.hypot(x1, y1) > reach) continue;
      lineXY[lineN++] = x0;
      lineXY[lineN++] = y0;
      lineXY[lineN++] = x1;
      lineXY[lineN++] = y1;
    }
  }

  /**
   * Each stone's outline (m) and how much bigger its top is than its foot, seen from Eye height:
   * the same every rebuild, so the plan and the Moon's sightline agree.
   */
  function shapeStones() {
    const r = rng(11), eye = P.eyeHeight.value;
    for (let n = 0; n < plan.stones.length; n++) {
      const s = plan.stones[n];
      shapes[n] = outline({ ...s, w: s.w * P.stoneScale.value, d: s.d * P.stoneScale.value }, r, P.stoneRough.value);
      lift[n] = eye / (eye - Math.min(s.height * P.heightScale.value, eye * 0.9));
    }
  }

  /**
   * How far from (x, y) towards the centre of the circle (screen px) the line first meets a stone,
   * its foot or its top; the whole way if it meets none.
   */
  function firstHit(x, y) {
    const dx = cx - x, dy = cy - y;
    let best = 1;
    for (let n = 0; n < shapes.length; n++) {
      const o = shapes[n];
      for (let k = 0; k < 2; k++) {
        const f = k ? lift[n] : 1;
        for (let i = 0; i < o.length; i += 2) {
          const j = (i + 2) % o.length;
          const ax = sx(o[i] * f), ay = sy(o[i + 1] * f), bx = sx(o[j] * f), by = sy(o[j + 1] * f);
          // Where the sightline crosses edge a–b, as a share u of the sightline and v of the edge.
          const ex = bx - ax, ey = by - ay, den = dx * ey - dy * ex;
          if (den === 0) continue;
          const u = ((ax - x) * ey - (ay - y) * ex) / den, v = ((ax - x) * dy - (ay - y) * dx) / den;
          if (u > 0 && u < best && v >= 0 && v <= 1) best = u;
        }
      }
    }
    return best;
  }

  /** Add a stone's outline to the path, `f` times as far from the centre. */
  function trace(g, o, f) {
    g.moveTo(sx(o[0] * f), sy(o[1] * f));
    for (let i = 2; i < o.length; i += 2) g.lineTo(sx(o[i] * f), sy(o[i + 1] * f));
    g.closePath();
  }

  /** Each part's name, at the end of a fine line running north-east or south-west from it. */
  function paintLabels(g, ink) {
    const gap = 4 * px, diag = Math.SQRT1_2;
    g.strokeStyle = ink;
    g.fillStyle = ink;
    g.lineWidth = P.lineWidth.value * px;
    g.font = fontSmall;
    g.textBaseline = 'middle';
    for (const l of LABELS) {
      const x0 = sx(l.x), y0 = sy(l.y);
      const x1 = sx(l.x + l.dir * l.len * diag), y1 = sy(l.y + l.dir * l.len * diag);
      g.globalAlpha = P.leaderOpacity.value;
      g.beginPath();
      g.moveTo(x0, y0);
      g.lineTo(x1, y1);
      g.stroke();
      g.globalAlpha = P.labelOpacity.value;
      g.textAlign = x1 < x0 ? 'right' : 'left';
      g.fillText(l.text, x1 + (x1 < x0 ? -gap : gap), y1);
    }
    g.globalAlpha = 1;
  }

  /**
   * The swatches in a grid of cards, one per species: its letter and name, its primary colour
   * wide and the rest narrower, each with its code and hex. As many columns as let it be biggest.
   */
  function paintSwatches(g) {
    const ink = P.ink.value, S = P.swatchSize.value * px;
    const prim = S * 1.8, sec = S * 1.25, gap = S * 0.15;
    const most = Math.max(...SWATCHES.map((q) => q[1].length));
    const cardW = prim + (most - 1) * (gap + sec), cardH = S * 2.3;
    const colGap = S * 0.9, rowGap = S * 0.6;
    const m = 24 * px, aw = w - 2 * m, ah = h - m - BAR * px;
    let cols = 1, scale = 0;
    for (let c = 4; c >= 1; c--) {
      const rows = Math.ceil(SWATCHES.length / c);
      const k = Math.min(1, aw / (c * cardW + (c - 1) * colGap), ah / (rows * cardH + (rows - 1) * rowGap));
      if (k > scale) { scale = k; cols = c; }
    }
    const rows = Math.ceil(SWATCHES.length / cols);
    const gw = cols * cardW + (cols - 1) * colGap, gh = rows * cardH + (rows - 1) * rowGap;
    const ox = (w - gw * scale) / 2, oy = m + (ah - gh * scale) / 2;
    g.setTransform(scale, 0, 0, scale, ox, oy);
    g.lineWidth = P.lineWidth.value * px / scale;
    g.textBaseline = 'alphabetic';
    g.textAlign = 'left';
    SWATCHES.forEach(([name, colours], n) => {
      const letter = String.fromCharCode(65 + n);
      const x = (n % cols) * (cardW + colGap), y = Math.floor(n / cols) * (cardH + rowGap);
      g.globalAlpha = P.textOpacity.value;
      g.fillStyle = ink;
      g.font = `${S * 0.3}px ${MONO}`;
      g.fillText(letter, x, y + S * 0.4);
      g.font = `${S * 0.34}px ${MONO}`;
      g.fillText(name, x + S * 0.4, y + S * 0.4);
      let cx0 = x;
      colours.forEach((hex, i) => {
        const cw = i === 0 ? prim : sec, top = y + S * 0.65;
        g.globalAlpha = 1;
        g.fillStyle = hex;
        g.fillRect(cx0, top, cw, S);
        // A faint edge, so the dark ones still show on a dark page.
        g.globalAlpha = 0.2;
        g.strokeStyle = ink;
        g.strokeRect(cx0, top, cw, S);
        g.fillStyle = ink;
        g.font = `${S * 0.26}px ${MONO}`;
        g.globalAlpha = P.textOpacity.value;
        g.fillText(`${letter}${i + 1}`, cx0, top + S * 1.38);
        g.globalAlpha = P.textOpacity.value * 0.6;
        g.fillText(hex, cx0, top + S * 1.68);
        cx0 += cw + gap;
      });
    });
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
  }

  /** Where each letter of the poem sits along the ring, and the strip of letters to copy from. */
  function measurePoem() {
    const size = P.poemSize.value * px, pad = Math.ceil(size * 0.3);
    stripH = Math.ceil(size * 1.5);
    stripBase = Math.ceil(size * 1.1);
    ctx.font = fontPoem;
    /** @type {Map<string, number>} */
    const cell = new Map();
    let stripW = 0, at = 0;
    for (let i = 0; i < poemChars.length; i++) {
      const adv = ctx.measureText(poemChars[i]).width;
      poemPos[i] = at + adv / 2;
      at += adv;
      poemW[i] = Math.ceil(adv) + 2 * pad;
      if (!cell.has(poemChars[i])) {
        cell.set(poemChars[i], stripW);
        stripW += poemW[i];
      }
      poemX[i] = /** @type {number} */ (cell.get(poemChars[i]));
    }
    poemLoop = Math.max(1, at);
    poemStrip.width = Math.max(1, stripW);
    poemStrip.height = stripH;
    stripCtx.font = fontPoem;
    stripCtx.fillStyle = P.ink.value;
    stripCtx.textAlign = 'center';
    stripCtx.textBaseline = 'alphabetic';
    for (const [ch, x] of cell) {
      const i = poemChars.indexOf(ch);
      stripCtx.fillText(ch, x + poemW[i] / 2, stripBase);
    }
  }

  /** Where rise i sits on screen, for distance `dist` and bearing `az`. */
  const orbit = (dist) => half * (P.orbitNear.value + (P.orbitFar.value - P.orbitNear.value) * (dist - distMin) / (distMax - distMin));

  function drawBand() {
    const g = bandCtx, r = P.bandDot.value * px;
    g.clearRect(0, 0, w, h);
    g.fillStyle = P.ink.value;
    g.globalAlpha = P.bandOpacity.value;
    g.beginPath();
    let x0 = w, y0 = h, x1 = 0, y1 = 0;
    for (let i = 0; i < rises.n; i++) {
      const rad = orbit(rises.dist[i]);
      const x = cx + Math.sin(rises.az[i]) * rad, y = cy - Math.cos(rises.az[i]) * rad;
      x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
      g.moveTo(x + r, y);
      g.arc(x, y, r, 0, TAU);
    }
    g.fill();
    g.globalAlpha = 1;
    bandX = Math.max(0, Math.floor(x0 - r - 1));
    bandY = Math.max(0, Math.floor(y0 - r - 1));
    bandW = Math.max(1, Math.min(w, Math.ceil(x1 + r + 1)) - bandX);
    bandH = Math.max(1, Math.min(h, Math.ceil(y1 + r + 1)) - bandY);
  }

  /**
   * Where each drawing sits: the months' larger ones on the ring at the middle of their month, then
   * the rest as near their date as they'll go, in rows either side of the ring, moving along it
   * only when every row is full there.
   */
  function placeItems() {
    // Smaller on a small screen, so the rows still fit.
    const k = Math.min(1, Math.max(0.6, half / px / 380));
    const gs = P.glyphSize.value * px * k, ks = P.spotSize.value * px * k, gap = P.glyphGap.value * px;
    const R = P.ringRadius.value * half, step = gs * P.rowSpacing.value;
    const rows = [0, 1, -1, 2, -2];
    const fits = (n, q, rr) => {
      const x = Math.sin(q) * rr, y = Math.cos(q) * rr;
      for (let m = 0; m < n; m++) {
        const o = order[m];
        if (Math.hypot(x - Math.sin(angle[o]) * radius[o], y - Math.cos(angle[o]) * radius[o]) < size[o] + size[order[n]] + gap) return false;
      }
      return true;
    };
    for (let n = 0; n < N; n++) {
      const i = order[n];
      size[i] = items[i].kind === 2 ? ks : gs;
      angle[i] = date[i];
      radius[i] = R;
      if (items[i].kind === 2) continue;
      search: for (let s = 0; s <= 40; s++) {
        for (const row of rows) {
          for (const sign of s ? [1, -1] : [1]) {
            const q = date[i] + sign * s * 0.006, rr = R + row * step;
            if (fits(n, q, rr)) { angle[i] = q; radius[i] = rr; break search; }
          }
        }
      }
    }
    ringIn = R - 2 * step - gs;
    seasonR = R + 2 * step + gs + P.seasonInset.value * px + (P.seasonWidth.value * px) / 2;
    paintArc();
  }

  /**
   * The arc pointing straight up from the middle of a square canvas: from inside the innermost row
   * to the inner edge of the seasons, faded at its sides (a conic gradient) and towards its inner
   * edge (a radial one, cut in).
   */
  function paintArc() {
    const inner = Math.max(0, ringIn - P.highlightReach.value * px), outer = seasonR - (P.seasonWidth.value * px) / 2;
    const size = Math.ceil(outer * 2 + 4);
    arcSprite.width = size;
    arcSprite.height = size;
    const g = /** @type {CanvasRenderingContext2D} */ (arcSprite.getContext('2d'));
    const span = (P.highlightWidth.value * Math.PI) / 180, soft = (P.highlightFeather.value * Math.PI) / 180;
    const all = span + 2 * soft, c = P.highlight.value;
    const clear = mix(c, c, 0).replace('rgb(', 'rgba(').replace(')', ',0)');
    g.translate(size / 2, size / 2);
    const sides = g.createConicGradient(-Math.PI / 2 - all / 2, 0, 0);
    sides.addColorStop(0, clear);
    sides.addColorStop(soft / TAU, c);
    sides.addColorStop((soft + span) / TAU, c);
    sides.addColorStop(all / TAU, clear);
    sides.addColorStop(1, clear);
    g.fillStyle = sides;
    g.beginPath();
    g.arc(0, 0, outer, -Math.PI / 2 - all / 2, -Math.PI / 2 + all / 2);
    g.arc(0, 0, inner, -Math.PI / 2 + all / 2, -Math.PI / 2 - all / 2, true);
    g.fill();
    const fade = g.createRadialGradient(0, 0, inner, 0, 0, outer);
    fade.addColorStop(0, 'rgba(0,0,0,0)');
    fade.addColorStop(Math.min(1, (P.highlightSoft.value * px) / (outer - inner)), '#000');
    fade.addColorStop(1, '#000');
    g.globalCompositeOperation = 'destination-in';
    g.fillStyle = fade;
    g.fillRect(-size / 2, -size / 2, size, size);
  }

  // --- The picker and the cross-fade ---
  const picker = capture ? null : createPicker(canvas, P.perspective, set);
  // How far each tab has faded in, 0 to 1.
  const weights = new Float32Array(TABS.length);
  weights[Math.max(0, TABS.indexOf(String(P.perspective.value)))] = 1;

  function drawMoon(t, a) {
    const n = rises.n, ink = P.ink.value, lw = P.lineWidth.value * px;
    ctx.globalAlpha = a;
    ctx.drawImage(bandLayer, bandX, bandY, bandW, bandH, bandX, bandY, bandW, bandH);

    // Between rises the Moon runs on a curve through the rise before, this one, the next and the
    // one after, at an even pace, so it never stops; each rise it passes drops a dot.
    const pos = Math.max(0, t) / P.riseSeconds.value;
    const u = pos - Math.floor(pos);
    const i = Math.floor(pos) % n, h = (i - 1 + n) % n, j = (i + 1) % n, k = (i + 2) % n;
    const az = curveAngle(rises.az, h, i, j, k, u);
    const dist = curve(rises.dist[h], rises.dist[i], rises.dist[j], rises.dist[k], u);
    const lit = Math.min(1, Math.max(0, curve(rises.lit[h], rises.lit[i], rises.lit[j], rises.lit[k], u)));
    const sun = curveAngle(rises.sunAz, h, i, j, k, u);
    const rad = orbit(dist);
    const x = cx + Math.sin(az) * rad, y = cy - Math.cos(az) * rad;

    ctx.fillStyle = ink;
    ctx.strokeStyle = ink;
    ctx.lineWidth = lw;

    // The latest rises, fading with age.
    const trail = P.trailCount.value, dot = P.trailDot.value * px;
    for (let k = 0; k < trail; k++) {
      const m = (i - k + n) % n;
      const rr = orbit(rises.dist[m]);
      ctx.globalAlpha = a * P.trailOpacity.value * (1 - k / trail);
      ctx.beginPath();
      ctx.arc(cx + Math.sin(rises.az[m]) * rr, cy - Math.cos(rises.az[m]) * rr, dot, 0, TAU);
      ctx.fill();
    }

    // The sightline from the centre of the circle, firmer from the Moon to the first stone in
    // its way (or the whole way, when it finds a gap).
    ctx.globalAlpha = a * P.sightOpacity.value;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(x, y);
    ctx.stroke();
    const hit = firstHit(x, y);
    ctx.globalAlpha = a * P.sightFirm.value;
    ctx.lineWidth = lw * P.sightFirmWidth.value;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (cx - x) * hit, y + (cy - y) * hit);
    ctx.stroke();
    ctx.lineWidth = lw;

    // The Moon, its lit side towards the Sun.
    const r = P.moonSize.value * px * (distMean / dist);
    const s = Math.atan2(-Math.cos(sun), Math.sin(sun));
    ctx.setTransform(Math.cos(s), Math.sin(s), -Math.sin(s), Math.cos(s), x, y);
    ctx.globalAlpha = a * P.moonDark.value;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.stroke();
    ctx.globalAlpha = a;
    ctx.beginPath();
    ctx.arc(0, 0, r, -Math.PI / 2, Math.PI / 2, false);
    const rx = r * Math.abs(1 - 2 * lit);
    if (lit < 0.5) ctx.ellipse(0, 0, rx, r, 0, Math.PI / 2, -Math.PI / 2, true);
    else ctx.ellipse(0, 0, rx, r, 0, Math.PI / 2, 1.5 * Math.PI, false);
    ctx.fill();
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    words(a, dayText[i], '', ink);
  }

  /**
   * Move the year's hand: round at Year (s) a turn, or, while the pointer is over the ring, to the
   * pointer, from where it carries on once the pointer leaves.
   */
  function turnYear(dt, rdt, a) {
    const dx = pointerX - cx, dy = pointerY - cy, d = Math.hypot(dx, dy);
    if (pointerIn && a > 0.5 && d > ringIn - 20 * px && d < seasonR + P.seasonWidth.value * px) {
      const to = (((Math.atan2(dx, -dy) / TAU) * 12) % 12 + 12) % 12;
      const by = ((((to - month + 6) % 12) + 12) % 12) - 6;
      month += by * (1 - Math.exp(-rdt * P.hoverFollow.value));
    } else {
      month += (dt / P.yearSeconds.value) * 12;
    }
    month = ((month % 12) + 12) % 12;
  }

  function drawAnnual(a) {
    const ink = P.ink.value, lw = P.lineWidth.value * px;
    const hand = (month / 12) * TAU;
    ctx.strokeStyle = ink;
    ctx.lineWidth = lw;

    // The seasons, a quarter each from March, in the colour of something at its height then.
    const sw = P.seasonWidth.value * px, nick = (P.seasonGap.value * Math.PI) / 180;
    ctx.globalAlpha = a * P.seasonOpacity.value;
    ctx.lineWidth = sw;
    for (let k = 0; k < 4; k++) {
      ctx.strokeStyle = k === 0 ? P.seasonSpring.value : k === 1 ? P.seasonSummer.value : k === 2 ? P.seasonAutumn.value : P.seasonWinter.value;
      const q0 = ((2 + 3 * k) / 12) * TAU - Math.PI / 2;
      ctx.beginPath();
      ctx.arc(cx, cy, seasonR, q0 + nick / 2, q0 + TAU / 4 - nick / 2);
      ctx.stroke();
    }
    ctx.strokeStyle = ink;
    ctx.lineWidth = lw;

    // Ticks between the months, across the seasons, and the hand, up to where the arc starts.
    ctx.globalAlpha = a * P.tickOpacity.value;
    ctx.beginPath();
    for (let m = 0; m < 12; m++) {
      const q = (m / 12) * TAU, sn = Math.sin(q), cs = Math.cos(q);
      ctx.moveTo(cx + sn * (seasonR - sw * 0.7), cy - cs * (seasonR - sw * 0.7));
      ctx.lineTo(cx + sn * (seasonR + sw * 0.7), cy - cs * (seasonR + sw * 0.7));
    }
    ctx.stroke();
    ctx.globalAlpha = a * P.handOpacity.value;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    const tip = Math.max(0, ringIn - P.highlightReach.value * px);
    ctx.lineTo(cx + Math.sin(hand) * tip, cy - Math.cos(hand) * tip);
    ctx.stroke();

    // A dark arc in from the seasons, centred on the hand and turning with it, soft at its sides
    // and inner edge. The last drawing the hand passed names itself.
    ctx.globalAlpha = a;
    ctx.setTransform(Math.cos(hand), Math.sin(hand), -Math.sin(hand), Math.cos(hand), cx, cy);
    ctx.drawImage(arcSprite, -arcSprite.width / 2, -arcSprite.height / 2);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    let passed = 0, passedBy = TAU;
    for (let i = 0; i < N; i++) {
      const behind = (hand - angle[i] + 2 * TAU) % TAU;
      if (behind < passedBy) { passedBy = behind; passed = i; }
    }

    // The drawings: a wash of colour a little off the line, then the line.
    const wash = P.washOpacity.value, shift = P.washShift.value * px;
    for (let i = 0; i < N; i++) {
      const it = items[i];
      const q = angle[i], x = cx + Math.sin(q) * radius[i], y = cy - Math.cos(q) * radius[i], sz = size[i];
      ctx.setTransform(sz, 0, 0, sz, x + shift, y + shift);
      ctx.globalAlpha = a * wash;
      for (let k = 0; k < it.wash.length; k++) {
        ctx.fillStyle = it.colour[k];
        ctx.fill(it.wash[k]);
      }
      ctx.setTransform(sz, 0, 0, sz, x, y);
      ctx.globalAlpha = a;
      ctx.lineWidth = lw / sz;
      ctx.stroke(it.line);
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.lineWidth = lw;

    words(a, MONTHS[Math.floor(month)], items[passed].words, ink);
  }

  /**
   * The sky over the stones, a century every Per century (s) from Start year. The centre of the
   * circle is overhead and north is straight up, at the height of the latitude, always: the
   * Earth's axis sets which way is north. What the wobble moves is the stars, round the pole of
   * the ecliptic, which sits fixed between overhead and north. The sky is held at the moment that
   * pole is due north, so only the wobble turns it.
   */
  function drawPrecession(t, a) {
    const ink = P.ink.value, lw = P.lineWidth.value * px;
    const into = ((((P.startYear.value - sky.start) + (Math.max(0, t) / P.centurySeconds.value) * 100) % PERIOD) + PERIOD) % PERIOD;
    const year = sky.start + into, c = Math.min(CENTURIES - 1, Math.floor(into / 100));
    // Turn the sky about the pole of the ecliptic (ox, oy) so that this year's north is straight up.
    const rot = (-90 - northAt(year)) * D, cr = Math.cos(rot), sr = Math.sin(rot);
    const ox = cx, oy = cy - ECLIPTIC_POLE * degree;
    const nx = cx, ny = cy - (90 - LATITUDE) * degree;
    ctx.fillStyle = ink;
    ctx.strokeStyle = ink;
    ctx.lineWidth = lw;

    ctx.globalAlpha = a * P.constellationOpacity.value;
    ctx.beginPath();
    for (let i = 0; i < lineN; i += 4) {
      ctx.moveTo(ox + lineXY[i] * cr - lineXY[i + 1] * sr, oy + lineXY[i] * sr + lineXY[i + 1] * cr);
      ctx.lineTo(ox + lineXY[i + 2] * cr - lineXY[i + 3] * sr, oy + lineXY[i + 2] * sr + lineXY[i + 3] * cr);
    }
    ctx.stroke();

    ctx.globalAlpha = a * P.starOpacity.value;
    ctx.beginPath();
    for (let i = 0; i < starN; i++) {
      const x = ox + starX[i] * cr - starY[i] * sr, y = oy + starX[i] * sr + starY[i] * cr, r = starR[i];
      if (x < -r || y < -r || x > w + r || y > h + r) continue;
      ctx.moveTo(x + r, y);
      ctx.arc(x, y, r, 0, TAU);
    }
    ctx.fill();

    // The way north points from the centre of the circle, out to the edge of the screen, firmer
    // from north in to the first stone in its way, as in Moonrise.
    ctx.globalAlpha = a * P.northLineOpacity.value;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx, 0);
    ctx.stroke();
    const hit = firstHit(nx, ny);
    ctx.globalAlpha = a * P.northFirm.value;
    ctx.lineWidth = lw * P.northFirmWidth.value;
    ctx.beginPath();
    ctx.moveTo(nx, ny);
    ctx.lineTo(nx, ny + (cy - ny) * hit);
    ctx.stroke();
    ctx.lineWidth = lw;
    ctx.globalAlpha = a;
    ctx.beginPath();
    ctx.arc(nx, ny, P.northSize.value * px, 0, TAU);
    ctx.stroke();

    // The stars north passes, ringed and named, the nearest brightest.
    let near = 0, nd = 180;
    for (let k = 0; k < sky.names.length; k++) {
      const d = fromNorth(year, sky.nameL[k], sky.nameB[k]);
      if (d < nd) { nd = d; near = k; }
    }
    ctx.font = fontSmall;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    for (let k = 0; k < sky.names.length; k++) {
      const X = ex(sky.nameL[k], sky.nameB[k]), Y = ey(sky.nameL[k], sky.nameB[k]);
      const x = ox + X * cr - Y * sr, y = oy + X * sr + Y * cr;
      ctx.globalAlpha = a * P.starNameOpacity.value;
      ctx.beginPath();
      ctx.arc(x, y, 6 * px, 0, TAU);
      ctx.stroke();
      ctx.globalAlpha = a * (k === near ? P.starNameNear.value : P.starNameOpacity.value);
      ctx.fillText(sky.names[k], x + 10 * px, y);
    }

    words(a, sky.counter[c], sky.heading[c], ink);
  }

  /** The perspective's words: bottom left above the picker, or top centre on a phone. */
  function words(a, small, big, ink) {
    const m = 14 * px, foot = h - BAR * px;
    ctx.fillStyle = ink;
    ctx.textAlign = phone ? 'center' : 'left';
    const x = phone ? w / 2 : m;
    ctx.globalAlpha = a * P.textOpacity.value * 0.75;
    ctx.font = fontSmall;
    ctx.textBaseline = phone ? 'top' : 'bottom';
    if (phone) {
      ctx.fillText(small, x, m + 6 * px);
      ctx.globalAlpha = a * P.textOpacity.value;
      ctx.font = fontWords;
      ctx.fillText(big, x, m + 26 * px);
    } else {
      ctx.fillText(small, x, foot - (big ? 24 * px : 0));
      ctx.globalAlpha = a * P.textOpacity.value;
      ctx.font = fontWords;
      ctx.fillText(big, x, foot);
    }
  }

  /**
   * The poem going round the ring, a letter at a time, lit at the top where it's read and fading
   * either side. It runs anticlockwise, so at the top the words come in from the right.
   */
  function drawPoem(t, a) {
    const R = P.poemRadius.value * half, C = TAU * R;
    const adv = poemLoop / poemChars.length;
    const off = (((Math.max(0, t) * P.poemSpeed.value * adv) % poemLoop) + poemLoop) % poemLoop;
    const reach = P.poemReach.value * C, rest = P.poemRest.value;
    for (let i = 0; i < poemChars.length; i++) {
      if (poemChars[i] === ' ') continue;
      // Every place this letter falls on the ring, from half way round one side to the other.
      const first = ((((poemPos[i] - off + C / 2) % poemLoop) + poemLoop) % poemLoop) - C / 2;
      for (let arc = first; arc < C / 2; arc += poemLoop) {
        const q = arc / R, cs = Math.cos(q), sn = Math.sin(q);
        ctx.globalAlpha = a * (rest + (1 - rest) * (1 - smooth(Math.abs(arc) / reach)));
        ctx.setTransform(cs, sn, -sn, cs, cx + sn * R, cy - cs * R);
        ctx.drawImage(poemStrip, poemX[i], 0, poemW[i], stripH, -poemW[i] / 2, -stripBase, poemW[i], stripH);
      }
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  return {
    resize(width, height, pxRatio) {
      w = width;
      h = height;
      px = pxRatio;
    },
    frame(t, dt, _rt, rdt) {
      if (model.version !== builtVersion || w !== builtW || h !== builtH) rebuild();
      picker?.sync();

      // Cross-fade, on real time so it runs while paused.
      const step = P.perspectiveFade.value > 0 ? rdt / P.perspectiveFade.value : 1;
      const tab = TABS.indexOf(String(P.perspective.value));
      for (let i = 0; i < weights.length; i++) weights[i] = Math.min(1, Math.max(0, weights[i] + (i === tab ? step : -step)));
      turnYear(dt, rdt, weights[TABS.indexOf('Annual')]);

      // A new plan: what's on screen becomes the back (folding a half-done fade into it), and the
      // new one fades in over it.
      const key = planKey(P.perspective.value);
      if (key !== frontKey) {
        if (planFade >= 1) {
          const was = back;
          back = front;
          front = was;
        } else if (planFade > 0) {
          back.g.globalAlpha = smooth(planFade);
          back.g.drawImage(front.c, 0, 0);
          back.g.globalAlpha = 1;
        }
        frontKey = key;
        planFade = 0;
        paintPlan(front.g, key);
      }
      planFade = Math.min(1, planFade + step);

      ctx.globalAlpha = 1;
      if (planFade < 1) {
        ctx.drawImage(back.c, 0, 0);
        ctx.globalAlpha = smooth(planFade);
      }
      ctx.drawImage(front.c, 0, 0);
      for (let i = 0; i < weights.length; i++) {
        if (weights[i] <= 0) continue;
        const a = smooth(weights[i]);
        if (TABS[i] === 'Moonrise') drawMoon(t, a);
        else if (TABS[i] === 'Annual') drawAnnual(a);
        else if (TABS[i] === 'Poem') drawPoem(t, a);
        else if (TABS[i] === 'Precession') drawPrecession(t, a);
      }
      ctx.globalAlpha = 1;
    },
  };
}
