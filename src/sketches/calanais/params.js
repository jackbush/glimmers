// Calanais — every default. The pane is generated from this file (fields: ParamDef in
// src/kit/types.ts). Sizes are in CSS px, radii as a share of half the screen's shorter side.

import { playback } from '../../kit/standard.js';

export default [
  playback(),
  {
    group: 'Perspective',
    params: [
      { key: 'perspective', label: 'Perspective', type: 'select', onPage: true, value: 'Moon', options: ['Moon', 'Annual'], desc: 'What the stones are mapped against, picked from the bar at the bottom: Moon (every moonrise from one major standstill to the next) or Annual (the year on Lewis).' },
      { key: 'perspectiveFade', label: 'Fade (s)', value: 1.2, min: 0, max: 5, step: 0.1, desc: 'Seconds one perspective takes to cross-fade into the next. Runs while paused.' },
    ],
  },
  {
    group: 'Plan',
    params: [
      { key: 'background', label: 'Background', type: 'color', value: '#000000', desc: 'Page and canvas background.' },
      { key: 'ink', label: 'Ink', type: 'color', value: '#eeebe3', desc: 'The stones, the lines and the words.' },
      { key: 'planMetres', label: 'Scale (m)', value: 55, min: 20, max: 150, step: 1, desc: 'Metres from the centre of the circle to the nearest edge of the screen. The avenue runs 92 m north, so by default it runs off the top.' },
      { key: 'stoneOpacity', label: 'Stones', value: 1, min: 0, max: 1, step: 0.01, desc: 'How solid the stones are drawn.' },
      { key: 'stoneRough', label: 'Rough', value: 0.35, min: 0, max: 1, step: 0.01, desc: 'How far each stone strays from a neat slab.' },
      { key: 'stoneScale', label: 'Stone size', value: 1.3, min: 0.5, max: 3, step: 0.05, desc: 'Stones drawn this much bigger than life, so they read at a distance.' },
      { key: 'shadowOpacity', label: 'Shadow', value: 0.2, min: 0, max: 1, step: 0.01, desc: 'Strength of the hatched shadow each stone throws.' },
      { key: 'shadowAngle', label: 'Shadow angle', value: 40, min: 0, max: 360, step: 1, desc: 'Which way the shadows fall, in degrees from north, clockwise.' },
      { key: 'shadowLength', label: 'Shadow length', value: 0.5, min: 0, max: 2, step: 0.05, desc: 'Shadow length as a share of each stone\'s height.' },
      { key: 'shadowLines', label: 'Hatching', value: 5, min: 2, max: 16, step: 1, desc: 'Strokes in each shadow.' },
      { key: 'cairnOpacity', label: 'Cairn', value: 0.4, min: 0, max: 1, step: 0.01, desc: 'The chambered cairn\'s kerb, dotted, inside the circle.' },
      { key: 'axisOpacity', label: 'Axes', value: 0.14, min: 0, max: 1, step: 0.01, desc: 'The dashed lines along the avenue and the rows.' },
      { key: 'textOpacity', label: 'Words', value: 0.75, min: 0, max: 1, step: 0.01, desc: 'The words in the corner: the day of the cycle, or the month and what the hand last passed.' },
      { key: 'lineWidth', label: 'Line width', value: 0.6, min: 0.25, max: 2, step: 0.05, desc: 'Width of every fine line, in CSS px.' },
    ],
  },
  {
    group: 'Moon',
    params: [
      { key: 'riseSeconds', label: 'Per rise (s)', value: 0.3, min: 0.05, max: 3, step: 0.01, desc: 'Seconds for each moonrise. The cycle has about 6,570 of them.' },
      { key: 'orbitNear', label: 'Perigee radius', value: 0.66, min: 0.2, max: 1.2, step: 0.01, desc: 'How far out the Moon sits when it\'s nearest the Earth (and biggest). Set it past Apogee radius to turn it round.' },
      { key: 'orbitFar', label: 'Apogee radius', value: 0.92, min: 0.2, max: 1.2, step: 0.01, desc: 'How far out it sits when it\'s furthest away (and smallest).' },
      { key: 'moonSize', label: 'Moon size', value: 9, min: 2, max: 40, step: 0.5, desc: 'Radius of the Moon at its average distance, in CSS px. It grows and shrinks with the real distance.' },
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
];
