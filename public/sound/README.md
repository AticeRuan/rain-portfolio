# Kitchen sound assets

- `rains-ukulele-strumming.mp3`: Rain's Ukulele Strumming, strumming by Rain Ruan. All rights reserved in this recording.
- `brainstorming.mp3`: Brainstorming, strumming by Rain Ruan. All rights reserved in this recording. It takes the other's place once every doodle has been collected (`setMusic` in `kitchen/sound.js`).
- `kitchen-pencil.mp3`, `kitchen-peel.mp3`, `kitchen-pop.mp3`, `kitchen-sprinkle.mp3`, `kitchen-motor.mp3`, `kitchen-soup-1.5s.mp3`: newly generated short sound effects, edited for this site.
- `steam-whoosh.mp3` (between two scenes) and `tea-pour.mp3` (the closing scene): computed by `tools/kitchen-sounds/make.py new`, no recordings or samples.
- `page-*.mp3` (coming into each page, and what is touched there): computed by `tools/page-sounds/make.py`, no recordings or samples.
- The older files remain as legacy generated assets. The pasta landing retains `plop.mp3`. The old closing ukulele and steam sound are no longer loaded or played.

The `kitchen-` assets are not outputs of `tools/kitchen-sounds/make.py`. Do not replace the recording with synthesised music or strip its metadata.
