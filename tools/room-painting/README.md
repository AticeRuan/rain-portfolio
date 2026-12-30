# Explore the Kitchen (the room)

Visitors see it as "Explore the Kitchen"; in the code it is the room, and its
address is /#menu (an old /#room link still opens it).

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
overview. Each piece that leads somewhere carries the
page's name, painted in a deeper tone of its own colour; the recipe book, too small
for that, has a word and a looping arrow on the wall. It lights up under a pointer
and when chosen (`words` and `pointer` in roomPicture.jsx).

The scene uses two compositions in `src/components/room/roomLayout.js` and
shared furniture assets. Camera transforms differ by layer depth. The /#menu hash is linkable; the homepage stays mounted, retains scroll and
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

Escape and the browser's Back retain the scroll position; choosing the bench
or Rain's name returns to the opening scene. Reduced motion skips every animation.

## Fourth pass: one rule for every change of scene

`steam.js` and `enter`/`leave` in `roomExplorer.jsx`:

**Leaving the kitchen** it stands still while painted steam pours out of the
pot and covers the whole screen. **Leaving the room** the camera closes in
first (`lead`, 0.35s), the other furniture going out of focus, then the steam
comes; the zoom is one move and does not stop until everything is covered.

Behind the steam the scenes are swapped (the next one is already in the page,
or awaited), then it thins out, the middle first, while the *new* scene's
camera moves: out into the room, closer into anything else. A white wash
behind the steam closes its last chinks. Times are in `roomMotion`.

**They join up.** The room's camera ends with the chosen piece exactly where
its page has it, and starts from there on the way back. For the kitchen that is
the front edge of the home page's counter, measured when needed. The others are
in `scenes.js`.

### Connecting a page to its piece

1. In `scenes.js` give the piece its `href`, and say where the page shows it
   (`wide` and `tall`). While `href` is null, choosing the piece only brings it
   closer. `art` lists the page's first pictures, for the room to load ahead,
   by the same addresses the page uses. `steam` sets where the steam comes out; what stays in view beside
   the piece is `together` in `roomLayout.js`.
2. On the page put `data-scene-grow` on whatever should come closer as the
   steam lifts, the piece above all. It starts at `GROW` (0.8) about the place
   given in step 1. Leave it off the wall and the floor, or edges show. An
   element that already animates its own `scale` needs a wrapper.
3. Give the page its place in `signs.css` (`data-at`): where each button to
   another place stands, for wide and for tall screens. Add
   `<RoomDoor from="fridge" />`, the button to the whole kitchen. The steam
   comes from an element marked `data-steam-from`, if there is one.

`TransitionProvider` takes over the steam. Reached any other way, such as the
first page of a visit, the page starts under the same smoke, which lifts by itself
(`openingSmoke.jsx`), the same on every page. Reduced motion simply goes
from page to page.

The home page comes closer by growing from the middle of its bottom edge.
Its wall does not move, and `data-arriving` lets the counters run on past
both sides meanwhile, so no edge shows.

### The buttons between the places

They replace the menu. `Signs` (`signs.jsx`, put on every page by
`TransitionProvider`) shows a paper bubble for each other place, with a small tail that points
to where it stands in the room
(`wayTo` in `roomLayout.js`). `.room-entry` is a disc without a tail for the
whole kitchen: at the left of the row on a wide screen, outside the
thread that is wound round the four (Rain's wish; `loopOfThread.jsx`, at home it
is taken up while the name comes undone, told by `kitchen/undone.js`: its top first, then the discs slip
out, then the rest, and the other way round on the way back), larger and in the bottom
right corner on a phone. Back to top (home page) is
bottom left. Names stand under them only on
screens from 1900px wide. Under the pointer or for the keyboard a bubble says
what the page is (`pages` in `signs.jsx`); on a phone only screen readers get
both. One disc after another wriggles; they rest while somebody
writes, and with reduced motion. The GitHub, LinkedIn, Medium and email links
that were in the menu are on the fridge.

They stand in one line, always in the same order (Rain's wish; the tails show the
way, so the places need not). On a wide screen that is a row at the top, at the
same place on every page. On a phone it is
the bar, between the logo and the speaker, again on every page; the doodles'
pouch hangs under the speaker there, and the way to the whole kitchen stays low
at the right, off the corner. On the home page, once the story begins, the row
draws back half over the top edge, half see-through, and a disc comes out for a
pointer, the keyboard or a first tap; on a computer a puff of smoke comes from
one of them now and then (`data-aside`, `data-out` in `signs.jsx`). On the other
pages they never hide or fade (Rain's wish), except while a phone's keyboard is
up. The middle of the right edge is left to the story's own dots.

`turnTo(router, to, disc)` in `journey.js` is what a press does: the furniture
slides the opposite way of the bubble's tail while the wall and floor stand still, steam comes out
of the disc and covers it all, and the next scene's furniture slides in from
the side the tail points to. What slides is `data-scene-grow`, plus `data-scene-slide` for what
should not grow (a title, say). Rain's rule: only these discs go straight from
scene to scene. "View all projects" and "Email me" pass through the whole
kitchen (`throughRoom`), so that visitors find out about it.

The pictures are made by `tools/signs-painting/make_signs.py` from the room's
own furniture, on honey paper for yellow pages and on mint for the fridge.

**Focusing furniture** (`pose`, `timing`): the target grows in the middle,
everything else is carried out of view in the direction it stands from the
target, worked out from the layout in use. Nearer pieces are quicker. The way
back is the same in reverse. Only the rug stays with the coffee table.

**Screen height:** the composition fits `100svh`, the part no browser bar can
cover. The overlay is taller than `100lvh` and its floor runs on below, so bars
that slide away uncover painted floor and nothing jumps. The wall and floor are
enlarged evenly from the line where they meet, never stretched.

**On the floor:** what stands against the wall has its feet a little below the
line where wall and floor meet (`ground`), or it looks hung on the wall. The
framed painting is the room's own abstract portrait, a head and a body with no face, not one of Rain's pictures; its frame has the proportions of the sheep's on the Coffee Table page. There is no window; its light stays.

**Window light** (`roomLight.js`): the kitchen's own light and shapes
(`kitchen/light.js`), driven by a clock instead of scrolling: 14s of rest and 8s
of change for each. The clock stands still while the camera moves and goes on
from there on the next visit. The same light falls over what hangs on the wall
(`onWall` in `roomPicture.jsx`): a copy at the same place, masked by the piece's
own picture, that moves with it and takes no clicks.
`wallLight.jsx` is the light of every wall but the home page's. The window fills
the box it is given; the drawn shapes keep their proportions in a square at
`spot`. Where a wall has no room for them (the Recipe Book, the
Fridge) `spot={null}` keeps it a window.

The fridge's magnets are on the upper door.

`npm run test:room` checks the layout, the focus moves, the steam's cover and
the pace of the light.

## A phone's own bars, and the name at the top left

- `src/components/room/edges.jsx`: Safari (iOS 26 on) colours the areas behind its bars from a fixed strip at each edge, else from the root's background colour. A new scene needs its two colours there. The root's colour is in `globals.css`.
- `src/components/room/beginning.js`: Rain's name leads to the very beginning. The home page's story is made anew and the music starts over (`startOver` in `journey.js`).
- The rising bubbles (`raindrop.jsx`) are on the home page only.
- The light on every wall changes by itself with time (`roomLight.js`, `wallLight.jsx`): the drawn shapes in turn where a wall has room, else the window's light, which wanders, leans and pales. It stands still with reduced motion. A page with this light needs a wall painting without the window (`paint/kitchen/wall.webp`).
