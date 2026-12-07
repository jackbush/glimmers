// Wobble — north moving among the stars as the Earth's axis wobbles (precession), once round every
// 25,772 years. The middle of the screen is the pole of the ecliptic, which stays put; north goes
// round it at the Earth's tilt, past Thuban, Kochab, Polaris, Errai, Alderamin, Deneb and Vega.
// Canvas 2D: the stars, constellations and north's path are drawn once into their own canvas,
// again only when a param or the size changes; each frame copies it and draws north, its trail,
// the names and the words.

import { CULTURES, SEGMENTS, SEGMENT_RANGES, STARS, STAR_RANGES, unpack } from '../atlas-nights/sky.js';
import { REFERENCE } from './stars.js';

const TAU = Math.PI * 2;
const D = Math.PI / 180;
const MONO = 'ui-monospace, Menlo, monospace';
/** Under this width (CSS px), a phone: the words go top centre. */
const PHONE = 700;
/** The Earth's tilt at J2000 (degrees): the radius of north's circle. It drifts between about 22.1° and 24.5° over 41,000 years, which this leaves out. */
const TILT = 23.4393;
/** Years for one wobble. */
const PERIOD = 25772;
const CENTURIES = Math.ceil(PERIOD / 100);

/** RA and Dec (degrees) to ecliptic longitude and latitude (degrees), into out[0], out[1]. */
function ecliptic(ra, dec, out) {
  const a = ra * D, d = dec * D, e = TILT * D;
  out[1] = Math.asin(Math.sin(d) * Math.cos(e) - Math.cos(d) * Math.sin(e) * Math.sin(a)) / D;
  out[0] = Math.atan2(Math.sin(a) * Math.cos(e) + Math.tan(d) * Math.sin(e), Math.cos(a)) / D;
  return out;
}
/** North's ecliptic longitude (degrees) in a year: 90° at J2000, falling as the equinoxes precess. */
const northAt = (year) => 90 - (360 * (year - 2000)) / PERIOD;
/** Degrees between north in `year` and the point at ecliptic (l, b). */
function fromNorth(year, l, b) {
  const nl = northAt(year) * D, nb = (90 - TILT) * D;
  const c = Math.sin(nb) * Math.sin(b * D) + Math.cos(nb) * Math.cos(b * D) * Math.cos(nl - l * D);
  return Math.acos(Math.min(1, Math.max(-1, c))) / D;
}
const yearText = (y) => (y <= 0 ? `${(1 - y).toLocaleString('en-GB')} BC` : `AD ${y}`);

/** @type {import('../../kit/types').Sketch} */
export default function create({ canvas, P, model }) {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D is not available in this browser.');
  let w = 1, h = 1, px = 1;

  // --- Data, worked out once ---
  const tmp = [0, 0];
  const starN = STARS.length / 4;
  const starL = new Float32Array(starN), starB = new Float32Array(starN), starMag = new Float32Array(starN);
  for (let i = 0; i < starN; i++) {
    ecliptic(unpack(STARS[i * 4], STAR_RANGES[0]), unpack(STARS[i * 4 + 1], STAR_RANGES[1]), tmp);
    starL[i] = tmp[0];
    starB[i] = tmp[1];
    starMag[i] = unpack(STARS[i * 4 + 2], STAR_RANGES[2]);
  }
  // The western constellations' lines, each end in ecliptic degrees.
  const SEG = SEGMENT_RANGES.length, western = CULTURES.indexOf('western');
  /** @type {number[]} */
  const lines = [];
  for (let i = 0; i < SEGMENTS.length / SEG; i++) {
    if (SEGMENTS[i * SEG + 8] !== western) continue;
    const v = (k) => unpack(SEGMENTS[i * SEG + k], SEGMENT_RANGES[k]);
    ecliptic(v(0), v(1), tmp);
    lines.push(tmp[0], tmp[1]);
    ecliptic(v(2), v(3), tmp);
    lines.push(tmp[0], tmp[1]);
  }
  const refL = new Float32Array(REFERENCE.length), refB = new Float32Array(REFERENCE.length);
  REFERENCE.forEach(([, ra, dec], i) => {
    ecliptic(ra, dec, tmp);
    refL[i] = tmp[0];
    refB[i] = tmp[1];
  });
  const thuban = REFERENCE.findIndex((r) => r[0] === 'Thuban');

  // The wobble counts from when north was nearest Thuban, about when Calanais was built.
  let start = -4000, best = 180;
  for (let y = -4500; y <= -1500; y++) {
    const d = fromNorth(y, refL[thuban], refB[thuban]);
    if (d < best) { best = d; start = y; }
  }
  // Each century's words, made once: the year it starts, and where north is heading.
  const counter = new Array(CENTURIES), heading = new Array(CENTURIES);
  for (let c = 0; c < CENTURIES; c++) {
    const y = start + c * 100, mid = y + 50;
    let near = 0, nd = 180;
    for (let k = 0; k < REFERENCE.length; k++) {
      const d = fromNorth(mid, refL[k], refB[k]);
      if (d < nd) { nd = d; near = k; }
    }
    const name = REFERENCE[near][0];
    const closing = fromNorth(mid + 50, refL[near], refB[near]) < fromNorth(mid - 50, refL[near], refB[near]);
    counter[c] = `${yearText(y)} · century ${c + 1} of ${CENTURIES}`;
    heading[c] = nd < 2 ? `${name} is the pole star, ${nd.toFixed(1)}° from north`
      : closing ? `north is moving towards ${name}, ${Math.round(nd)}° away`
        : `north is moving away from ${name}, ${Math.round(nd)}° away`;
  }

  // --- The sky, drawn only when a param or the size changes ---
  const skyLayer = document.createElement('canvas');
  const sky = /** @type {CanvasRenderingContext2D} */ (skyLayer.getContext('2d', { alpha: false }));
  let builtVersion = -1, builtW = 0, builtH = 0;
  let cx = 0, cy = 0, scale = 1, phone = false;
  let fontSmall = '', fontWords = '';

  /** Screen position of ecliptic (l, b): the pole of the ecliptic in the middle, longitude anticlockwise, as the sky looks overhead. */
  const sx = (l, b) => cx + (90 - b) * scale * Math.cos(l * D);
  const sy = (l, b) => cy - (90 - b) * scale * Math.sin(l * D);

  function rebuild() {
    builtVersion = model.version;
    builtW = w;
    builtH = h;
    cx = w / 2;
    cy = h / 2;
    scale = Math.min(w, h) / 2 / P.fieldDegrees.value;
    phone = w / px < PHONE;
    fontSmall = `${11 * px}px ${MONO}`;
    fontWords = `${14 * px}px ${MONO}`;
    skyLayer.width = w;
    skyLayer.height = h;
    const g = sky, ink = P.ink.value, lw = P.lineWidth.value * px;
    const reach = Math.hypot(w, h) / 2 / scale + 2;
    g.fillStyle = P.background.value;
    g.fillRect(0, 0, w, h);
    g.fillStyle = ink;
    g.strokeStyle = ink;
    g.lineWidth = lw;

    g.globalAlpha = P.lineOpacity.value;
    g.beginPath();
    for (let i = 0; i < lines.length; i += 4) {
      if (90 - lines[i + 1] > reach && 90 - lines[i + 3] > reach) continue;
      g.moveTo(sx(lines[i], lines[i + 1]), sy(lines[i], lines[i + 1]));
      g.lineTo(sx(lines[i + 2], lines[i + 3]), sy(lines[i + 2], lines[i + 3]));
    }
    g.stroke();

    g.globalAlpha = P.starOpacity.value;
    g.beginPath();
    for (let i = 0; i < starN; i++) {
      if (starMag[i] > P.starLimit.value || 90 - starB[i] > reach) continue;
      const r = Math.max(P.starSmallest.value, P.starSize.value * Math.pow(10, -0.13 * starMag[i])) * px;
      const x = sx(starL[i], starB[i]), y = sy(starL[i], starB[i]);
      g.moveTo(x + r, y);
      g.arc(x, y, r, 0, TAU);
    }
    g.fill();

    // North's path, a dot a century, and a ring round each star it passes.
    g.globalAlpha = P.circleOpacity.value;
    g.beginPath();
    const dots = P.circleDots.value, dr = P.circleDot.value * px, R = TILT * scale;
    for (let k = 0; k < dots; k++) {
      const q = (k / dots) * TAU, x = cx + Math.cos(q) * R, y = cy - Math.sin(q) * R;
      g.moveTo(x + dr, y);
      g.arc(x, y, dr, 0, TAU);
    }
    g.fill();
    g.beginPath();
    for (let k = 0; k < REFERENCE.length; k++) {
      const x = sx(refL[k], refB[k]), y = sy(refL[k], refB[k]), rr = 6 * px;
      g.moveTo(x + rr, y);
      g.arc(x, y, rr, 0, TAU);
    }
    // The pole of the ecliptic: a small cross.
    const c = 4 * px;
    g.moveTo(cx - c, cy);
    g.lineTo(cx + c, cy);
    g.moveTo(cx, cy - c);
    g.lineTo(cx, cy + c);
    g.stroke();
    g.globalAlpha = 1;
  }

  /** Words bottom left, or top centre on a phone. */
  function words(small, big) {
    const m = 14 * px;
    ctx.fillStyle = P.ink.value;
    ctx.textAlign = phone ? 'center' : 'left';
    const x = phone ? w / 2 : m;
    ctx.globalAlpha = P.textOpacity.value * 0.75;
    ctx.font = fontSmall;
    ctx.textBaseline = phone ? 'top' : 'bottom';
    ctx.fillText(small, x, phone ? m + 6 * px : h - m - 24 * px);
    ctx.globalAlpha = P.textOpacity.value;
    ctx.font = fontWords;
    ctx.fillText(big, x, phone ? m + 26 * px : h - m);
  }

  return {
    resize(width, height, pxRatio) {
      w = width;
      h = height;
      px = pxRatio;
    },
    frame(t) {
      if (model.version !== builtVersion || w !== builtW || h !== builtH) rebuild();
      const ink = P.ink.value, lw = P.lineWidth.value * px, R = TILT * scale;
      // Years since the wobble began, starting from Start year.
      const into = ((((P.startYear.value - start) + (Math.max(0, t) / P.centurySeconds.value) * 100) % PERIOD) + PERIOD) % PERIOD;
      const year = start + into, c = Math.min(CENTURIES - 1, Math.floor(into / 100));
      const nl = northAt(year) * D, x = cx + Math.cos(nl) * R, y = cy - Math.sin(nl) * R;

      ctx.globalAlpha = 1;
      ctx.drawImage(skyLayer, 0, 0);
      ctx.fillStyle = ink;
      ctx.strokeStyle = ink;
      ctx.lineWidth = lw;

      // A dot for each of the latest centuries, fading with age.
      const trail = P.trailCount.value, dot = P.trailDot.value * px;
      for (let k = 0; k < trail; k++) {
        const q = northAt(start + (c - k) * 100) * D;
        ctx.globalAlpha = P.trailOpacity.value * (1 - k / trail);
        ctx.beginPath();
        ctx.arc(cx + Math.cos(q) * R, cy - Math.sin(q) * R, dot, 0, TAU);
        ctx.fill();
      }

      // The axis from the middle, and north.
      ctx.globalAlpha = P.axisOpacity.value;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(x, y, P.poleSize.value * px, 0, TAU);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, 1.2 * px, 0, TAU);
      ctx.fill();

      // The stars' names, the nearest brightest.
      let near = 0, nd = 180;
      for (let k = 0; k < REFERENCE.length; k++) {
        const d = fromNorth(year, refL[k], refB[k]);
        if (d < nd) { nd = d; near = k; }
      }
      ctx.font = fontSmall;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      for (let k = 0; k < REFERENCE.length; k++) {
        ctx.globalAlpha = k === near ? P.labelNear.value : P.labelOpacity.value;
        ctx.fillText(REFERENCE[k][0], sx(refL[k], refB[k]) + 10 * px, sy(refL[k], refB[k]));
      }

      words(counter[c], heading[c]);
      ctx.globalAlpha = 1;
    },
  };
}
