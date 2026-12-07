# Calanais

The stones of Calanais I on Lewis in plan, white on black, after Hans Dieter Schaal's drawings: the circle brightest, the avenue and rows a step down, the cairn's kerb dotted and faint, dashed axes along the avenue and the rows. Each stone is seen from a point above the centre of the circle (Eye height), so its top sits larger and further out than its foot, more so the taller it is and the further out; its sides are a lighter tone with contour lines at even heights. The bar at the bottom (the kit's `picker.js`, an `onPage` param) picks what the stones are mapped against. Canvas 2D. It's meant to sketch the idea, so it stays sparse.

- **Plan**: the stones with each part named, every label's line running north-east or south-west.

- **Moonrise**: every moonrise from the major standstill of January 2025 to the next, 6,798 days later (one turn of the Moon's nodes, about 18.6 years), about 6,570 rises. Each one is drawn at its real bearing from the stones, further out the further away the Moon is (Perigee and Apogee radius; swap them to turn it round), a little bigger when it's near, lit as it was that night with its lit side towards the Sun. The band of dots is every rise in the cycle: the Moon only ever rises in the east, so the band is a crescent on that side, wide at a major standstill (25° to 156° from north) and narrow at a minor one (54° to 127°). Between rises the Moon runs on a Catmull-Rom curve through its neighbouring rises at an even pace, so it never stops, and drops a dot at each rise it passes (Trail). The sightline from the centre is firmer from the Moon to the first stone in its way (foot or top), or the whole way when it passes through a gap. The corner counts the day of the cycle.
- **Annual**: the year on Lewis as a ring of small fine-pen drawings over washes of colour, after Sprig's line and watercolour, January at the top and running clockwise. Each month has one larger drawing at its middle (`KEYS` in `annual.js`); the rest sit in rows either side of the ring, as near their date as they fit, moving along it only when every row is full there. The year-round species go in the widest gaps left. Outside them a wide ring of the seasons, each in the colour of something at its height (thrift, ling, deergrass, crottle). A dark arc a month wide runs from the centre to the seasons, centred on the hand and turning with it. It's drawn with `lighten`, so it only shows where the page is darker than it and sits behind the stones too; it fades in from nothing at the centre to solid just outside the circle of stones. Over the ring the hand follows the pointer, and carries on from there when it leaves. The corner shows the month and the words of the last drawing the hand passed.
- **Precession**: the sky over the stones as the Earth's axis wobbles, once every 25,772 years, with every stone at the same weight. The centre of the circle is overhead and north is straight up, 32° out (90° less the latitude): the axis sets which way north is, so the pole never moves over the stones. What moves is the stars. They turn round the pole of the ecliptic, which sits fixed 8° up from overhead, between it and the pole, so Thuban drifts off north, Polaris arrives, and Vega takes over in about 12,000 years. The sky is held at the sidereal moment that pole is due north, so only the wobble turns it, and it's seen from above, like the plan, so east is on the right (a star chart, seen from below, has it on the left). As in Moonrise, a faint line runs from the centre due north to the edge of the screen, firmer from the pole in to the first stone. The stars north passes are ringed and named, the nearest brightest. The wobble counts from when north was nearest Thuban, worked out when the page loads (about 2,830 BC, around when Calanais was built). The corner shows the year and where north is heading among the stars.
- **Poem**: the poem in `poem.js` going round the ring anticlockwise in the mono, Speed letters a second past the top, lit there and fading either side.
- **Swatches**: colours from the flora and fauna round the stones, in `swatches.js`. Each species has a letter and each colour a number, the primary first (A1, A2…), for building a palette later. The grid takes as many columns as let the swatches be biggest.

Switching cross-fades on real time, so it works while paused. The plan is drawn again for the new tab into a second canvas and fades in over the old one; a switch mid-fade folds what's on screen into the old one first.

## Files

| File | Role | Edit when |
|---|---|---|
| `params.js` | Every default. | Any control |
| `stones.js` | The plan: every stone, the axes, the cairn, the labels, and each stone's rough outline. | The layout |
| `lunar.js` | Every moonrise in the cycle: bearing, distance, how much is lit, where the Sun is. | The ephemeris |
| `annual.js` | The year's entries (words, months, drawing, colour), the year-round species, each month's larger drawing, and the drawings as SVG paths (line and wash). | What's on the ring |
| `poem.js` | The poem. | The words |
| `precession.js` | The sky for Precession in ecliptic coordinates, the stars north passes, and each century's words. | Which stars are named |
| `swatches.js` | Species and their colours. | The palette |
| `sketch.js` | Layers, the Moon, the ring, the poem, the sky, the swatches, the words, the cross-fade. | The look |

## Accuracy

- **The stones aren't surveyed.** `stones.js` rebuilds the layout from published figures (counts, lengths, spacings and where each row is aimed); the bearings of the rows and each stone's size and set are approximate. A real plan (Ponting's, or Historic Environment Scotland's 1979–88 survey) would replace it.
- **The Moon is real.** `lunar.js` is Meeus's lunar theory cut to its largest terms (about 0.1° and a few hundred km), and his low-precision Sun, at 58.1975° N, 6.7451° W. A rise is when the Moon's top edge clears a flat horizon, with refraction and parallax. The real horizon has hills to the south, which would make the southernmost rises later and a little further south. The search takes about 150 ms when the page loads.
- **The year**: the entries are from Jack's list, in his words, trimmed to fit. "Late" in a month is its last third and "wet months" are November to February.
- **The stars turn round a fixed pole at a steady rate.** In fact the tilt drifts between about 22.1° and 24.5° over 41,000 years and the ecliptic itself moves a little, so far from now north is off by a degree or two. The stars are where they were in 2000; over thousands of years their own motion moves some of them (Vega by about a degree in 12,000 years). The stars and constellation lines come from Atlas Nights' `sky.js`. The words are worked out once per century, at its middle.

## Performance

`frame()` copies the plan layer (with the background in it; two during a switch) and the band's bounding box, then draws the Moon, its trail, the ring, the poem or north: a few hundred calls. The layers are redrawn only when a param, the size or the tab changes. Day counts are strings made once at load, so nothing is built per frame. The poem's letters are drawn once into a strip and copied out with `drawImage`: drawing each with `fillText` (up to about 550 a frame at 2560×1440 @2x) ran at 32 fps. Precession's sky turns every frame, so its stars and lines can't sit in a layer: `rebuild` keeps those within reach of the screen in px from the pole of the ecliptic, and each frame turns them and draws the stars on screen as one path of arcs (about 2,000 at the default field) and the lines as another. Not yet benchmarked: the battery was at 7%.

| Date | Machine | Command | fps |
|---|---|---|---|
| 2026-12-06 | M3, on battery (51%) | `bench.mjs calanais --fixed --size 2560x1440 --dpr 2` | 283–287 (one run 78) |
| 2026-12-07 | M3, on battery (32%) | same, on Stones / Moon / Poem | 688 / 305 / 774 (Stones is now Plan) |
| 2026-12-07 | M3, on battery (18%, low) | same, on Annual / Moonrise, after the drawings and the sightline test | 234 / 178 |
