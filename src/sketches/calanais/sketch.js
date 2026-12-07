// Calanais — the stones of Calanais I in plan, mapped against what the bar at the bottom picks.
// Plan: the stones with their parts named. Moon: every
// moonrise from one major standstill to the next, each at its real bearing from the stones,
// further out the further away the Moon is, lit as it really was. Annual: the year on Lewis as a
// ring of small drawings, brightening in their season. Poem: words going round the ring. Swatches:
// colours from what lives there.
// Canvas 2D. The plan (whichever version the tab wants) and the band of every moonrise are drawn
// into their own canvases only when a param, the size or the tab changes; each frame copies them
// and draws what moves. Switching tabs cross-fades the old plan into the new one.

import { createPicker } from '../../kit/picker.js';
import { rng } from '../../kit/random.js';
import { LABELS, layout, outline } from './stones.js';
import { moonrises, CYCLE_DAYS } from './lunar.js';
import { ENTRIES, GLYPHS } from './annual.js';
import { POEM } from './poem.js';
import { SWATCHES } from './swatches.js';

const TAU = Math.PI * 2;
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MONO = 'ui-monospace, Menlo, monospace';
const SERIF = '"Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif';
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

  // The tabs, and which version of the plan each one wants.
  const TABS = /** @type {string[]} */ (P.perspective.options);
  const planKey = (tab) => (tab === 'Plan' ? 'labels' : tab === 'Swatches' ? 'swatches' : '');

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
  let cx = 0, cy = 0, half = 1, mpp = 1, phone = false;
  let fontSmall = '', fontWords = '', fontPoem = '';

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
    fontPoem = `italic 300 ${P.poemSize.value * px}px ${SERIF}`;
    for (const c of [back.c, front.c, bandLayer]) {
      c.width = w;
      c.height = h;
    }
    frontKey = planKey(P.perspective.value);
    planFade = 1;
    paintPlan(front.g, frontKey);
    drawBand();
    spreadGlyphs();
    measurePoem();
  }

  /**
   * One version of the plan, `key` '' for the stones alone, 'labels' with their names or
   * 'swatches' faint behind the swatches.
   */
  function paintPlan(g, key) {
    const bg = P.background.value, ink = P.ink.value, lw = P.lineWidth.value * px;
    // The circle first, the avenue and rows after it, the cairn faint.
    const base = (group) => (group === 'circle' ? 1 : group === 'cairn' ? P.cairnOpacity.value : P.pathTone.value);
    const tone = (group) => base(group) * (key === 'swatches' ? P.swatchBack.value : 1);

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
    const r = rng(11);
    const eye = P.eyeHeight.value, lines = P.contourLines.value;
    for (const s of plan.stones) {
      const o = outline({ ...s, w: s.w * P.stoneScale.value, d: s.d * P.stoneScale.value }, r, P.stoneRough.value);
      const t = tone(s.group);
      if (t <= 0) continue;
      const side = P.sideTone.value * t;
      const z = Math.min(s.height * P.heightScale.value, eye * 0.9);
      const f = eye / (eye - z);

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

    if (key === 'labels') paintLabels(g);
    if (key === 'swatches') paintSwatches(g);
  }

  /** Add a stone's outline to the path, `f` times as far from the centre. */
  function trace(g, o, f) {
    g.moveTo(sx(o[0] * f), sy(o[1] * f));
    for (let i = 2; i < o.length; i += 2) g.lineTo(sx(o[i] * f), sy(o[i + 1] * f));
    g.closePath();
  }

  /** Each part's name, at the end of a fine line running north-east or south-west from it. */
  function paintLabels(g) {
    const ink = P.ink.value, gap = 4 * px, diag = Math.SQRT1_2;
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
      g.font = `italic 300 ${S * 0.38}px ${SERIF}`;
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

  /** The perspective's words: bottom left above the picker, or top centre on a phone. */
  function words(a, small, big) {
    const m = 14 * px, foot = h - BAR * px;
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
    frame(t, _dt, _rt, rdt) {
      if (model.version !== builtVersion || w !== builtW || h !== builtH) rebuild();
      picker?.sync();

      // Cross-fade, on real time so it runs while paused.
      const step = P.perspectiveFade.value > 0 ? rdt / P.perspectiveFade.value : 1;
      const tab = TABS.indexOf(String(P.perspective.value));
      for (let i = 0; i < weights.length; i++) weights[i] = Math.min(1, Math.max(0, weights[i] + (i === tab ? step : -step)));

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
        if (TABS[i] === 'Moon') drawMoon(t, a);
        else if (TABS[i] === 'Annual') drawAnnual(t, a);
        else if (TABS[i] === 'Poem') drawPoem(t, a);
      }
      ctx.globalAlpha = 1;
    },
  };
}
