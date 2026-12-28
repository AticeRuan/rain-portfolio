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

Both directions use the independent room camera and a live-home
scale/opacity handoff, not the browser View Transition API. Reduced
motion skips animation. Back to Kitchen retains the scroll position;
choosing the bench returns to the opening scene.

## Review pass: steam handoff

The same three painted smoke sprites used in the kitchen's closing
scene rise over the live page and room layers. A separately animated
translucent white wash eases the crossfade. The 1.25s camera movement
and 1.05s page handoff overlap by 200ms, for about 2.1s in either
direction. Reduced motion bypasses both zoom and steam.
