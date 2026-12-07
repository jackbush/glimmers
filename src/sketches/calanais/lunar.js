// Calanais — every moonrise at the stones over one lunar standstill cycle, worked out once when the
// page loads. The Moon is Meeus's (Astronomical Algorithms, ch. 47) with its largest terms only,
// good to about a tenth of a degree and a few hundred km, which is far finer than the drawing. The
// Sun is his low-precision one (ch. 25). The horizon is flat: the real one has hills to the south.

const RAD = Math.PI / 180;
const J2000 = 2451545;

/** Calanais I's latitude (degrees). */
export const LATITUDE = 58.1975;
const LAT = LATITUDE * RAD;
const LON = -6.7451;

// The Moon's ascending node, in degrees per Julian century. A major standstill is when it sits at
// the March equinox (longitude 0), so the cycle runs from there round to there again.
const NODE_AT_J2000 = 125.0445479;
const NODE_RATE = 1934.1362891;
/** Days in one standstill cycle (about 18.6 years). */
export const CYCLE_DAYS = (360 / NODE_RATE) * 36525;
/** The major standstill of January 2025. */
export const START_JD = J2000 + ((NODE_AT_J2000 + 360) / NODE_RATE) * 36525;

// Periodic terms: multiples of D, M, M', F, then longitude (1e-6°) and distance (m).
const LR = [
  0, 0, 1, 0, 6288774, -20905355,
  2, 0, -1, 0, 1274027, -3699111,
  2, 0, 0, 0, 658314, -2955968,
  0, 0, 2, 0, 213618, -569925,
  0, 1, 0, 0, -185116, 48888,
  0, 0, 0, 2, -114332, -3149,
  2, 0, -2, 0, 58793, 246158,
  2, -1, -1, 0, 57066, -152138,
  2, 0, 1, 0, 53322, -170733,
  2, -1, 0, 0, 45758, -204586,
  0, 1, -1, 0, -40923, -129620,
  1, 0, 0, 0, -34720, 108743,
  0, 1, 1, 0, -30383, 104755,
  2, 0, 0, -2, 15327, 10321,
  0, 0, 1, 2, -12528, 0,
  0, 0, 1, -2, 10980, 79661,
  4, 0, -1, 0, 10675, -34782,
  0, 0, 3, 0, 10034, -23210,
  4, 0, -2, 0, 8548, -21636,
  2, 1, -1, 0, -7888, 24208,
  2, 1, 0, 0, -6766, 30824,
  1, 0, -1, 0, -5163, -8379,
  1, 1, 0, 0, 4987, -16675,
  2, -1, 1, 0, 4036, -12831,
];
// Latitude: multiples of D, M, M', F, then latitude (1e-6°).
const B = [
  0, 0, 0, 1, 5128122,
  0, 0, 1, 1, 280602,
  0, 0, 1, -1, 277693,
  2, 0, 0, -1, 173237,
  2, 0, -1, 1, 55413,
  2, 0, -1, -1, 46271,
  2, 0, 0, 1, 32573,
  0, 0, 2, 1, 17198,
  2, 0, 1, -1, 9266,
  0, 0, 2, -1, 8822,
  2, -1, 0, -1, 8216,
  2, 0, -2, -1, 4324,
  2, 0, 1, 1, 4200,
];

/** Working values, so the search allocates nothing. */
const S = { az: 0, alt: 0, dist: 0, lon: 0, lat: 0, sunLon: 0, sunAz: 0 };

/** Equatorial (degrees) to azimuth and altitude at Calanais at `jd`, into S.az / S.alt (radians). */
function horizontal(ra, dec, jd) {
  const lst = 280.46061837 + 360.98564736629 * (jd - J2000) + LON;
  const h = (lst - ra) * RAD;
  const d = dec * RAD;
  S.alt = Math.asin(Math.sin(LAT) * Math.sin(d) + Math.cos(LAT) * Math.cos(d) * Math.cos(h));
  S.az = Math.atan2(-Math.cos(d) * Math.sin(h), Math.sin(d) * Math.cos(LAT) - Math.cos(d) * Math.sin(LAT) * Math.cos(h));
}

/** Ecliptic (degrees) to right ascension and declination (degrees), then to S.az / S.alt. */
function fromEcliptic(lon, lat, T, jd) {
  const e = (23.439291 - 0.0130042 * T) * RAD;
  const l = lon * RAD, b = lat * RAD;
  const ra = Math.atan2(Math.sin(l) * Math.cos(e) - Math.tan(b) * Math.sin(e), Math.cos(l)) / RAD;
  const dec = Math.asin(Math.sin(b) * Math.cos(e) + Math.cos(b) * Math.sin(e) * Math.sin(l)) / RAD;
  horizontal(ra, dec, jd);
}

/**
 * The Moon at `jd`: S.lon, S.lat (degrees), S.dist (km), S.az and S.alt. Returns how far its top
 * edge is above the horizon, in radians, with refraction and parallax (Meeus's h0).
 */
function moon(jd) {
  const T = (jd - J2000) / 36525;
  const Lp = 218.3164477 + 481267.88123421 * T;
  const D = (297.8501921 + 445267.1114034 * T) * RAD;
  const M = (357.5291092 + 35999.0502909 * T) * RAD;
  const Mp = (134.9633964 + 477198.8675055 * T) * RAD;
  const F = (93.272095 + 483202.0175233 * T) * RAD;
  const E = 1 - 0.002516 * T;
  let sl = 0, sr = 0, sb = 0;
  for (let i = 0; i < LR.length; i += 6) {
    const a = LR[i] * D + LR[i + 1] * M + LR[i + 2] * Mp + LR[i + 3] * F;
    const e = LR[i + 1] === 0 ? 1 : E;
    sl += LR[i + 4] * e * Math.sin(a);
    sr += LR[i + 5] * e * Math.cos(a);
  }
  for (let i = 0; i < B.length; i += 5) {
    const a = B[i] * D + B[i + 1] * M + B[i + 2] * Mp + B[i + 3] * F;
    sb += B[i + 4] * (B[i + 1] === 0 ? 1 : E) * Math.sin(a);
  }
  S.lon = Lp + sl / 1e6;
  S.lat = sb / 1e6;
  S.dist = 385000.56 + sr / 1000;
  fromEcliptic(S.lon, S.lat, T, jd);
  const parallax = Math.asin(6378.14 / S.dist);
  return S.alt - (0.7275 * parallax - 0.5667 * RAD);
}

/** The Sun at `jd`: S.sunLon (degrees) and S.sunAz (radians). */
function sun(jd) {
  const T = (jd - J2000) / 36525;
  const M = (357.52911 + 35999.05029 * T) * RAD;
  const C = (1.914602 - 0.004817 * T) * Math.sin(M) + 0.019993 * Math.sin(2 * M) + 0.000289 * Math.sin(3 * M);
  S.sunLon = 280.46646 + 36000.76983 * T + C;
  fromEcliptic(S.sunLon, 0, T, jd);
  S.sunAz = S.az;
}

/**
 * Every moonrise from the standstill to the next.
 * @returns {{ n: number, day: Int32Array, az: Float32Array, dist: Float32Array, lit: Float32Array, waxing: Uint8Array, sunAz: Float32Array }}
 *   day: whole days since the standstill; az and sunAz: radians from north, clockwise;
 *   dist: km; lit: the share of the disc lit (0 new, 1 full).
 */
export function moonrises() {
  const cap = Math.ceil(CYCLE_DAYS) + 8;
  const day = new Int32Array(cap), az = new Float32Array(cap), dist = new Float32Array(cap);
  const lit = new Float32Array(cap), waxing = new Uint8Array(cap), sunAz = new Float32Array(cap);
  const step = 1 / 48; // half an hour: the Moon can't rise and set again in less
  const end = START_JD + CYCLE_DAYS;
  let n = 0, jd = START_JD, prev = moon(jd);
  while (jd < end && n < cap) {
    const next = moon(jd + step);
    if (prev < 0 && next >= 0) {
      // Halve the half hour down to a few seconds.
      let a = jd, b = jd + step;
      for (let i = 0; i < 10; i++) {
        const m = (a + b) / 2;
        if (moon(m) < 0) a = m; else b = m;
      }
      moon(b);
      day[n] = Math.floor(b - START_JD);
      az[n] = (S.az + 2 * Math.PI) % (2 * Math.PI);
      dist[n] = S.dist;
      const moonLon = S.lon, moonLat = S.lat;
      sun(b);
      const elong = ((moonLon - S.sunLon) % 360 + 360) % 360;
      lit[n] = (1 - Math.cos(moonLat * RAD) * Math.cos(elong * RAD)) / 2;
      waxing[n] = elong < 180 ? 1 : 0;
      sunAz[n] = (S.sunAz + 2 * Math.PI) % (2 * Math.PI);
      n++;
      // The next rise is at least most of a day away.
      jd = b + 0.75;
      prev = moon(jd);
      continue;
    }
    jd += step;
    prev = next;
  }
  return { n, day, az, dist, lit, waxing, sunAz };
}
