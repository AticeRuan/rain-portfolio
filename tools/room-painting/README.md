# Explore the Room

The room is a preview phase layered 2.5D scene, not a composite illustration.
The furniture drafts are drawn in code and painted by the **same** original
List-to-Share brush program used for the kitchen story. The optional Cairo
renderer replaces only SVG rasterisation, not the brush program.

```bash
python tools/room-painting/paint_room.py --program ../List-to-Share/tools/painting --scale 1.5
# On machines without Chromium, install CairoSVG and add --cairo.
```

Do not put original artwork into the room until Rain approves the placement.
No artwork from the unmarked kit is used here. The neutral props, painted
laptop and pots are already part of the existing site. Recipe hangs from the
wall, and the fridge is closed. The coffee table has only the tea in the
overview. The room has no text labels or functional page content.

The scene uses two compositions in `src/components/room/roomLayout.js` and
shared furniture assets. Camera transforms differ by layer depth. The top
Explore the Room button is intentionally separate from the existing menus.
The /#room hash is linkable; the homepage stays mounted, retains scroll and
restores sound settings when exiting. Other furniture can be inspected by
zooming; page content and cross-route transitions are not implemented yet.

## Review pass: screen fill and shared bench

The viewport expands the wall and floor painting separately around the
original compositions, leaving furniture and prop proportions intact.
The bench was repainted wider with a central hob. The overview now
contains only two ordinary neutral potted cacti, the cookware and laptop.
The cacti are new paint-engine assets and are not Rain's personal art.
No personal illustrations, camera, paint tubes or brush jar appear in the
room. The original homepage art and scroll story remain unchanged, and
the opening counter again reaches both screen edges.

Back to Kitchen retains the scroll position; choosing the bench returns to
the opening scene. Reduced motion skips every animation.

## Fourth pass: one rule for every change of scene

`steam.js` and `enter`/`leave` in `roomExplorer.jsx`:

1. **0 to 0.6s** The kitchen stands still when it is left. The room, when it is
   left, zooms in on the bench, whose counter grows downwards to the low place
   it has on the home page (or further towards the piece in front)
   while the steam spreads. Painted steam pours out of
   the pot (or, with no pot on the screen, from low in the middle) and covers
   the whole screen; a white wash behind it closes the last chinks. The room is
   already in the page, unseen, so its pictures are ready.
2. **The swap** happens only once everything is covered.
3. **0.6 to 1.5s** The steam thins out, the middle first, while the camera of
   the *new* scene moves: out from the bench on the way into the room, closer
   on the way into the kitchen.

Times are in `roomMotion` in `roomLayout.js`. A future scene can use the same
steps: `raiseSteam(point)`, `await covered`, swap, `clear()`, `remove()`.
The home page comes closer by growing from the middle of its bottom edge.
Its wall does not move, and `data-arriving` lets the counters run on past
both sides meanwhile, so no edge shows.

**Focusing furniture** (`pose`, `timing`): the target grows in the middle,
everything else is carried out of view in the direction it stands from the
target, worked out from the layout in use. Nearer pieces are quicker. The way
back is the same in reverse. Only the rug stays with the coffee table.

**Screen height:** the composition fits `100svh`, the part no browser bar can
cover. The overlay is taller than `100lvh` and its floor runs on below, so bars
that slide away uncover painted floor and nothing jumps. The wall and floor are
enlarged evenly from the line where they meet, never stretched.

**Window light** (`roomLight.js`): the kitchen's own light (`melt` in
`kitchen/light.js`), with only window pictures, driven by the clock: 50s from
one to the next, while its lean, place and strength drift at other paces. It
runs on the page's clock, so entering the room does not restart it. The beam
that used to be painted on the wall is gone from the drafts.

The fridge's magnets are on the upper door.

`npm run test:room` checks the layout, the focus moves, the steam's cover and
the pace of the light.
