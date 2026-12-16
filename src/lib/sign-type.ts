// Sets type on the sheet of Sweet June's menu sign, in their photo
// (components/menu-page/sign-words.tsx). The sheet is thought of as flat,
// 800 wide and 1000 high, and every letter is placed on its own: where the
// flat spot lands in the photo, and how the paper stretches and leans there.
// No CSS 3D: Safari drops the perspective of a nested matrix3d, and one
// letter is so small that its own plain matrix is exact to a fraction of a
// pixel, the same in every browser.

/** the photo, as the sign's SVG sees it (2500 x 3333 at 0.4) */
export const PHOTO = { w: 1000, h: 1333.2 }

// flat sheet to photo: the projection through the paper's four corners,
// (429, 19) (2395, 75) (2076, 2050) (713, 2298) in the original
const [A, B, C] = [1.2414439, 0.25418004, 171.60001]
const [D, E, F] = [0.036093232, 1.3646897, 7.5999999]
const [G, H] = [0.00026977439, 0.00049291737]

// capitals' widths in thousandths of an em, read from the font files
const KEYS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ &-"
const WIDTHS = {
  serif: [572, 559, 560, 628, 479, 426, 611, 702, 297, 287, 603, 479, 859, 653, 643, 522, 643, 586, 479, 543, 609, 573, 839, 585, 564, 515, 200, 596, 270],
  sans: [730, 647, 786, 727, 601, 568, 796, 763, 299, 624, 680, 568, 928, 765, 799, 652, 799, 685, 663, 639, 734, 700, 970, 716, 674, 644, 209, 693, 360],
}
export type SignFont = keyof typeof WIDTHS
const advance = (font: SignFont, c: string) => (WIDTHS[font][KEYS.indexOf(c)] ?? 600) / 1000

/** how wide a line runs, in em */
export const lineWidth = (font: SignFont, text: string, track = 0) =>
  [...text.toUpperCase()].reduce((sum, c) => sum + advance(font, c) + track, -track)

export type SignLetter = { c: string; matrix: string }

/** a line centred on the sheet, its baseline at y: one matrix for each letter */
export function setLine(text: string, { y, size, font, track = 0 }: { y: number; size: number; font: SignFont; track?: number }): SignLetter[] {
  let u = 400 - (lineWidth(font, text, track) * size) / 2
  const cap = 0.73 * size
  const out: SignLetter[] = []
  for (const c of text.toUpperCase()) {
    const w = advance(font, c) * size
    if (c !== " ") {
      // the letter's middle, and the paper's stretch and lean right there
      const [cu, cv] = [u + w / 2, y - cap / 2]
      const z = G * cu + H * cv + 1
      const [x0, y0] = [(A * cu + B * cv + C) / z, (D * cu + E * cv + F) / z]
      const [a, b, p, q] = [(A - x0 * G) / z, (D - y0 * G) / z, (B - x0 * H) / z, (E - y0 * H) / z]
      const x = x0 - (a * w) / 2 + (p * cap) / 2
      const top = y0 - (b * w) / 2 + (q * cap) / 2
      out.push({ c, matrix: `matrix(${[a, b, p, q].map((n) => n.toFixed(4)).join(" ")} ${x.toFixed(2)} ${top.toFixed(2)})` })
    }
    u += w + track * size
  }
  return out
}
