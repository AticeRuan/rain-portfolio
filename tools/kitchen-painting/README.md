# Kitchen paintings

Every layer in `public/paint/kitchen/` except the two walls is drawn here as a
flat SVG draft and then painted by the original gouache program in
[AticeRuan/List-to-Share](https://github.com/AticeRuan/List-to-Share)
(`tools/painting`): real strokes placed along the shapes, not a noise filter.
That program is imported from its own folder, unchanged.

| File | What it holds |
| --- | --- |
| `drafts_kitchen.py` | the drafts, in the site's palette, one per moving layer |
| `nest.mjs` | the draft of the plated pasta, from the same strand as `noodle.js` |
| `trace_letters.py` | traces the title font into brush strokes for `strokes.js` |
| `paint.py` | renders the drafts, paints them, writes the WebP files |

```bash
pip install -r ../../../List-to-Share/tools/painting/requirements.txt
python paint.py --program ../../../List-to-Share/tools/painting          # all
python paint.py --program ../../../List-to-Share/tools/painting jug lid  # some
```

Set `CHROMIUM` to a browser if Playwright has none of its own. When a draft
changes size, change it in `src/components/kitchen/sizes.js` too. `wall.webp`
and `wallm.webp` are the site's own wall painted again without the window light,
which is now a separate moving layer.
