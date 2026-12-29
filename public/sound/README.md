# Kitchen sound assets

- `rains-ukulele-strumming.mp3`: Rain's Ukulele Strumming, strumming by Rain Ruan. All rights reserved in this recording.
- `brainstorming.mp3`: Brainstorming, strumming by Rain Ruan. All rights reserved in this recording. It takes the other's place once every doodle has been collected (`setMusic` in `kitchen/sound.js`).
- `kitchen-pencil.mp3`, `kitchen-peel.mp3`, `kitchen-pop.mp3`, `kitchen-sprinkle.mp3`, `kitchen-motor.mp3`, `kitchen-soup-1.5s.mp3`: newly generated short sound effects, edited for this site.
- `steam-whoosh.mp3` (between two scenes): computed by `tools/kitchen-sounds/make.py new`, no recordings or samples.
- `tea-pour.mp3` (the closing scene), `page-tea.mp3` and `page-milk.mp3`: parts of two recordings of real pouring, in the public domain (CC0 1.0), `tools/page-sounds/pour-into-cup-cc0.mp3` and `water-pour-cc0.mp3`. They come from OpenGameArt by way of the npm package `game-sound-effects` 0.2.6 (`opengameart/pour-2` and `water_flow-2`), which does not name their authors. Cut, softened and given the echo of a cup by `tools/page-sounds/make.py`.
- `page-collect.mp3` (a doodle slips into the bag): the cloth in it is a recording by Kenney (kenney.nl), also CC0 1.0, `tools/page-sounds/cloth-cc0.mp3` (`rpg-audio/cloth2` in the same package); the pop and the pat are computed.
- The other `page-*.mp3` (coming into each page, and what is touched there): computed by `tools/page-sounds/make.py`, no recordings or samples.
- The older files remain as legacy generated assets. The pasta landing retains `plop.mp3`. The old closing ukulele and steam sound are no longer loaded or played.

The `kitchen-` assets are not outputs of `tools/kitchen-sounds/make.py`. Do not replace the recording with synthesised music or strip its metadata.
