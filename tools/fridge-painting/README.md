# The Fridge page

Layers for `/fridge` (social links, `src/components/fridge`), painted by the same
List-to-Share brush program as the room.

```bash
python tools/fridge-painting/paint_fridge.py --program ../List-to-Share/tools/painting [names]
```

Needs `fonttools` and `brotli` besides the program's own requirements: the
letter magnets are cut from the site's title font.

- `fridge-wide`, `fridge-tall`: the closed fridge from close by, for wide and tall screens
- `a-*`, `fruit-*`: the links, papers under magnets. GitHub hangs from Rain's
  watermelon and Medium from Rain's drink (`public/paint/rain`, watermarked)
- `letter-0` to `letter-10`: STICK AROUND
- `fridge-room`: written to `public/paint/room/fridge.webp`: the room's fridge with
  the same notes and tea towel, but plain magnets (no drawing of Rain's in the room).
  It replaces the one from `tools/room-painting`: do not repaint that one over it.

Where things hang, the links and what the drawings say are in `fridgeLayout.js`,
which also tells the room's camera where the page's fridge starts. The three
sounds are made by `tools/fridge-sounds/make.py` and follow the menu's speaker.
