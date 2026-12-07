// Calanais — every default. The pane is generated from this file (fields: ParamDef in
// src/kit/types.ts). Sizes are in CSS px, radii as a share of half the screen's shorter side.

import { playback } from '../../kit/standard.js';

export default [
  playback(),
  {
    group: 'Perspective',
    params: [
      { key: 'perspective', label: 'Perspective', type: 'select', onPage: true, value: 'Plan', options: ['Plan', 'Moon', 'Annual', 'Poem', 'Swatches'], desc: 'What the bar at the bottom shows: the plan with its parts named, every moonrise from one major standstill to the next, the year on Lewis, the poem, or colours from what lives there.' },
      { key: 'perspectiveFade', label: 'Fade (s)', value: 1.2, min: 0, max: 5, step: 0.1, desc: 'Seconds one perspective takes to cross-fade into the next. Runs while paused.' },
    ],
  },
  {
    group: 'Plan',
    params: [
      { key: 'background', label: 'Background', type: 'color', value: '#000000', desc: 'Page and canvas background.' },
      { key: 'ink', label: 'Ink', type: 'color', value: '#eeebe3', desc: 'The stones, the lines and the words.' },
      { key: 'planMetres', label: 'Scale (m)', value: 55, min: 20, max: 150, step: 1, desc: 'Metres from the centre of the circle to the nearest edge of the screen. The avenue runs 92 m north, so by default it runs off the top.' },
      { key: 'stoneRough', label: 'Rough', value: 0.35, min: 0, max: 1, step: 0.01, desc: 'How far each stone strays from a neat slab.' },
      { key: 'stoneScale', label: 'Stone size', value: 1.3, min: 0.5, max: 3, step: 0.05, desc: 'Stones drawn this much bigger than life, so they read at a distance.' },
      { key: 'eyeHeight', label: 'Eye height (m)', value: 60, min: 8, max: 200, step: 1, desc: 'How high above the centre of the circle the plan is seen from. Lower and the stones lean out further, the further they are from the centre.' },
      { key: 'heightScale', label: 'Stone height', value: 1.3, min: 0, max: 3, step: 0.05, desc: 'Each stone\'s height as a share of its real height.' },
      { key: 'sideTone', label: 'Sides', value: 0.62, min: 0, max: 1, step: 0.01, desc: 'How bright the sides of each stone are next to its top.' },
      { key: 'contourLines', label: 'Contours', value: 5, min: 0, max: 16, step: 1, desc: 'Lines up the sides of each stone, at even heights.' },
      { key: 'contourOpacity', label: 'Contour lines', value: 0.45, min: 0, max: 1, step: 0.01, desc: 'Strength of those lines.' },
      { key: 'pathTone', label: 'Avenue and rows', value: 0.5, min: 0, max: 1, step: 0.01, desc: 'Brightness of the avenue and the rows next to the circle.' },
      { key: 'cairnOpacity', label: 'Cairn', value: 0.4, min: 0, max: 1, step: 0.01, desc: 'The chambered cairn\'s kerb, dotted, inside the circle.' },
      { key: 'axisOpacity', label: 'Axes', value: 0.14, min: 0, max: 1, step: 0.01, desc: 'The dashed lines along the avenue and the rows.' },
      { key: 'labelOpacity', label: 'Labels', value: 0.75, min: 0, max: 1, step: 0.01, desc: 'The names of the parts, on the Plan tab.' },
      { key: 'leaderOpacity', label: 'Label lines', value: 0.35, min: 0, max: 1, step: 0.01, desc: 'The line from each name to what it names.' },
      { key: 'textOpacity', label: 'Words', value: 0.75, min: 0, max: 1, step: 0.01, desc: 'The words: the day of the cycle, the month and what the hand last passed, and the swatches\' names.' },
      { key: 'lineWidth', label: 'Line width', value: 0.6, min: 0.25, max: 2, step: 0.05, desc: 'Width of every fine line, in CSS px.' },
    ],
  },
  {
    group: 'Moon',
    params: [
      { key: 'riseSeconds', label: 'Per rise (s)', value: 0.3, min: 0.05, max: 3, step: 0.01, desc: 'Seconds for each moonrise. The cycle has about 6,570 of them.' },
      { key: 'orbitNear', label: 'Perigee radius', value: 0.66, min: 0.2, max: 1.2, step: 0.01, desc: 'How far out the Moon sits when it\'s nearest the Earth (and biggest). Set it past Apogee radius to turn it round.' },
      { key: 'orbitFar', label: 'Apogee radius', value: 0.92, min: 0.2, max: 1.2, step: 0.01, desc: 'How far out it sits when it\'s furthest away (and smallest).' },
      { key: 'moonSize', label: 'Moon size', value: 18, min: 2, max: 40, step: 0.5, desc: 'Radius of the Moon at its average distance, in CSS px. It grows and shrinks with the real distance.' },
      { key: 'moonDark', label: 'Dark side', value: 0.3, min: 0, max: 1, step: 0.01, desc: 'The faint ring round the unlit part of the Moon.' },
      { key: 'bandOpacity', label: 'Every rise', value: 0.22, min: 0, max: 1, step: 0.01, desc: 'Every moonrise in the cycle, as a dot: the band the Moon can rise in.' },
      { key: 'bandDot', label: 'Dot size', value: 0.6, min: 0.2, max: 3, step: 0.05, desc: 'Radius of each of those dots, in CSS px.' },
      { key: 'trailCount', label: 'Trail', value: 27, min: 0, max: 120, step: 1, desc: 'How many of the latest rises stay marked. 27 is about a month.' },
      { key: 'trailDot', label: 'Trail dot', value: 1.6, min: 0.3, max: 6, step: 0.1, desc: 'Radius of the dot each rise leaves behind, in CSS px.' },
      { key: 'trailOpacity', label: 'Trail opacity', value: 0.85, min: 0, max: 1, step: 0.01, desc: 'Brightness of the newest trail dot; older ones fade.' },
      { key: 'sightOpacity', label: 'Sightline', value: 0.16, min: 0, max: 1, step: 0.01, desc: 'The line from the centre of the circle to the Moon.' },
    ],
  },
  {
    group: 'Annual',
    params: [
      { key: 'yearSeconds', label: 'Year (s)', value: 90, min: 10, max: 600, step: 1, desc: 'Seconds for the year to go round once.' },
      { key: 'startMonth', label: 'Start', value: 3, min: 1, max: 12.99, step: 0.01, desc: 'Where the year starts: 1 = the start of January, 3 = March.' },
      { key: 'ringRadius', label: 'Ring radius', value: 0.82, min: 0.3, max: 1.2, step: 0.01, desc: 'How far out the year\'s ring sits. January is at the top, and it runs clockwise.' },
      { key: 'glyphSize', label: 'Drawing size', value: 8, min: 2, max: 20, step: 0.5, desc: 'Half the width of each little drawing, in CSS px.' },
      { key: 'glyphGap', label: 'Spacing', value: 2.6, min: 0, max: 8, step: 0.1, desc: 'Least angle between two drawings, in degrees. They spread from their dates until they\'re this far apart.' },
      { key: 'glyphRest', label: 'Out of season', value: 0.3, min: 0, max: 1, step: 0.01, desc: 'Brightness of what isn\'t happening now.' },
      { key: 'seasonReach', label: 'Fade (months)', value: 0.4, min: 0.05, max: 2, step: 0.05, desc: 'How long each thing takes to brighten before its time and fade after.' },
      { key: 'handOpacity', label: 'Hand', value: 0.3, min: 0, max: 1, step: 0.01, desc: 'The line from the centre to today\'s place on the ring.' },
      { key: 'tickOpacity', label: 'Months', value: 0.3, min: 0, max: 1, step: 0.01, desc: 'The ticks between the months.' },
    ],
  },
  {
    group: 'Poem',
    params: [
      { key: 'poemSpeed', label: 'Speed', value: 9, min: 1, max: 40, step: 0.5, desc: 'Letters a second passing the top of the ring.' },
      { key: 'poemRadius', label: 'Radius', value: 0.88, min: 0.3, max: 1.2, step: 0.01, desc: 'How far out the words go round.' },
      { key: 'poemSize', label: 'Size', value: 16, min: 8, max: 40, step: 0.5, desc: 'Size of the words, in CSS px.' },
      { key: 'poemReach', label: 'Lit', value: 0.22, min: 0.02, max: 0.5, step: 0.01, desc: 'How much of the ring either side of the top is lit, as a share of the way round.' },
      { key: 'poemRest', label: 'Unlit', value: 0.12, min: 0, max: 1, step: 0.01, desc: 'Brightness of the words away from the top.' },
    ],
  },
  {
    group: 'Swatches',
    params: [
      { key: 'swatchBack', label: 'Stones behind', value: 0.1, min: 0, max: 1, step: 0.01, desc: 'Brightness of the stones behind the swatches.' },
      { key: 'swatchSize', label: 'Swatch size', value: 40, min: 16, max: 80, step: 1, desc: 'Height of each swatch, in CSS px, before it shrinks to fit.' },
    ],
  },
];
