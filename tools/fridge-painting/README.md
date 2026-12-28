# The Fridge page (design draft)

Layers for the Fridge (social links) scene, painted by the same List-to-Share
brush program as the room. Nothing in the site uses them yet.

```bash
python tools/fridge-painting/paint_fridge.py --program ../List-to-Share/tools/painting [names]
```

Needs `fonttools` and `brotli` besides the program's own requirements: the
letter magnets are cut from the site's title font.

- `fridge-wide`, `fridge-tall`: the closed fridge from close by, for wide and tall screens
- `a-*`, `fruit-*`: the links, papers under magnets. GitHub hangs from Rain's
  watermelon and Medium from Rain's drink (`public/paint/rain`, watermarked)
- `letter-0` to `letter-10`: STICK AROUND
- `fridge-room`: the room's fridge wearing the same magnets and tea towel, so that both views agree
