// Calanais — the year on Lewis round the stones: what arrives, flowers, breeds and leaves, and
// when. Each entry is [words, from, to, glyph, colour?]. Months count from 1 (January) and run past
// 12 into the next year, so 3 is the start of March, 4.67 late April and 15 the end of February.
// "Late" is the last third of a month; "wet months" are November to February. The colour is the
// wash under the drawing; without one it takes its glyph's.

/** @type {[string, number, number, string, string?][]} */
export const ENTRIES = [
  // Spring
  ['golden plover go back up to the moor', 3, 4, 'wader', '#b9913d'],
  ['lapwing tumbling display flights', 3, 4, 'bird', '#3f4a32'],
  ['ravens on eggs', 3, 4, 'perched', '#2a2a30'],
  ['whooper swans pass through, heading north', 3, 5, 'waterbird', '#eeeae0'],
  ['Greenland white-fronts', 3, 5, 'waterbird', '#8a8476'],
  ['pink-feet', 3, 5, 'waterbird', '#a39a8a'],
  ['barnacle geese', 3, 5, 'waterbird', '#d6d7cb'],
  ['brent geese', 3, 5, 'waterbird', '#5d6066'],
  ['the wheatear arrives', 3.67, 5, 'perched', '#c8a079'],
  ['skylarks singing over the moor', 3.67, 5, 'bird', '#a08766'],
  ['turnstone', 4, 6, 'wader', '#a0603a'],
  ['sanderling', 4, 6, 'wader', '#d6d7cb'],
  ['ringed plover', 4, 6, 'wader', '#c8a079'],
  ['dunlin', 4, 6, 'wader', '#8a7a66'],
  ['golden plover in summer plumage on the machair', 4, 6, 'wader', '#b9913d'],
  ['black-tailed godwits pass through', 4, 6, 'wader', '#a0603a'],
  ['whimbrel come through', 4, 6, 'wader', '#94704a'],
  ['red-throated divers return', 4, 6, 'waterbird', '#a5432f'],
  ['black-throated divers return', 4, 6, 'waterbird', '#3a3c40'],
  ['the cuckoo arrives', 4.67, 5, 'bird', '#7d7f86'],
  ['the corncrake returns', 4.67, 6, 'perched', '#a0784a'],
  ["hare's-tail cottongrass flowers", 4, 6, 'cotton'],
  ['emperor moths over the heather', 4, 6, 'insect', '#b07a55'],
  ['field mice and shrews start breeding', 4, 6, 'mouse'],
  ['butterwort opens violet flowers', 5, 6, 'flower', '#7d5fa8'],
  ['early purple orchid at Gearrannan', 5, 6, 'flower', '#9b4f9e'],
  ['red deer calves in the long heather', 5.67, 7, 'deer', '#a0603a'],
  // Summer
  ['common seals pup', 6, 7, 'seal'],
  ['yellow flag iris in the wet ditches', 6, 7, 'flower', '#e6c23d'],
  ['golden plover and dunlin chicks on the peat', 6, 7, 'wader', '#b9913d'],
  ['the corncrake calls through the twilight', 6.5, 7.17, 'perched', '#a0784a'],
  ['snipe drum over the bog', 6.5, 7.17, 'wader', '#94704a'],
  ['great skuas patrol the moor', 6.5, 7.17, 'raptor', '#5c4838'],
  ['heath spotted orchids', 6, 8, 'flower', '#d9b6d6'],
  ['sundews catch insects on the Sphagnum', 6, 8, 'flower', '#a5432f'],
  ['Arctic terns nest on the islets in Loch Roag', 6, 8, 'bird', '#eeeae0'],
  ['the cuckoo leaves', 7, 8, 'bird', '#7d7f86'],
  ['bog asphodel turns the wet flushes yellow-orange', 7, 8, 'flower', '#e8a33a'],
  ['midges', 6, 10, 'insect', '#6f7468'],
  ['dragonflies', 8, 9, 'insect', '#5b7a8a'],
  ['basking sharks off Mangersta Head', 8, 9, 'fin'],
  ['minke whales offshore', 8, 9, 'whale'],
  ['the corncrake falls silent and starts to leave', 8.67, 9, 'perched', '#a0784a'],
  // Autumn
  ['wheatears and corncrakes are gone', 9, 10, 'perched', '#c8a079'],
  ['heather fades to brown', 9, 10, 'heather', '#7a5c4a'],
  ['adult pygmy shrews die off', 9, 10, 'mouse'],
  ['grey seals pup', 9.67, 12, 'seal', '#9da093'],
  ['whooper swans arrive on the lochs', 10, 11, 'waterbird', '#eeeae0'],
  ['skeins of pink-footed geese overhead', 10, 11, 'bird', '#a39a8a'],
  ['golden plover gather on the croft fields', 10, 12, 'wader', '#b9913d'],
  ['redwings and fieldfares come in off the sea', 10, 12, 'perched', '#a5432f'],
  ['field mice stockpile seed', 10, 12, 'mouse'],
  // Winter
  ['golden plover and lapwing flock on the crofts', 12, 13, 'wader', '#3f4a32'],
  ['great northern divers in the sea lochs', 12, 15, 'waterbird', '#3a3c40'],
  ['red deer come down to the roadsides', 12.5, 14.5, 'deer'],
  ['field mice tunnel under the heather', 12.5, 14.5, 'mouse'],
  ['crottle on the gneiss', 11, 15, 'lichen'],
  ['Cladonia on the peat', 11, 15, 'lichen', '#c8c9a6'],
  ['Sphagnum turns red and copper', 11, 15, 'lichen', '#a5432f'],
];

/**
 * What's there all year, set in the ring's gaps: [words, glyph, colour?]. Never out of season,
 * they sit at their own brightness (Year-round).
 * @type {[string, string, string?][]}
 */
export const YEAR_ROUND = [
  ['raven', 'perched', '#2a2a30'],
  ['hooded crow', 'perched', '#8a8476'],
  ['golden eagle', 'raptor', '#94704a'],
  ['white-tailed eagle', 'raptor', '#6f5c3e'],
  ['oystercatcher', 'wader', '#23211e'],
  ['curlew', 'wader', '#a08766'],
  ['stonechat', 'perched', '#a0603a'],
  ['otter on the Loch Roag shore', 'otter'],
  ['rabbit', 'rabbit'],
  ['bog myrtle, resinous when brushed', 'shrub', '#6f7b40'],
  ['crowberry', 'shrub', '#3f4a32'],
  ['purple moor-grass', 'grass', '#8e7a8f'],
  ['map lichen', 'lichen', '#c9cf5a'],
  ['sea ivory near the shore', 'lichen', '#c8c9a6'],
  ["crab's-eye lichen", 'lichen', '#d6d7cb'],
];

/**
 * One larger drawing for each month, at the middle of its month on the ring: [month, words, spot].
 * Each is in season for its month.
 * @type {[number, string, string][]}
 */
export const KEYS = [
  [1, 'eider and long-tailed ducks raft on Loch Roag', 'eider'],
  [2, 'ravens tumble in courtship flights', 'raven'],
  [3, 'red deer stags cast their antlers', 'antler'],
  [4, 'primroses on the banks', 'primrose'],
  [5, 'thrift along the Loch Roag shore', 'thrift'],
  [6, 'the moor whitens with common cottongrass', 'cottongrass'],
  [7, 'bell heather comes out crimson', 'bellheather'],
  [8, 'ling turns the moor purple', 'ling'],
  [9, 'deergrass turns the moor rust-orange', 'deergrass'],
  [10, 'the red deer rut', 'stag'],
  [11, 'waxcaps in the old croft grassland', 'waxcap'],
  [12, 'snow buntings work the tideline', 'bunting'],
];

// --- Drawing helpers: path data for repeated parts, in the same -1..1 box (y down) ---

const f2 = (v) => +v.toFixed(3);
/** A circle at (x, y). */
const circle = (x, y, r) => `M${f2(x - r)},${f2(y)} a${f2(r)},${f2(r)} 0 1,0 ${f2(2 * r)},0 a${f2(r)},${f2(r)} 0 1,0 ${f2(-2 * r)},0 `;
/** `n` rounded petals round (x, y), `r` long, each with a nick at its tip if `notch`. */
function petals(x, y, n, r, notch = 0, rot = 0) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = rot + (i / n) * Math.PI * 2, w = Math.PI / n * 0.9;
    const p = (ang, rr) => `${f2(x + Math.sin(ang) * rr)},${f2(y - Math.cos(ang) * rr)}`;
    d += `M${p(0, 0)} Q${p(a - w, r * 1.05)} ${p(a - w * 0.25, r)} L${p(a, r * (1 - notch))} L${p(a + w * 0.25, r)} Q${p(a + w, r * 1.05)} ${p(0, 0)} Z `;
  }
  return d;
}
/** Small bells or buds hanging from (x, y) along a stem, one per point. */
const bells = (pts, r) => pts.map(([x, y]) => `M${f2(x - r * 0.6)},${f2(y)} Q${f2(x - r)},${f2(y + r * 1.6)} ${f2(x)},${f2(y + r * 1.7)} Q${f2(x + r)},${f2(y + r * 1.6)} ${f2(x + r * 0.6)},${f2(y)} Z `).join('');

/**
 * The small drawings, after Sprig's: a fine-pen line over a wash of colour. `line` is stroked in
 * the ink; `wash` is filled with the entry's colour, slightly off the line like watercolour.
 * @type {Record<string, { line: string, wash: string, colour: string }>}
 */
export const GLYPHS = {
  // A bird in flight.
  bird: {
    line: 'M-1,-0.1 Q-0.55,-0.55 -0.05,0.1 Q0.45,-0.55 1,-0.1 M-0.05,0.1 L-0.05,0.3',
    wash: 'M-0.7,-0.25 Q-0.35,-0.3 -0.05,0.1 Q0.3,-0.3 0.7,-0.25 Q0.3,0.05 -0.05,0.25 Q-0.35,0.05 -0.7,-0.25Z',
    colour: '#8a8476',
  },
  // Long bill, long legs.
  wader: {
    line: 'M-0.75,-0.05 Q-0.4,-0.45 0.2,-0.3 Q0.35,-0.55 0.55,-0.45 L1,-0.3 M0.55,-0.45 Q0.5,-0.2 0.3,-0.1 Q0,0.2 -0.75,-0.05 M-0.15,0.1 L-0.2,0.9 M0.1,0.05 L0.15,0.9',
    wash: 'M-0.75,-0.05 Q-0.4,-0.45 0.2,-0.3 Q0.35,-0.55 0.55,-0.45 Q0.5,-0.2 0.3,-0.1 Q0,0.2 -0.75,-0.05Z',
    colour: '#b9913d',
  },
  // Swan, goose or diver on the water.
  waterbird: {
    line: 'M-1,0.45 L1,0.45 M-0.8,0.45 Q-0.7,0.05 0.1,0.1 Q0.45,0.15 0.5,0.45 M0.3,0.12 Q0.4,-0.55 0.7,-0.55 L0.95,-0.45',
    wash: 'M-0.8,0.45 Q-0.7,0.05 0.1,0.1 Q0.3,0.12 0.35,-0.2 Q0.45,-0.55 0.7,-0.55 L0.75,-0.4 Q0.5,-0.3 0.5,0.45Z',
    colour: '#d6d7cb',
  },
  // A stag's head and antlers.
  deer: {
    line: 'M-0.18,0.15 Q0,0.05 0.18,0.15 Q0.16,0.65 0,0.95 Q-0.16,0.65 -0.18,0.15 M-0.15,0.15 L-0.45,-0.35 L-0.55,-0.95 M-0.3,-0.1 L-0.85,-0.3 M-0.48,-0.55 L-0.2,-0.85 M0.15,0.15 L0.45,-0.35 L0.55,-0.95 M0.3,-0.1 L0.85,-0.3 M0.48,-0.55 L0.2,-0.85',
    wash: 'M-0.18,0.15 Q0,0.05 0.18,0.15 Q0.16,0.65 0,0.95 Q-0.16,0.65 -0.18,0.15Z M-0.2,0.2 L-0.45,0.05 L-0.3,0.3Z M0.2,0.2 L0.45,0.05 L0.3,0.3Z',
    colour: '#8c4a2b',
  },
  // A seal hauled out.
  seal: {
    line: 'M-1,0.35 Q-0.3,0.45 0.2,0.1 Q0.55,-0.25 0.85,-0.15 Q1,0 0.85,0.1 Q0.5,0.35 -1,0.35 M-0.2,0.38 L-0.05,0.65 M-1,0.35 L-1.05,0.15 M-1,0.35 L-1.1,0.45',
    wash: 'M-1,0.35 Q-0.3,0.45 0.2,0.1 Q0.55,-0.25 0.85,-0.15 Q1,0 0.85,0.1 Q0.5,0.35 -1,0.35Z',
    colour: '#8f8a80',
  },
  // A whale's tail going down.
  whale: {
    line: 'M-1,0.55 L1,0.55 M0,0.55 L0,-0.05 Q-0.35,-0.6 -0.9,-0.55 Q-0.4,-0.15 0,-0.05 Q0.4,-0.15 0.9,-0.55 Q0.35,-0.6 0,-0.05',
    wash: 'M-0.12,0.55 L-0.05,-0.05 Q-0.35,-0.6 -0.9,-0.55 Q-0.4,-0.15 0,-0.05 Q0.4,-0.15 0.9,-0.55 Q0.35,-0.6 0.05,-0.05 L0.12,0.55Z',
    colour: '#5d6066',
  },
  // A fin cutting the water.
  fin: {
    line: 'M-1,0.4 L1,0.4 M-0.45,0.4 Q-0.2,-0.2 0.15,-0.7 Q0.1,-0.1 0.4,0.4 M0.6,0.4 Q0.75,0.15 0.85,0.05 Q0.85,0.25 0.95,0.4',
    wash: 'M-0.45,0.4 Q-0.2,-0.2 0.15,-0.7 Q0.1,-0.1 0.4,0.4Z',
    colour: '#5d6066',
  },
  // Mouse or shrew.
  mouse: {
    line: 'M-0.55,0.35 Q-0.6,-0.25 0,-0.25 Q0.4,-0.25 0.65,0.1 L0.85,0.2 Q0.4,0.35 -0.55,0.35 Q-0.85,0.35 -0.95,0.05 M0.25,-0.25 Q0.3,-0.45 0.42,-0.3',
    wash: 'M-0.55,0.35 Q-0.6,-0.25 0,-0.25 Q0.4,-0.25 0.65,0.1 L0.85,0.2 Q0.4,0.35 -0.55,0.35Z',
    colour: '#94704a',
  },
  // Moth, midge or dragonfly.
  insect: {
    line: 'M0,-0.6 L0,0.7 M0,-0.2 Q-0.9,-0.9 -0.8,0 Q-0.5,0.25 0,0 M0,-0.2 Q0.9,-0.9 0.8,0 Q0.5,0.25 0,0 M0,0 Q-0.6,0.15 -0.5,0.5 Q-0.2,0.45 0,0.1 M0,0 Q0.6,0.15 0.5,0.5 Q0.2,0.45 0,0.1',
    wash: 'M0,-0.2 Q-0.9,-0.9 -0.8,0 Q-0.5,0.25 0,0 Q0.5,0.25 0.8,0 Q0.9,-0.9 0,-0.2Z M0,0 Q-0.6,0.15 -0.5,0.5 Q-0.2,0.45 0,0.1 Q0.2,0.45 0.5,0.5 Q0.6,0.15 0,0Z',
    colour: '#b07a55',
  },
  // A flower on its stalk.
  flower: {
    line: 'M0,1 Q0.05,0.3 0,-0.2 ' + petals(0, -0.42, 5, 0.42) + 'M0,0.45 Q-0.35,0.25 -0.45,0.4 Q-0.3,0.55 0,0.45',
    wash: petals(0, -0.42, 5, 0.42),
    colour: '#e4a3bd',
  },
  // Cottongrass: a stalk and a tuft.
  cotton: {
    line: 'M0,1 Q0.08,0.2 0,-0.25 ' + circle(0, -0.5, 0.3) + 'M-0.45,1 Q-0.3,0.4 -0.4,-0.1',
    wash: circle(0, -0.5, 0.36),
    colour: '#efece4',
  },
  // A tussock.
  grass: {
    line: 'M0,1 Q0,0 -0.1,-0.9 M0,1 Q-0.2,0.2 -0.7,-0.5 M0,1 Q0.2,0.2 0.65,-0.6 M0,1 Q0.1,0.3 0.3,-0.8',
    wash: 'M-0.1,1 Q-0.6,0.2 -0.7,-0.5 Q-0.1,0 0,-0.9 Q0.2,0 0.65,-0.6 Q0.5,0.3 0.1,1Z',
    colour: '#b9632f',
  },
  // A sprig of heather.
  heather: {
    line: 'M0,1 L0,-0.9 M0,-0.7 L-0.25,-0.85 M0,-0.7 L0.25,-0.85 M0,-0.35 L-0.3,-0.5 M0,-0.35 L0.3,-0.5 M0,0 L-0.35,-0.15 M0,0 L0.35,-0.15 M0,0.35 L-0.3,0.2 M0,0.35 L0.3,0.2',
    wash: circle(-0.25, -0.85, 0.12) + circle(0.25, -0.85, 0.12) + circle(-0.3, -0.5, 0.13) + circle(0.3, -0.5, 0.13) + circle(-0.35, -0.15, 0.13) + circle(0.35, -0.15, 0.13),
    colour: '#9b6b9e',
  },
  // Lichen on rock: a few rings.
  lichen: {
    line: circle(-0.2, 0, 0.45) + circle(0.5, -0.4, 0.25) + circle(0.45, 0.45, 0.18) + 'M-1,0.8 Q0,0.6 1,0.8',
    wash: circle(-0.2, 0, 0.45) + circle(0.5, -0.4, 0.25) + circle(0.45, 0.45, 0.18),
    colour: '#9da093',
  },
  // A waxcap.
  fungus: {
    line: 'M-0.75,-0.1 Q-0.7,-0.8 0,-0.8 Q0.7,-0.8 0.75,-0.1 Z M-0.15,-0.1 L-0.2,0.9 M0.15,-0.1 L0.2,0.9',
    wash: 'M-0.75,-0.1 Q-0.7,-0.8 0,-0.8 Q0.7,-0.8 0.75,-0.1 Z',
    colour: '#cf432c',
  },
  // A bird of prey soaring, its wingtips fingered.
  raptor: {
    line: 'M-1,-0.1 L-0.85,-0.25 M-1,-0.1 L-0.8,-0.1 M-0.95,0 L-0.8,0 M-0.8,-0.1 Q-0.4,-0.3 -0.12,-0.05 Q0,-0.25 0.12,-0.05 Q0.4,-0.3 0.8,-0.1 L1,-0.1 M0.85,-0.25 L1,-0.1 M0.8,0 L0.95,0 M-0.12,-0.05 L-0.15,0.35 L0.15,0.35 L0.12,-0.05',
    wash: 'M-0.8,-0.1 Q-0.4,-0.3 -0.12,-0.05 Q0,-0.25 0.12,-0.05 Q0.4,-0.3 0.8,-0.1 Q0.4,0.12 0.12,0.12 L0.15,0.35 L-0.15,0.35 L-0.12,0.12 Q-0.4,0.12 -0.8,-0.1Z',
    colour: '#6f5c3e',
  },
  // A small bird perched on a stalk.
  perched: {
    line: 'M-0.6,0.15 Q-0.5,-0.4 0.05,-0.35 Q0.3,-0.65 0.55,-0.45 L0.75,-0.38 L0.55,-0.3 Q0.5,0.05 0.2,0.25 Q-0.2,0.4 -0.6,0.15 L-0.95,0.45 M0,0.32 L0,0.7 M-0.7,0.7 L0.8,0.7',
    wash: 'M-0.6,0.15 Q-0.5,-0.4 0.05,-0.35 Q0.3,-0.65 0.55,-0.45 L0.55,-0.3 Q0.5,0.05 0.2,0.25 Q-0.2,0.4 -0.6,0.15Z',
    colour: '#5c4838',
  },
  // An otter swimming, head up.
  otter: {
    line: 'M-1,0.2 Q-0.5,0.05 -0.1,0.1 Q0.3,0.12 0.45,-0.15 Q0.6,-0.4 0.85,-0.3 Q0.95,-0.2 0.85,-0.1 Q0.7,0 0.65,0.15 M-1,0.35 Q-0.5,0.25 0,0.35 Q0.5,0.45 1,0.35 M0.68,-0.32 L0.65,-0.4',
    wash: 'M-0.9,0.2 Q-0.5,0.05 -0.1,0.1 Q0.3,0.12 0.45,-0.15 Q0.6,-0.4 0.85,-0.3 Q0.95,-0.2 0.85,-0.1 Q0.7,0 0.65,0.3 L-0.9,0.3Z',
    colour: '#5c4838',
  },
  // A rabbit sitting up.
  rabbit: {
    line: 'M-0.6,0.8 Q-0.75,0.2 -0.3,0 Q-0.05,-0.15 0.15,0 Q0.3,-0.25 0.4,-0.9 Q0.5,-0.5 0.45,-0.25 Q0.6,-0.8 0.68,-0.75 Q0.65,-0.35 0.55,-0.15 Q0.75,0 0.6,0.15 Q0.4,0.25 0.35,0.5 Q0.3,0.8 0.1,0.8 Z M-0.6,0.6 Q-0.85,0.55 -0.75,0.4',
    wash: 'M-0.6,0.8 Q-0.75,0.2 -0.3,0 Q-0.05,-0.15 0.15,0 Q0.3,-0.25 0.55,-0.15 Q0.75,0 0.6,0.15 Q0.4,0.25 0.35,0.5 Q0.3,0.8 0.1,0.8 Z',
    colour: '#a08766',
  },
  // A low woody shrub with berries or catkins.
  shrub: {
    line: 'M0,1 Q-0.1,0.4 -0.5,-0.1 M0,1 Q0.05,0.3 0.1,-0.5 M0,1 Q0.2,0.5 0.6,0.05 M-0.3,0.15 L-0.55,0.2 M-0.4,0 L-0.6,-0.1 M0.08,-0.15 L-0.15,-0.3 M0.09,-0.3 L0.3,-0.45 M0.4,0.25 L0.6,0.35 M0.5,0.15 L0.55,-0.1',
    wash: circle(-0.55, -0.15, 0.14) + circle(0.1, -0.6, 0.14) + circle(0.6, 0, 0.14) + circle(-0.2, 0.3, 0.1) + circle(0.35, 0.4, 0.1),
    colour: '#556045',
  },
};

/**
 * The larger drawings, one per month: a line and one wash per colour.
 * @type {Record<string, { line: string, wash: [string, string][] }>}
 */
export const SPOTS = {
  // An eider drake on the water: white back, black flanks, green nape.
  eider: {
    line: 'M-0.9,0.3 Q-0.85,-0.05 -0.35,-0.1 Q0.05,-0.12 0.25,-0.3 Q0.4,-0.55 0.65,-0.5 Q0.8,-0.46 0.82,-0.36 L1,-0.25 Q0.8,-0.25 0.7,-0.2 Q0.55,-0.1 0.5,0.05 Q0.45,0.3 0.2,0.3 Z M-0.88,0.12 Q0,0.06 0.45,0.1 M0.66,-0.44 L0.68,-0.4 M-1,0.42 Q-0.5,0.36 0,0.42 Q0.5,0.48 1,0.42 M-0.7,0.55 Q-0.3,0.5 0.1,0.55',
    wash: [
      ['M-0.85,0.1 Q-0.6,-0.08 -0.3,-0.08 Q0.1,-0.1 0.3,-0.3 Q0.45,-0.5 0.65,-0.46 Q0.75,-0.4 0.7,-0.22 Q0.5,-0.05 0.45,0.08 Q0,0.05 -0.85,0.1Z', '#eeeae0'],
      ['M-0.88,0.12 Q0,0.06 0.45,0.1 Q0.42,0.28 0.2,0.3 L-0.9,0.3Z', '#23211e'],
      ['M0.62,-0.5 Q0.78,-0.45 0.8,-0.36 L0.6,-0.32Z', '#7f8a55'],
    ],
  },
  // A raven rolling over in flight, wedge-tailed.
  raven: {
    line: 'M-1,-0.45 Q-0.6,-0.55 -0.3,-0.15 Q-0.15,0 0,0 Q0.15,0 0.3,-0.15 Q0.6,-0.55 1,-0.45 Q0.75,-0.3 0.55,-0.05 Q0.35,0.2 0.12,0.22 L0.25,0.7 L0,0.58 L-0.25,0.7 L-0.12,0.22 Q-0.35,0.2 -0.55,-0.05 Q-0.75,-0.3 -1,-0.45 Z M0,0 Q0.05,-0.2 0,-0.35 L0.08,-0.45 M-0.85,-0.42 L-0.95,-0.3 M0.85,-0.42 L0.95,-0.3',
    wash: [['M-1,-0.45 Q-0.6,-0.55 -0.3,-0.15 Q-0.15,0 0,0 Q0.15,0 0.3,-0.15 Q0.6,-0.55 1,-0.45 Q0.75,-0.3 0.55,-0.05 Q0.35,0.2 0.12,0.22 L0.25,0.7 L0,0.58 L-0.25,0.7 L-0.12,0.22 Q-0.35,0.2 -0.55,-0.05 Q-0.75,-0.3 -1,-0.45 Z', '#2a2a30']],
  },
  // A cast antler on the heather.
  antler: {
    line: 'M-0.9,0.6 Q-0.3,0.4 0.1,-0.1 Q0.4,-0.5 0.5,-0.95 M-0.45,0.42 Q-0.55,0.1 -0.4,-0.15 M-0.1,0.15 Q-0.15,-0.2 0.05,-0.45 M0.25,-0.35 Q0.55,-0.45 0.75,-0.7 M0.4,-0.65 Q0.65,-0.8 0.85,-0.95 M-0.9,0.6 Q-0.95,0.75 -0.8,0.72 M-1,0.85 Q-0.4,0.78 0.2,0.85 Q0.6,0.9 1,0.85',
    wash: [['M-0.95,0.68 Q-0.3,0.52 0.12,-0.02 Q0.48,-0.45 0.55,-0.9 Q0.42,-0.5 0.08,-0.15 Q-0.3,0.35 -0.85,0.55Z', '#c8a079'], ['M-1,0.85 Q-0.4,0.78 0.2,0.85 Q0.6,0.9 1,0.85 L1,0.95 L-1,0.95Z', '#7a5c4a']],
  },
  // Primroses: two flowers in their leaves.
  primrose: {
    line: petals(-0.25, -0.3, 5, 0.42, 0.18) + circle(-0.25, -0.3, 0.08) + petals(0.45, 0.15, 5, 0.32, 0.18, 0.4) + circle(0.45, 0.15, 0.06) + 'M-0.1,0.95 Q-0.8,0.9 -0.9,0.3 Q-0.4,0.35 -0.1,0.95 M-0.1,0.95 Q0.3,0.95 0.9,0.75 Q0.6,0.45 -0.1,0.95 M-0.25,0.1 Q-0.2,0.6 -0.1,0.95 M0.45,0.45 Q0.2,0.7 -0.1,0.95',
    wash: [
      [petals(-0.25, -0.3, 5, 0.42, 0.18) + petals(0.45, 0.15, 5, 0.32, 0.18, 0.4), '#f1dd8a'],
      [circle(-0.25, -0.3, 0.1) + circle(0.45, 0.15, 0.08), '#e8a33a'],
      ['M-0.1,0.95 Q-0.8,0.9 -0.9,0.3 Q-0.4,0.35 -0.1,0.95Z M-0.1,0.95 Q0.3,0.95 0.9,0.75 Q0.6,0.45 -0.1,0.95Z', '#7f8a55'],
    ],
  },
  // Thrift: pink heads on bare stalks above a cushion of leaves.
  thrift: {
    line: circle(-0.3, -0.5, 0.3) + circle(0.35, -0.25, 0.25) + 'M-0.3,-0.2 Q-0.25,0.3 -0.1,0.7 M0.35,0 Q0.3,0.4 0.1,0.7 M-0.7,0.95 Q-0.4,0.6 -0.25,0.75 M-0.4,0.95 Q-0.1,0.55 0,0.75 M0,0.95 Q0.2,0.6 0.35,0.72 M0.3,0.95 Q0.55,0.6 0.7,0.75 M-0.8,0.95 L0.85,0.95',
    wash: [[circle(-0.3, -0.5, 0.33) + circle(0.35, -0.25, 0.28), '#e4a3bd'], ['M-0.85,0.95 Q-0.5,0.6 0,0.68 Q0.5,0.6 0.85,0.95Z', '#5f6d4b']],
  },
  // Common cottongrass: nodding white tufts.
  cottongrass: {
    line: 'M-0.4,1 Q-0.35,0.2 -0.45,-0.3 M0.05,1 Q0.1,0.1 0.15,-0.5 M0.45,1 Q0.5,0.4 0.6,0 ' + circle(-0.5, -0.5, 0.22) + circle(-0.3, -0.45, 0.2) + circle(0.1, -0.7, 0.22) + circle(0.3, -0.65, 0.18) + circle(0.6, -0.2, 0.2) + 'M-0.75,1 Q-0.6,0.5 -0.7,0.2 M0.8,1 Q0.7,0.6 0.85,0.35',
    wash: [[circle(-0.42, -0.5, 0.32) + circle(0.18, -0.68, 0.32) + circle(0.6, -0.2, 0.24), '#efece4'], ['M-0.75,1 Q-0.6,0.5 -0.7,0.2 Q-0.5,0.6 -0.4,1Z M0.8,1 Q0.7,0.6 0.85,0.35 Q0.6,0.6 0.5,1Z', '#7f8a55']],
  },
  // Bell heather: crimson bells clustered at the top of each stem.
  bellheather: {
    line: 'M-0.2,1 Q-0.25,0.2 -0.3,-0.6 M0.3,1 Q0.3,0.3 0.35,-0.3 M-0.3,-0.6 L-0.3,-0.9 M0.35,-0.3 L0.35,-0.6 ' + bells([[-0.45, -0.55], [-0.15, -0.45], [-0.42, -0.25], [-0.15, -0.1], [0.2, -0.25], [0.5, -0.15], [0.22, 0.05], [0.5, 0.15]], 0.14) + 'M-0.25,0.3 L-0.45,0.25 M-0.22,0.5 L-0.05,0.45 M0.3,0.5 L0.5,0.45 M0.3,0.7 L0.12,0.65',
    wash: [[bells([[-0.45, -0.55], [-0.15, -0.45], [-0.42, -0.25], [-0.15, -0.1], [0.2, -0.25], [0.5, -0.15], [0.22, 0.05], [0.5, 0.15]], 0.16), '#a3305c'], ['M-0.25,0.3 L-0.45,0.25 L-0.22,0.5 L-0.05,0.45 L0.3,0.5 L0.5,0.45 L0.3,0.7 L0.12,0.65Z', '#3f4a32']],
  },
  // Ling: spikes of small mauve flowers on a branching sprig.
  ling: {
    line: 'M0,1 Q0,0.4 -0.1,-0.2 Q-0.15,-0.6 -0.35,-0.95 M-0.05,0.3 Q0.3,0 0.4,-0.7 M-0.08,0.1 Q-0.45,-0.1 -0.6,-0.5',
    wash: [
      [circle(-0.12, -0.25, 0.11) + circle(-0.18, -0.45, 0.11) + circle(-0.25, -0.65, 0.1) + circle(-0.32, -0.84, 0.09) + circle(0.32, -0.25, 0.11) + circle(0.37, -0.45, 0.1) + circle(0.4, -0.65, 0.09) + circle(-0.4, -0.18, 0.1) + circle(-0.5, -0.33, 0.1) + circle(-0.58, -0.48, 0.09), '#9b6b9e'],
      [circle(-0.05, -0.1, 0.07) + circle(0.22, -0.05, 0.07) + circle(-0.3, -0.05, 0.07), '#c49bc0'],
      ['M0,1 Q-0.25,0.6 -0.2,0.3 Q0,0.5 0.15,0.25 Q0.15,0.6 0,1Z', '#556045'],
    ],
  },
  // Deergrass in autumn: a tussock of fine rust blades.
  deergrass: {
    line: 'M0,1 Q-0.1,0 -0.3,-0.9 M0,1 Q-0.3,0.3 -0.85,-0.4 M0,1 Q0.05,0.1 0.1,-0.95 M0,1 Q0.25,0.2 0.6,-0.7 M0,1 Q0.4,0.5 0.95,-0.2 M0,1 Q-0.35,0.6 -0.95,0.15 M0,1 Q0.15,0.4 0.35,-0.5',
    wash: [['M-0.95,0.15 Q-0.85,-0.4 -0.3,-0.9 Q0.1,-0.95 0.6,-0.7 Q0.95,-0.2 0.6,0.5 Q0.2,1 0,1 Q-0.4,0.9 -0.95,0.15Z', '#b9632f'], ['M-0.5,0.4 Q-0.2,-0.4 0.1,-0.6 Q0.4,-0.2 0.4,0.4 Q0,0.9 -0.5,0.4Z', '#d68c4c']],
  },
  // A stag roaring in the rut, head up.
  stag: {
    line: 'M-0.9,0.95 Q-0.7,0.4 -0.35,0.2 Q-0.1,0.05 0.05,-0.15 Q0.25,-0.3 0.45,-0.25 Q0.75,-0.15 0.85,0.05 L0.6,0.1 Q0.45,0.05 0.35,0.15 Q0.1,0.4 0.05,0.95 M0.05,-0.15 L-0.15,-0.55 L-0.2,-0.95 M-0.17,-0.7 L-0.45,-0.85 M-0.16,-0.48 L-0.4,-0.55 M-0.2,-0.95 L-0.05,-0.88 M0.2,-0.28 L0.15,-0.65 L0.3,-0.95 M0.17,-0.5 L0.4,-0.62 M0.75,0.06 L0.68,0.08 M-0.5,0.4 Q-0.35,0.5 -0.3,0.65',
    wash: [['M-0.9,0.95 Q-0.7,0.4 -0.35,0.2 Q-0.1,0.05 0.05,-0.15 Q0.25,-0.3 0.45,-0.25 Q0.75,-0.15 0.85,0.05 L0.6,0.1 Q0.45,0.05 0.35,0.15 Q0.1,0.4 0.05,0.95Z', '#8c4a2b'], ['M-0.65,0.55 Q-0.4,0.3 -0.2,0.25 Q-0.1,0.45 -0.15,0.7Z', '#5c4838']],
  },
  // Scarlet waxcaps in the grass.
  waxcap: {
    line: 'M-0.8,0 Q-0.75,-0.65 -0.25,-0.65 Q0.25,-0.65 0.3,0 Q-0.25,0.08 -0.8,0 M-0.35,0.04 L-0.38,0.85 M-0.15,0.04 L-0.12,0.85 M0.3,0.35 Q0.35,-0.05 0.65,-0.05 Q0.95,-0.05 0.95,0.35 Q0.62,0.4 0.3,0.35 M0.55,0.38 L0.55,0.85 M0.72,0.38 L0.72,0.85 M-1,0.85 L1,0.85 M-0.9,0.85 L-0.8,0.6 M0.15,0.85 L0.2,0.6 M0.9,0.85 L0.95,0.62',
    wash: [['M-0.8,0 Q-0.75,-0.65 -0.25,-0.65 Q0.25,-0.65 0.3,0 Q-0.25,0.08 -0.8,0Z M0.3,0.35 Q0.35,-0.05 0.65,-0.05 Q0.95,-0.05 0.95,0.35 Q0.62,0.4 0.3,0.35Z', '#cf432c'], ['M-0.35,0.04 L-0.38,0.85 L-0.12,0.85 L-0.15,0.04Z M0.55,0.38 L0.55,0.85 L0.72,0.85 L0.72,0.38Z', '#ee8a3e']],
  },
  // A snow bunting on the tideline: white below, sandy above.
  bunting: {
    line: 'M-0.8,0.2 Q-0.65,-0.35 -0.05,-0.35 Q0.2,-0.65 0.5,-0.5 Q0.62,-0.42 0.6,-0.32 L0.8,-0.28 L0.6,-0.22 Q0.55,0.05 0.35,0.2 Q0,0.4 -0.8,0.2 L-1,0.4 M-0.6,-0.05 Q-0.2,-0.05 0.05,-0.2 M0.05,0.32 L0,0.62 M0.25,0.28 L0.25,0.62 M-1,0.62 Q-0.5,0.55 0,0.62 Q0.5,0.7 1,0.62 M-0.6,0.8 Q0,0.74 0.6,0.8 ' + circle(0.45, -0.42, 0.03),
    wash: [['M-0.8,0.2 Q-0.65,-0.35 -0.05,-0.35 Q0.2,-0.65 0.5,-0.5 Q0.62,-0.42 0.6,-0.32 L0.6,-0.22 Q0.55,0.05 0.35,0.2 Q0,0.4 -0.8,0.2Z', '#eeeae0'], ['M-0.75,0.05 Q-0.6,-0.35 -0.05,-0.35 Q0.2,-0.6 0.45,-0.52 Q0.2,-0.3 0.05,-0.2 Q-0.2,-0.05 -0.75,0.05Z', '#c8a079']],
  },
};
