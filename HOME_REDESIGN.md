# Kitchen home: approved direction and implementation

Development branch: feature/kitchen-home. Preview only, no production merge before Rain's approval.

- Preserve the original Developer / Designer / Rain Ruan opening and its scroll transforms, desk, existing fonts, gouache wall and palette. Do not add a slogan.
- A quiet kitchen counter is the setting, not a kitchen simulation. Paintings remain the visual stars; do not add or publish unmarked source artwork.
- One vertical document scroll controls a reversible horizontal introduction (work, mother of two, cooking, plants, playing ukulele/guitar/piano and songwriting, photography, travel). A red hand-drawn line connects the shots.
- Simplicity: one line gathers into a knot, acquires golden pasta texture, untangles into one long strand, then winds into a raised nest in a plate. Not several parallel strands or a flat coil.
- Purpose: technology jars have named labels; selected jar is only "The right tool for the job." It seasons the pasta; title precedes the short explanatory sentence.
- Automation: soup, repetitive spoon stirring, simple automatic stirring mechanism takes over. Title precedes the short explanation.
- Latest three projects dynamically sorted by createdAt from existing read-only API. Place after automation, before the finale. Link to Portfolio. No invented projects or media autoplay.
- Curiosity: a pot of imagination, abstract ingredients, lid closes and opens, smoke fills the screen and disperses into the original Let's Talk scene (moved from Portfolio).
- Keep the original Let's Talk title, artwork, lanes and rotating ring, contact link and existing footer. Preserve accessibility, responsive sizes and reduced-motion fallback.
- No additional dependencies. CSS, SVG, native scroll progress, existing React and Framer Motion opening.

Future scope (not redesigned this round): Portfolio = pantry; CV = recipe book; Contact = tea; Social links = fridge. Keep their current functionality and designs until separately approved.

## Review
Inspect desktop, phone, tablet and short window. Review pasta nest, pacing, visual consistency and smoke transition in particular. Latest projects require the existing database or the supplied test fixtures.

## Local validation (28 Dec 2026)
- Production build and lint/type checking passed using a dummy local MongoDB URI; no data was written.
- Chromium at 1440×900, 390×844, 820×1180 and 1280×600: scroll progress, single horizontal extent, three newest projects from intercepted fixture data, closing link and reduced-motion fallback checked. No uncaught browser page errors.
- No dependency changes; production-dependency npm audit returned zero vulnerabilities.
- The real API and live images must be checked in Vercel Preview. The watercolour-like SVG food, masks and scene-to-scene pacing are a first visual iteration pending Rain's review.
