// Calanais — the year on Lewis round the stones: what arrives, flowers, breeds and leaves, and
// when. Each entry is [words, from, to, glyph]. Months count from 1 (January) and run past 12 into
// the next year, so 3 is the start of March, 4.67 late April and 15 the end of February. "Late"
// is the last third of a month; "wet months" are November to February.

/** @type {[string, number, number, string][]} */
export const ENTRIES = [
  // Spring
  ['golden plover go back up to the moor', 3, 4, 'wader'],
  ['lapwing tumbling display flights', 3, 4, 'bird'],
  ['ravens on eggs', 3, 4, 'bird'],
  ['red deer stags cast their antlers', 3, 5, 'deer'],
  ['whooper swans pass through, heading north', 3, 5, 'waterbird'],
  ['Greenland white-fronts', 3, 5, 'waterbird'],
  ['pink-feet', 3, 5, 'waterbird'],
  ['barnacle geese', 3, 5, 'waterbird'],
  ['brent geese', 3, 5, 'waterbird'],
  ['the wheatear arrives', 3.67, 5, 'bird'],
  ['skylarks singing over the moor', 3.67, 5, 'bird'],
  ['turnstone', 4, 6, 'wader'],
  ['sanderling', 4, 6, 'wader'],
  ['ringed plover', 4, 6, 'wader'],
  ['dunlin', 4, 6, 'wader'],
  ['golden plover in summer plumage on the machair', 4, 6, 'wader'],
  ['black-tailed godwits pass through', 4, 6, 'wader'],
  ['whimbrel come through', 4, 6, 'wader'],
  ['red-throated divers return', 4, 6, 'waterbird'],
  ['black-throated divers return', 4, 6, 'waterbird'],
  ['the cuckoo arrives', 4.67, 5, 'bird'],
  ['the corncrake returns', 4.67, 6, 'bird'],
  ["hare's-tail cottongrass flowers", 4, 6, 'cotton'],
  ['primroses on the banks', 4, 6, 'flower'],
  ['emperor moths over the heather', 4, 6, 'insect'],
  ['field mice and shrews start breeding', 4, 6, 'mouse'],
  ['thrift along the Loch Roag shore', 5, 6, 'flower'],
  ['butterwort opens violet flowers', 5, 6, 'flower'],
  ['early purple orchid at Gearrannan', 5, 6, 'flower'],
  ['red deer calves in the long heather', 5.67, 7, 'deer'],
  // Summer
  ['common seals pup', 6, 7, 'seal'],
  ['the moor whitens with common cottongrass', 6, 7, 'cotton'],
  ['yellow flag iris in the wet ditches', 6, 7, 'flower'],
  ['golden plover and dunlin chicks on the peat', 6, 7, 'wader'],
  ['the corncrake calls through the twilight', 6.5, 7.17, 'bird'],
  ['snipe drum over the bog', 6.5, 7.17, 'wader'],
  ['great skuas patrol the moor', 6.5, 7.17, 'bird'],
  ['heath spotted orchids', 6, 8, 'flower'],
  ['sundews catch insects on the Sphagnum', 6, 8, 'flower'],
  ['Arctic terns nest on the islets in Loch Roag', 6, 8, 'bird'],
  ['the cuckoo leaves', 7, 8, 'bird'],
  ['bog asphodel turns the wet flushes yellow-orange', 7, 8, 'flower'],
  ['bell heather comes out crimson', 7, 8, 'heather'],
  ['midges', 6, 10, 'insect'],
  ['ling turns the moor purple', 8, 9, 'heather'],
  ['dragonflies', 8, 9, 'insect'],
  ['basking sharks off Mangersta Head', 8, 9, 'fin'],
  ['minke whales offshore', 8, 9, 'whale'],
  ['the corncrake falls silent and starts to leave', 8.67, 9, 'bird'],
  // Autumn
  ['wheatears and corncrakes are gone', 9, 10, 'bird'],
  ['deergrass turns the moor rust-orange', 9, 10, 'grass'],
  ['heather fades to brown', 9, 10, 'heather'],
  ['adult pygmy shrews die off', 9, 10, 'mouse'],
  ['the red deer rut', 9.67, 11, 'deer'],
  ['grey seals pup', 9.67, 12, 'seal'],
  ['whooper swans arrive on the lochs', 10, 11, 'waterbird'],
  ['skeins of pink-footed geese overhead', 10, 11, 'waterbird'],
  ['golden plover gather on the croft fields', 10, 12, 'wader'],
  ['redwings and fieldfares come in off the sea', 10, 12, 'bird'],
  ['waxcaps in the old croft grassland', 10, 12, 'fungus'],
  ['field mice stockpile seed', 10, 12, 'mouse'],
  // Winter
  ['golden plover and lapwing flock on the crofts', 12, 13, 'wader'],
  ['snow buntings work the tideline', 12, 13, 'bird'],
  ['great northern divers in the sea lochs', 12, 15, 'waterbird'],
  ['eider and long-tailed ducks raft on Loch Roag', 12, 15, 'waterbird'],
  ['red deer come down to the roadsides', 12.5, 14.5, 'deer'],
  ['field mice tunnel under the heather', 12.5, 14.5, 'mouse'],
  ['crottle on the gneiss', 11, 15, 'lichen'],
  ['Cladonia on the peat', 11, 15, 'lichen'],
  ['Sphagnum turns red and copper', 11, 15, 'lichen'],
  ['ravens tumble in courtship flights', 14, 15, 'bird'],
];

/**
 * Each glyph as SVG path data in a box from -1 to 1 (y down): a few strokes of a fine pen, the
 * way Sprig's outline is drawn, not a picture.
 * @type {Record<string, string>}
 */
export const GLYPHS = {
  // A bird in flight.
  bird: 'M-1,-0.1 Q-0.55,-0.55 -0.05,0.1 Q0.45,-0.55 1,-0.1',
  // Long bill, long legs.
  wader: 'M-0.7,-0.05 Q-0.2,-0.45 0.35,-0.25 L1,0 M-0.7,-0.05 Q-0.1,0.25 0.35,-0.25 M-0.1,0.1 L-0.2,0.9 M0.1,0.05 L0.15,0.9',
  // Swan, goose or diver on the water.
  waterbird: 'M-1,0.45 L1,0.45 M-0.75,0.45 Q-0.6,0.05 0.15,0.1 Q0.5,0.15 0.5,0.45 M0.35,0.12 Q0.45,-0.55 0.75,-0.55 L0.95,-0.45',
  // Antlers.
  deer: 'M0,0.9 L0,0.25 M0,0.25 L-0.45,-0.35 L-0.55,-0.95 M-0.3,-0.15 L-0.85,-0.35 M-0.48,-0.55 L-0.2,-0.85 M0,0.25 L0.45,-0.35 L0.55,-0.95 M0.3,-0.15 L0.85,-0.35 M0.48,-0.55 L0.2,-0.85',
  // A seal hauled out.
  seal: 'M-1,0.35 Q-0.3,0.45 0.2,0.1 Q0.55,-0.25 0.85,-0.15 Q1,0 0.85,0.1 Q0.5,0.35 -1,0.35 M-0.2,0.38 L-0.05,0.65',
  // A whale's tail going down.
  whale: 'M-1,0.55 L1,0.55 M0,0.55 L0,-0.05 Q-0.35,-0.6 -0.9,-0.55 Q-0.4,-0.15 0,-0.05 Q0.4,-0.15 0.9,-0.55 Q0.35,-0.6 0,-0.05',
  // A fin cutting the water.
  fin: 'M-1,0.4 L1,0.4 M-0.45,0.4 Q-0.2,-0.2 0.15,-0.7 Q0.1,-0.1 0.4,0.4',
  // Mouse or shrew.
  mouse: 'M-0.55,0.35 Q-0.6,-0.25 0,-0.25 Q0.4,-0.25 0.65,0.1 L0.85,0.2 Q0.4,0.35 -0.55,0.35 Q-0.85,0.35 -0.95,0.05 M0.25,-0.25 L0.3,-0.4',
  // Moth, midge or dragonfly.
  insect: 'M0,-0.6 L0,0.7 M0,-0.2 Q-0.9,-0.9 -0.8,0 Q-0.5,0.25 0,0 M0,-0.2 Q0.9,-0.9 0.8,0 Q0.5,0.25 0,0',
  // A flower on its stalk.
  flower: 'M0,1 Q0.05,0.3 0,-0.2 M0,-0.2 Q-0.45,-0.35 -0.25,-0.7 Q-0.05,-0.75 0,-0.45 Q0.05,-0.75 0.25,-0.7 Q0.45,-0.35 0,-0.2 M0,0.45 Q-0.35,0.25 -0.45,0.4',
  // Cottongrass: a stalk and a tuft.
  cotton: 'M0,1 Q0.08,0.2 0,-0.25 M0,-0.25 m-0.3,-0.25 a0.3,0.3 0 1,0 0.6,0 a0.3,0.3 0 1,0 -0.6,0 M-0.45,1 Q-0.3,0.4 -0.4,-0.1',
  // A tussock.
  grass: 'M0,1 Q0,0 -0.1,-0.9 M0,1 Q-0.2,0.2 -0.7,-0.5 M0,1 Q0.2,0.2 0.65,-0.6 M0,1 Q0.1,0.3 0.3,-0.8',
  // A sprig of heather.
  heather: 'M0,1 L0,-0.9 M0,-0.7 L-0.25,-0.85 M0,-0.7 L0.25,-0.85 M0,-0.35 L-0.3,-0.5 M0,-0.35 L0.3,-0.5 M0,0 L-0.35,-0.15 M0,0 L0.35,-0.15 M0,0.35 L-0.3,0.2 M0,0.35 L0.3,0.2',
  // Lichen on rock: a few rings.
  lichen: 'M-0.2,0 m-0.45,0 a0.45,0.45 0 1,0 0.9,0 a0.45,0.45 0 1,0 -0.9,0 M0.5,-0.4 m-0.25,0 a0.25,0.25 0 1,0 0.5,0 a0.25,0.25 0 1,0 -0.5,0 M0.45,0.45 m-0.18,0 a0.18,0.18 0 1,0 0.36,0 a0.18,0.18 0 1,0 -0.36,0',
  // A waxcap.
  fungus: 'M-0.75,-0.1 Q-0.7,-0.8 0,-0.8 Q0.7,-0.8 0.75,-0.1 Z M-0.15,-0.1 L-0.2,0.9 M0.15,-0.1 L0.2,0.9',
};
