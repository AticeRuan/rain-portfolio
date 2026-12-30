# Doodles and the bag

- `src/components/doodles/doodles.js`: the list. The total in the bar is its length.
- A doodle in a scene is `<Doodle id="...">` around its drawing. The bubble, the Collect button, the bag, the bar and the album all live in `doodleBag.jsx`, mounted once in the layout.
- What a visitor has collected is kept in their own browser (`localStorage`, `rain-doodles`). Nothing is sent anywhere.
- The bag, a drawstring pouch (a shopping bag looked like a shop), appears with the first doodle collected and turns red with the last one.
- `paint_bag.py` paints the four bag pictures in `public/paint/doodles/`.
- `paint_confetti.py` computes the watercolour confetti (`confetti.webp`) that `confetti.jsx` throws, together with the chime, when the last doodle is in the bag.
- `hints.js`: once in a while a doodle that is not in the bag yet jumps out of the painting for half a second, like a sticker, and back in, so that visitors notice it. One at a time, and none with reduced motion.
- Rain's drawings: only the marked versions belong in this repository.
- `make_stickers.py` cuts the stickers in the bag's pop-up out of the same marked drawings. Run it again after adding a doodle.
- In the recipe book a drawing goes on the first page of its chapter that has room, or on a page of its own (`lib/resume/pages.js`).
