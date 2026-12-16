// The street map in the brand's colours: cream land, hazelnut lettering, and
// Marine water, found by its blue. The map draws each tile to a canvas and
// its pixels are looked up here. An SVG filter over the map did this until
// 2026-12-16: with it Safari's engine left the map blank on every screen that
// packs two pixels into one, so on every iPhone and Mac.

// what each grey becomes, from black to white in ten even steps
const LAND = [
  [0.55, 0.64, 0.73, 0.81, 0.865, 0.9, 0.925, 0.945, 0.96, 0.975, 0.992],
  [0.46, 0.56, 0.66, 0.755, 0.82, 0.865, 0.895, 0.92, 0.938, 0.955, 0.98],
  [0.38, 0.48, 0.585, 0.685, 0.755, 0.805, 0.84, 0.87, 0.893, 0.918, 0.955],
]
const WATER = [197, 203, 199] // #c5cbc7

const [landR, landG, landB] = LAND.map((steps) =>
  Uint8ClampedArray.from({ length: 256 }, (_, grey) => {
    const at = (grey / 255) * 10
    const k = Math.min(9, Math.floor(at))
    return (steps[k] + (steps[k + 1] - steps[k]) * (at - k)) * 255
  }),
)

/** recolours a tile's pixels (RGBA) in place */
export function toneMap(px: Uint8ClampedArray) {
  for (let i = 0; i < px.length; i += 4) {
    const [r, g, b] = [px[i], px[i + 1], px[i + 2]]
    const grey = Math.round(0.2126 * r + 0.7152 * g + 0.0722 * b)
    const wet = Math.min(1, Math.max(0, (9 * (b - r)) / 255 - 0.12))
    px[i] = landR[grey] + (WATER[0] - landR[grey]) * wet
    px[i + 1] = landG[grey] + (WATER[1] - landG[grey]) * wet
    px[i + 2] = landB[grey] + (WATER[2] - landB[grey]) * wet
  }
}
