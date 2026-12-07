// Wobble — every default. The pane is generated from this file (fields: ParamDef in
// src/kit/types.ts). Sizes are in CSS px.

import { playback } from '../../kit/standard.js';

export default [
  playback(),
  {
    group: 'Sky',
    params: [
      { key: 'background', label: 'Background', type: 'color', value: '#000000', desc: 'Page and canvas background.' },
      { key: 'ink', label: 'Ink', type: 'color', value: '#eeebe3', desc: 'The stars, the lines and the words.' },
      { key: 'fieldDegrees', label: 'Field (°)', value: 40, min: 25, max: 90, step: 1, desc: 'Degrees of sky from the middle (the pole of the ecliptic, which stays put) to the nearest edge of the screen.' },
      { key: 'starLimit', label: 'Faintest star', value: 5.5, min: 2, max: 7, step: 0.1, desc: 'Faintest magnitude drawn.' },
      { key: 'starSize', label: 'Star size', value: 2.4, min: 0.5, max: 8, step: 0.1, desc: 'Radius of a magnitude 0 star, in CSS px. Each magnitude fainter is smaller.' },
      { key: 'starSmallest', label: 'Smallest star', value: 0.45, min: 0.1, max: 2, step: 0.05, desc: 'Radius of the faintest stars, in CSS px.' },
      { key: 'starOpacity', label: 'Stars', value: 0.85, min: 0, max: 1, step: 0.01, desc: 'Brightness of the stars.' },
      { key: 'lineOpacity', label: 'Constellations', value: 0.12, min: 0, max: 1, step: 0.01, desc: 'The western constellations\' lines.' },
      { key: 'labelOpacity', label: 'Names', value: 0.45, min: 0, max: 1, step: 0.01, desc: 'The names of the stars north passes.' },
      { key: 'labelNear', label: 'Nearest name', value: 1, min: 0, max: 1, step: 0.01, desc: 'The name of the one north is nearest.' },
      { key: 'textOpacity', label: 'Words', value: 0.75, min: 0, max: 1, step: 0.01, desc: 'The words in the corner: the year, the century of the wobble, and where north is heading.' },
      { key: 'lineWidth', label: 'Line width', value: 0.6, min: 0.25, max: 2, step: 0.05, desc: 'Width of every fine line, in CSS px.' },
    ],
  },
  {
    group: 'North',
    params: [
      { key: 'startYear', label: 'Start year', value: 2026, min: -3000, max: 23000, step: 1, desc: 'The year it opens on (negative is BC: -2800 is 2,801 BC).' },
      { key: 'centurySeconds', label: 'Per century (s)', value: 0.5, min: 0.05, max: 5, step: 0.05, desc: 'Seconds for each century. One wobble is about 258.' },
      { key: 'circleOpacity', label: 'Path', value: 0.35, min: 0, max: 1, step: 0.01, desc: 'The dotted circle north goes round once a wobble.' },
      { key: 'circleDot', label: 'Path dots', value: 0.7, min: 0.2, max: 3, step: 0.05, desc: 'Radius of each dot of that circle, in CSS px.' },
      { key: 'circleDots', label: 'Path count', value: 258, min: 24, max: 1000, step: 1, desc: 'Dots in the circle: 258 is one a century.' },
      { key: 'poleSize', label: 'North', value: 7, min: 2, max: 30, step: 0.5, desc: 'Radius of the ring marking north, in CSS px.' },
      { key: 'trailCount', label: 'Trail', value: 20, min: 0, max: 120, step: 1, desc: 'How many of the latest centuries stay marked.' },
      { key: 'trailDot', label: 'Trail dot', value: 1.6, min: 0.3, max: 6, step: 0.1, desc: 'Radius of the dot each century leaves behind, in CSS px.' },
      { key: 'trailOpacity', label: 'Trail opacity', value: 0.85, min: 0, max: 1, step: 0.01, desc: 'Brightness of the newest trail dot; older ones fade.' },
      { key: 'axisOpacity', label: 'Axis', value: 0.16, min: 0, max: 1, step: 0.01, desc: 'The line from the middle to north.' },
    ],
  },
];
