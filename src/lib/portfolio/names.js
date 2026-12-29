// What goes on a package when no name is given: made from the subtitle, or the
// title. Of "Voice-Coached Workout Timer: HupCast" that is "HupCast".
export function nameFrom(title) {
  let name = ''
  for (const word of title.split(/: /).at(-1).trim().split(/\s+/)) {
    if (name && `${name} ${word}`.length > 18) break
    name = `${name} ${word}`.trim()
  }
  return name.slice(0, 24)
}

// in one line, for a browser tab or a screen reader
export const fullTitle = ({ title, subtitle }) => (subtitle ? `${title}: ${subtitle}` : title)

// The address is made from the name. A project that got a new name is still
// found at its old address, and is sent on from there.
export const MOVED = { 'ballance-checklist': 'site-checklist' }
