// Pure timeline helpers. Every value on the stage is worked out from the
// scroll position alone, so the story pauses and runs backwards by itself.
export const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n))
export const range = (t, a, b) => clamp((t - a) / (b - a))
export const smooth = (n) => n * n * (3 - 2 * n)
export const ease = (t, a, b) => smooth(range(t, a, b))
export const mix = (a, b, k) => a + (b - a) * k
// up between a and b, down again between c and d
export const pulse = (t, a, b, c, d) => ease(t, a, b) * (1 - ease(t, c, d))
// a ball's path: straight across, up and over
export const arc = (k, from, to, lift) => [
  mix(from[0], to[0], k),
  mix(from[1], to[1], k) - Math.sin(Math.PI * k) * lift,
]
