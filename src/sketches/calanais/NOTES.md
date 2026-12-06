# Calanais

The stones of Calanais I on Lewis in plan, white on black, after Hans Dieter Schaal's drawings: each stone a rough slab with a hatched shadow, the cairn's kerb dotted, dashed axes along the avenue and the rows. The bar at the bottom (the kit's `picker.js`, an `onPage` param) picks what the stones are mapped against. Canvas 2D. It's meant to sketch the idea, so it stays sparse.

- **Moon**: every moonrise from the major standstill of January 2025 to the next, 6,798 days later (one turn of the Moon's nodes, about 18.6 years), about 6,570 rises. Each one is drawn at its real bearing from the stones, further out the further away the Moon is (Perigee and Apogee radius; swap them to turn it round), a little bigger when it's near, lit as it was that night with its lit side towards the Sun. The band of dots is every rise in the cycle: the Moon only ever rises in the east, so the band is a crescent on that side, wide at a major standstill (25° to 156° from north) and narrow at a minor one (54° to 127°). Between rises the Moon runs on a Catmull-Rom curve through its neighbouring rises at an even pace, so it never stops, and drops a dot at each rise it passes (Trail). The corner counts the day of the cycle.
- **Annual**: the year on Lewis as a ring of small fine-pen drawings, January at the top and running clockwise, each spread from its date until neighbours are Spacing apart. Each brightens in its season. The corner shows the month and the words of the last drawing the hand passed.

Switching cross-fades on real time, so it works while paused.

## Files

| File | Role | Edit when |
|---|---|---|
| `params.js` | Every default. | Any control |
| `stones.js` | The plan: every stone, the axes, the cairn, and each stone's rough outline. | The layout |
| `lunar.js` | Every moonrise in the cycle: bearing, distance, how much is lit, where the Sun is. | The ephemeris |
| `annual.js` | The year's entries (words, months, drawing) and the drawings as SVG paths. | What's on the ring |
| `sketch.js` | Layers, the Moon, the ring, the words, the cross-fade. | The look |

## Accuracy

- **The stones aren't surveyed.** `stones.js` rebuilds the layout from published figures (counts, lengths, spacings and where each row is aimed); the bearings of the rows and each stone's size and set are approximate. A real plan (Ponting's, or Historic Environment Scotland's 1979–88 survey) would replace it.
- **The Moon is real.** `lunar.js` is Meeus's lunar theory cut to its largest terms (about 0.1° and a few hundred km), and his low-precision Sun, at 58.1975° N, 6.7451° W. A rise is when the Moon's top edge clears a flat horizon, with refraction and parallax. The real horizon has hills to the south, which would make the southernmost rises later and a little further south. The search takes about 150 ms when the page loads.
- **The year**: the entries are from Jack's list, in his words, trimmed to fit. "Late" in a month is its last third and "wet months" are November to February. The year-round species aren't on the ring.

## Performance

`frame()` copies the plan layer (with the background in it) and the band's bounding box, then draws the Moon, its trail and the ring: a few hundred path calls. Both layers are redrawn only when a param or the size changes. Day counts are strings made once at load, so nothing is built per frame.

| Date | Machine | Command | fps |
|---|---|---|---|
| 2026-12-06 | M3, on battery (51%) | `bench.mjs calanais --fixed --size 2560x1440 --dpr 2` | 283–287 (one run 78) |
