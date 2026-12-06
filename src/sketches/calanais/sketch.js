// Calanais — the stones of Calanais I in plan, mapped against one perspective at a time, picked
// from the bar at the bottom. Moon: every moonrise from one major standstill to the next, each at
// its real bearing from the stones, further out the further away the Moon is, lit as it really
// was. Annual: the year on Lewis as a ring of small drawings, brightening in their season.
// Canvas 2D. The plan and the band of every moonrise are drawn once into their own canvases, and
// again only when a param or the size changes; each frame copies them (the plan with the
// background in it, the band only as far as it reaches) and draws what moves.

import { createPicker } from '../../kit/picker.js';
import { rng } from '../../kit/random.js';
import { layout, outline } from './stones.js';
import { moonrises, CYCLE_DAYS } from './lunar.js';
import { ENTRIES, GLYPHS } from './annual.js';

const TAU = Math.PI * 2;
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MONO = 'ui-monospace, Menlo, monospace';
const SERIF = '"Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif';
/** Under this width (CSS px), a phone: the words go top centre, clear of the picker. */
const PHONE = 700;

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

/** @type {import('../../kit/types').Sketch} */
export default function create({ canvas, P, model, set, capture }) {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D is not available in this browser.');
  let w = 1, h = 1, px = 1;

  // --- Data, worked out once ---
  const plan = layout();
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

  const N = ENTRIES.length;
  const glyphs = ENTRIES.map((e) => new Path2D(GLYPHS[e[3]]));
  const spanFrom = new Float32Array(N), spanLen = new Float32Array(N), mid = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    spanFrom[i] = (ENTRIES[i][1] - 1) % 12;
    spanLen[i] = ENTRIES[i][2] - ENTRIES[i][1];
    mid[i] = (((spanFrom[i] + spanLen[i] / 2) % 12) / 12) * TAU;
  }
  // Round the ring in date order; the spacing pushes neighbours apart from there.
  const order = Array.from({ length: N }, (_, i) => i).sort((a, b) => mid[a] - mid[b]);
  const angle = new Float32Array(N);

  // --- Layers drawn only when a param or the size changes ---
  const planLayer = document.createElement('canvas');
  const bandLayer = document.createElement('canvas');
  const planCtx = /** @type {CanvasRenderingContext2D} */ (planLayer.getContext('2d', { alpha: false }));
  const bandCtx = /** @type {CanvasRenderingContext2D} */ (bandLayer.getContext('2d'));
  let builtVersion = -1, builtW = 0, builtH = 0;
  // The band's bounding box, so each frame copies only that much of it.
  let bandX = 0, bandY = 0, bandW = 1, bandH = 1;
  let cx = 0, cy = 0, half = 1, mpp = 1, phone = false;
  let fontSmall = '', fontWords = '';

  /** Screen position of a plan point in metres (y north). */
  const sx = (x) => cx + x * mpp;
  const sy = (y) => cy - y * mpp;

  function rebuild() {
    builtVersion = model.version;
    builtW = w;
    builtH = h;
    cx = w / 2;
    cy = h / 2;
    half = Math.min(w, h) / 2;
    mpp = half / P.planMetres.value;
    phone = w / px < PHONE;
    fontSmall = `${11 * px}px ${MONO}`;
    fontWords = `italic 300 ${15 * px}px ${SERIF}`;
    for (const c of [planLayer, bandLayer]) {
      c.width = w;
      c.height = h;
    }
    drawPlan();
    drawBand();
    spreadGlyphs();
  }

  function drawPlan() {
    const g = planCtx, ink = P.ink.value, lw = P.lineWidth.value * px;
    g.fillStyle = P.background.value;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = ink;
    g.fillStyle = ink;
    g.lineWidth = lw;
    g.lineJoin = 'round';

    // Axes: dashed, along the avenue and each row to the point it's aimed at.
    g.globalAlpha = P.axisOpacity.value;
    g.setLineDash([6 * px, 5 * px]);
    g.beginPath();
    for (let i = 0; i < plan.axes.length; i += 4) {
      g.moveTo(sx(plan.axes[i]), sy(plan.axes[i + 1]));
      g.lineTo(sx(plan.axes[i + 2]), sy(plan.axes[i + 3]));
    }
    g.stroke();

    // The cairn's kerb, dotted.
    g.globalAlpha = P.cairnOpacity.value;
    g.setLineDash([lw, 3 * px]);
    g.lineCap = 'round';
    g.beginPath();
    g.arc(sx(plan.cairn.x), sy(plan.cairn.y), plan.cairn.r * mpp, 0, TAU);
    g.stroke();
    g.setLineDash([]);
    g.lineCap = 'butt';

    // Each stone's outline, the same every rebuild.
    const r = rng(11);
    const shapes = plan.stones.map((s) => outline({ ...s, w: s.w * P.stoneScale.value, d: s.d * P.stoneScale.value }, r, P.stoneRough.value));

    // Shadows: the outline dragged away from the light, stroke by stroke, like hatching.
    const sa = (P.shadowAngle.value * Math.PI) / 180;
    const lines = P.shadowLines.value;
    g.globalAlpha = P.shadowOpacity.value;
    g.beginPath();
    for (let k = 0; k < plan.stones.length; k++) {
      const len = plan.stones[k].height * P.shadowLength.value * P.stoneScale.value;
      for (let j = 1; j <= lines; j++) {
        const f = (len * j) / lines;
        trace(g, shapes[k], Math.sin(sa) * f, Math.cos(sa) * f);
      }
    }
    g.stroke();

    g.globalAlpha = P.stoneOpacity.value;
    g.beginPath();
    for (let k = 0; k < shapes.length; k++) trace(g, shapes[k], 0, 0);
    g.fill();
    g.globalAlpha = 1;
  }

  /** Add a stone's outline to the path, moved by (dx, dy) metres. */
  function trace(g, o, dx, dy) {
    g.moveTo(sx(o[0] + dx), sy(o[1] + dy));
    for (let i = 2; i < o.length; i += 2) g.lineTo(sx(o[i] + dx), sy(o[i + 1] + dy));
    g.closePath();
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

  /** Spread the drawings round the ring from their dates until neighbours are Spacing apart. */
  function spreadGlyphs() {
    for (let i = 0; i < N; i++) angle[i] = mid[i];
    const gap = (P.glyphGap.value * Math.PI) / 180;
    for (let pass = 0; pass < 400; pass++) {
      let moved = false;
      for (let k = 0; k < N; k++) {
        const a = order[k], b = order[(k + 1) % N];
        const d = (angle[b] - angle[a] + TAU) % TAU;
        if (d < gap - 1e-6) {
          const push = (gap - d) / 2;
          angle[a] -= push;
          angle[b] += push;
          moved = true;
        }
      }
      if (!moved) break;
    }
  }

  // --- The picker and the cross-fade ---
  const picker = capture ? null : createPicker(canvas, P.perspective, set);
  let moonWeight = P.perspective.value === 'Moon' ? 1 : 0;
  let annualWeight = 1 - moonWeight;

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

    // The sightline from the centre of the circle.
    ctx.globalAlpha = a * P.sightOpacity.value;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(x, y);
    ctx.stroke();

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

    words(a, dayText[i], '');
  }

  function drawAnnual(t, a) {
    const ink = P.ink.value, lw = P.lineWidth.value * px;
    const month = (((P.startMonth.value - 1 + (Math.max(0, t) / P.yearSeconds.value) * 12) % 12) + 12) % 12;
    const hand = (month / 12) * TAU;
    const r = P.ringRadius.value * half;
    const gs = P.glyphSize.value * px;
    ctx.strokeStyle = ink;
    ctx.lineWidth = lw;

    // Ticks between the months, and the hand.
    ctx.globalAlpha = a * P.tickOpacity.value;
    ctx.beginPath();
    for (let m = 0; m < 12; m++) {
      const q = (m / 12) * TAU, sn = Math.sin(q), cs = Math.cos(q);
      ctx.moveTo(cx + sn * (r - gs * 2.2), cy - cs * (r - gs * 2.2));
      ctx.lineTo(cx + sn * (r - gs * 1.6), cy - cs * (r - gs * 1.6));
    }
    ctx.stroke();
    ctx.globalAlpha = a * P.handOpacity.value;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.sin(hand) * (r - gs * 1.6), cy - Math.cos(hand) * (r - gs * 1.6));
    ctx.stroke();

    // The drawings, bright in their season. The last one the hand passed names itself.
    const rest = P.glyphRest.value, reach = P.seasonReach.value;
    let passed = -1, passedBy = TAU;
    for (let i = 0; i < N; i++) {
      const into = (month - spanFrom[i] + 12) % 12;
      const out = into <= spanLen[i] ? 0 : Math.min(into - spanLen[i], 12 - into);
      const on = 1 - smooth(out / reach);
      const q = angle[i];
      const behind = (hand - q + 2 * TAU) % TAU;
      if (behind < passedBy) { passedBy = behind; passed = i; }
      ctx.globalAlpha = a * (rest + (1 - rest) * on);
      ctx.setTransform(gs, 0, 0, gs, cx + Math.sin(q) * r, cy - Math.cos(q) * r);
      ctx.lineWidth = lw / gs;
      ctx.stroke(glyphs[i]);
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    words(a, MONTHS[Math.floor(month)], passed < 0 ? '' : ENTRIES[passed][0]);
  }

  /** The perspective's words: bottom left, or top centre on a phone. */
  function words(a, small, big) {
    const m = 14 * px;
    ctx.fillStyle = P.ink.value;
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
      ctx.fillText(small, x, h - m - (big ? 24 * px : 0));
      ctx.globalAlpha = a * P.textOpacity.value;
      ctx.font = fontWords;
      ctx.fillText(big, x, h - m);
    }
  }

  return {
    resize(width, height, pxRatio) {
      w = width;
      h = height;
      px = pxRatio;
    },
    frame(t, _dt, _rt, rdt) {
      if (model.version !== builtVersion || w !== builtW || h !== builtH) rebuild();
      picker?.sync();

      // Cross-fade, on real time so it runs while paused.
      const step = P.perspectiveFade.value > 0 ? rdt / P.perspectiveFade.value : 1;
      const moonOn = P.perspective.value === 'Moon';
      moonWeight = Math.min(1, Math.max(0, moonWeight + (moonOn ? step : -step)));
      annualWeight = Math.min(1, Math.max(0, annualWeight + (moonOn ? -step : step)));

      ctx.globalAlpha = 1;
      ctx.drawImage(planLayer, 0, 0);
      if (moonWeight > 0) drawMoon(t, smooth(moonWeight));
      if (annualWeight > 0) drawAnnual(t, smooth(annualWeight));
      ctx.globalAlpha = 1;
    },
  };
}
