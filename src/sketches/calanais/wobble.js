// Calanais — the Wobble tab's sky: north going round the pole of the ecliptic as the Earth's axis
// wobbles (precession), once every 25,772 years, past the stars in NAMED. Stars and the
// western constellation lines come from Atlas Nights' sky.js (Yale Bright Star Catalogue, every
// star that rises at 31.6° N, so all of the northern sky), turned to ecliptic coordinates.

import { CULTURES, SEGMENTS, SEGMENT_RANGES, STARS, STAR_RANGES, unpack } from '../atlas-nights/sky.js';

const D = Math.PI / 180;
/** The Earth's tilt at J2000 (degrees): the radius of north's circle. It drifts between about 22.1° and 24.5° over 41,000 years, which this leaves out. */
export const TILT = 23.4393;
/** Years for one wobble. */
export const PERIOD = 25772;
export const CENTURIES = Math.ceil(PERIOD / 100);

/** The stars north passes or will pass close to, with their J2000 RA and Dec (degrees). */
const NAMED = [
  ['Polaris', 37.95, 89.26],
  ['Kochab', 222.68, 74.16],
  ['Thuban', 211.1, 64.38],
  ['Vega', 279.23, 38.78],
  ['Deneb', 310.36, 45.28],
  ['Alderamin', 319.64, 62.59],
  ['Errai', 354.84, 77.63],
];

/** RA and Dec (degrees) to ecliptic longitude and latitude (degrees), into out[0], out[1]. */
function ecliptic(ra, dec, out) {
  const a = ra * D, d = dec * D, e = TILT * D;
  out[1] = Math.asin(Math.sin(d) * Math.cos(e) - Math.cos(d) * Math.sin(e) * Math.sin(a)) / D;
  out[0] = Math.atan2(Math.sin(a) * Math.cos(e) + Math.tan(d) * Math.sin(e), Math.cos(a)) / D;
  return out;
}
/** North's ecliptic longitude (degrees) in a year: 90° at J2000, falling as the equinoxes precess. */
export const northAt = (year) => 90 - (360 * (year - 2000)) / PERIOD;
/** Degrees between north in `year` and the point at ecliptic (l, b). */
export function fromNorth(year, l, b) {
  const nl = northAt(year) * D, nb = (90 - TILT) * D;
  const c = Math.sin(nb) * Math.sin(b * D) + Math.cos(nb) * Math.cos(b * D) * Math.cos(nl - l * D);
  return Math.acos(Math.min(1, Math.max(-1, c))) / D;
}
const yearText = (y) => (y <= 0 ? `${(1 - y).toLocaleString('en-GB')} BC` : `AD ${y}`);

/**
 * Everything the tab needs, worked out once: the stars and lines in ecliptic degrees, the named
 * stars, the year the wobble counts from (when north was nearest Thuban, about when Calanais was
 * built), and each century's words: the year, and where north is heading among the stars.
 */
export function wobbleSky() {
  const tmp = [0, 0];
  const starN = STARS.length / 4;
  const starL = new Float32Array(starN), starB = new Float32Array(starN), starMag = new Float32Array(starN);
  for (let i = 0; i < starN; i++) {
    ecliptic(unpack(STARS[i * 4], STAR_RANGES[0]), unpack(STARS[i * 4 + 1], STAR_RANGES[1]), tmp);
    starL[i] = tmp[0];
    starB[i] = tmp[1];
    starMag[i] = unpack(STARS[i * 4 + 2], STAR_RANGES[2]);
  }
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
  const names = NAMED.map((n) => n[0]);
  const nameL = new Float32Array(NAMED.length), nameB = new Float32Array(NAMED.length);
  NAMED.forEach(([, ra, dec], i) => {
    ecliptic(ra, dec, tmp);
    nameL[i] = tmp[0];
    nameB[i] = tmp[1];
  });
  const thuban = names.indexOf('Thuban');
  let start = -4000, best = 180;
  for (let y = -4500; y <= -1500; y++) {
    const d = fromNorth(y, nameL[thuban], nameB[thuban]);
    if (d < best) { best = d; start = y; }
  }
  const nearest = (year) => {
    let near = 0, nd = 180;
    for (let k = 0; k < names.length; k++) {
      const d = fromNorth(year, nameL[k], nameB[k]);
      if (d < nd) { nd = d; near = k; }
    }
    return [near, nd];
  };
  const counter = new Array(CENTURIES), heading = new Array(CENTURIES);
  for (let c = 0; c < CENTURIES; c++) {
    const y = start + c * 100, mid = y + 50;
    const [near, nd] = nearest(mid);
    const name = names[near];
    const closing = fromNorth(mid + 50, nameL[near], nameB[near]) < fromNorth(mid - 50, nameL[near], nameB[near]);
    counter[c] = yearText(y);
    heading[c] = nd < 2 ? `${name} is the pole star, ${nd.toFixed(1)}° from north`
      : closing ? `north is moving towards ${name}, ${Math.round(nd)}° away`
        : `north is moving away from ${name}, ${Math.round(nd)}° away`;
  }
  return { starL, starB, starMag, lines, names, nameL, nameB, start, counter, heading };
}
