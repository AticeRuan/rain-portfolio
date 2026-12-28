// "Rain" in the signature's typeface, traced as one stroke that never leaves
// the paper (it goes back over itself where a pen would lift), so that the
// name can come undone into the red line.
// [x, y, width]: 600 to the em, from the left end and the middle of the word.
const R = [
  [123, 105, 17], [132, -10, 18], [138, -150, 18], [143, -300, 18], [145, -361, 18], [145, -361, 18],
  [144, -317, 18], [144, -317, 14], [100, -300, 14], [50, -260, 10], [13, -215, 7], [2, -175, 5], [17, -136, 5], [17, -136, 5],
  [2, -175, 5], [13, -215, 7], [50, -260, 10], [100, -300, 14], [143, -317, 17], [220, -326, 22], [290, -310, 22],
  [340, -265, 20], [362, -195, 20], [348, -120, 16], [310, -45, 11], [255, 8, 8], [200, 32, 7], [162, 35, 8],
  [140, 24, 6], [148, 12, 6], [175, 17, 11], [210, 57, 17], [250, 105, 20], [292, 121, 18], [332, 110, 9], [358, 88, 5],
]
const a = [
  [371, 62, 14], [376, 40, 16], [397, -5, 11], [440, -27, 9], [468, -21, 10], [482, -9, 10], [482, -9, 10],
  [468, -21, 10], [440, -27, 9], [397, -5, 11], [376, 40, 16], [382, 75, 15], [402, 87, 14], [430, 76, 9], [455, 48, 8],
  [465, 20, 6], [459, 7, 6], [449, 22, 7], [446, 55, 9], [456, 80, 11], [478, 85, 13], [505, 72, 9], [528, 42, 8],
]
const i = [[534, 0, 14], [541, -18, 12], [541, -18, 12], [534, 0, 15], [534, 55, 16], [552, 85, 14], [580, 76, 9], [606, 46, 8]]
const n = [
  [613, -5, 15], [614, -28, 14], [614, -28, 14], [613, -5, 16], [611, 50, 14], [614, 82, 12], [635, 40, 10], [660, 0, 9],
  [677, -9, 12], [684, 25, 14], [688, 65, 14], [706, 86, 12], [729, 85, 5],
]
export const dot = [542 / 600, -79 / 600, 32 / 600]
export const NAME = 520

// NAME + 1 points at even distances along it, in ems
export function traceName() {
  const keys = [...R, ...a, ...i, ...n]
  const fine = []
  for (let j = 0; j < keys.length - 1; j++) {
    const [p0, p1, p2, p3] = [keys[j - 1] ?? keys[j], keys[j], keys[j + 1], keys[j + 2] ?? keys[j + 1]]
    for (let k = 0; k < 14; k++) {
      const t = k / 14
      fine.push(
        [0, 1, 2].map(
          (d) => 0.5 * (2 * p1[d] + (p2[d] - p0[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t * t + (3 * p1[d] - p0[d] - 3 * p2[d] + p3[d]) * t ** 3),
        ),
      )
    }
  }
  fine.push(keys.at(-1))
  const far = [0]
  for (let j = 1; j < fine.length; j++) far.push(far[j - 1] + Math.hypot(fine[j][0] - fine[j - 1][0], fine[j][1] - fine[j - 1][1]))
  const points = []
  let j = 0
  for (let q = 0; q <= NAME; q++) {
    const want = (far.at(-1) * q) / NAME
    while (j < fine.length - 2 && far[j + 1] < want) j++
    const t = Math.min(1, (want - far[j]) / (far[j + 1] - far[j] || 1))
    points.push([0, 1, 2].map((d) => (fine[j][d] + (fine[j + 1][d] - fine[j][d]) * t) / 600))
  }
  return points
}
