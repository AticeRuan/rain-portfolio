# The Coffee Table (contact page)

`drafts_coffee.py` holds the flat drafts, `paint_coffee.py` paints them with the
List-to-Share brush program into `public/paint/coffee/`:

```bash
python tools/coffee-painting/paint_coffee.py --program ../list-to-share/tools/painting [names...]
```

The page is `src/components/coffee/`. Everything is placed in one unit, `--u`:
1440 x 860 of them on a wide screen, 390 x 794 on an upright one, where the
composition is its own. The numbers are in `coffee.css`, `unit.js` and
`room/signs.css`: change all three (the Room's table lands on the page's table
through `unit.js`).

One screen, never a scroll bar (Rain, 2026-12-29): the whole picture shrinks to
fit the window. Low windows have places of their own at the end of the wide and
upright parts of `coffee.css`. While a phone's keyboard is up, `useWriting.js`
lifts the letter so that the fields and the seal stay above it; on very small
screens the seal is whole once the email field is reached.

The letter stands on the right and the sheep's portrait hangs on the left, in the
window's light as in the Room (Rain, 2026-12-29). `lightPlace` in
`coffeeTable.jsx` goes by the portrait's place: move them together.

Approved by Rain on 2026-12-28: the letter (the form, with its same two
fields) comes up out of an envelope, the wax seal is Send, and sending folds,
seals and posts it. The sheep hangs in a
frame and its words reach out of it; it does not sit in the chair. The kiwi sits
on the right of the letter on every screen and cannot fly after it.
Both drawings are Rain's marked files with the motion they always had.

Tea for two (`teaThings.jsx`), asked for by Rain on 2026-12-28: the cups and the
pot are the drafts of the kitchen's last scene, imported from
`kitchen-painting/drafts_kitchen.py`, so a change there needs a repaint here. The
cups are painted empty; the tea is a layer that rises, with a milky one over it.
While the letter is there, on a wide screen both cups and the jug stand beside it
and the pot peeks out from behind it; on a phone only the visitor's cup and the
jug are in front. What is moved stays off the envelope. Once the letter has gone, all of
it can be dragged (or moved with the arrow keys) over the whole table. A tap on the pot or the jug serves the cup that
was moved last, then they take turns. The steam never stops.

The letter is kept in the site's own MongoDB, in the collection `letters`, through
`/api/letter` (`src/lib/letters/`, tests: `npm run test:letters`). If it is not
kept it comes back out of the envelope with a line that says so. The endpoint
takes letters only from the site's own page, 5 an hour from one visitor and 100 a
day in all. `forwarded: null` marks letters that have not been emailed to Rain;
nothing emails them yet.
