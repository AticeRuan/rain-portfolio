# Recipe Book (the resume page)

`drafts_recipe.py` holds the flat drafts, `paint_recipe.py` paints them with the
List-to-Share brush program into `public/paint/recipe/`:

```bash
python paint_recipe.py --program ../../../List-to-Share/tools/painting [names...]
```

The closed book is the Room's own draft turned upright, so both are one drawing.
Its picture (soft technology signs) and Rain's word "Raincipe" are `COVER_ART` in
`room-painting/drafts_room.py`: after a change, paint both `cover` here and the Room's
`recipe` (`paint_room.py --scale 2 recipe`), so the cover does not jump on the way in.
The rest is new, neutral art, not Rain's own illustrations.

- `src/lib/resume/content.js` has the words, shared with the PDF.
  `src/lib/resume/pages.js` lays them out: 8 pages for an open book, 10 for a phone.
- `src/components/recipe/place.js` says where the book hangs, closed and open.
  It also keeps room for the buttons to the bench and the coffee table.
  `room/scenes.js` reads the closed place, so the Room's camera ends there.
- `src/components/recipe/recipeBook.jsx` opens the book and turns the pages
  (wheel, arrows, tabs, swipe). A page too long for a small screen scrolls first.

`npm run test:resume` checks the words, the page numbers and the landing.
