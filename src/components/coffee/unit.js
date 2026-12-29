// The coffee table's painting in a window of W x H px: the size of one of its
// units, and how much of its top is cut off on a low upright screen. The same
// as in coffee.css and room/signs.css: change all three.
export function coffeeUnit(W, H) {
  if (W / H >= 0.95) return { tall: false, cut: 0, u: Math.min(W / 1440, H / 860) }
  const cut = W / H >= 0.52 && H <= 760 ? 110 : 0
  return { tall: true, cut, u: Math.min(W / 390, H / (794 - cut)) }
}
