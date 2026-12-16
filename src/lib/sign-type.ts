// Sets type on the sheet of Sweet June's menu sign, in their photo
// (components/menu-page/sign-words.tsx). The sheet is thought of as flat,
// 800 wide and 1000 high, and every letter is placed on its own: where the
// flat spot lands in the photo, and how the paper stretches and leans there.
// No CSS 3D: Safari drops the perspective of a nested matrix3d, and one
// letter is so small that its own plain matrix is exact to a fraction of a
// pixel, the same in every browser. The script goes down a word at a time,
// so its letters stay joined.

/** the photo, as the sign's SVG sees it (2500 x 3333 at 0.4) */
export const PHOTO = { w: 1000, h: 1333.2 }

// flat sheet to photo: the projection through the paper's four corners,
// (429, 19) (2395, 75) (2076, 2050) (713, 2298) in the original
const [A, B, C] = [1.2414439, 0.25418004, 171.60001]
const [D, E, F] = [0.036093232, 1.3646897, 7.5999999]
const [G, H] = [0.00026977439, 0.00049291737]

// letters' widths in thousandths of an em, read from the font files, the
// capitals' height, and the display face's kerning for the pairs on the sign
// (the script's word space is drawn closer than the font's own)
const KEYS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz &-"
const FONTS = {
  display: {
    cap: 0.7,
    widths: [483, 472, 679, 540, 396, 386, 698, 505, 180, 343, 473, 361, 588, 430, 754, 439, 754, 473, 457, 442, 413, 469, 697, 478, 449, 415, 483, 520, 556, 520, 561, 333, 520, 541, 170, 174, 459, 180, 846, 541, 597, 520, 520, 408, 454, 355, 541, 445, 655, 425, 443, 401, 250, 498, 307],
    kern: { Sw: -30, we: -30, fe: -70, tt: -20, te: -20, os: -20, Ca: -10, cc: -20, co: -20, ba: -10, Te: -70, ea: -10, tc: -20, re: -20, ew: -30, ra: -40, aw: -30, Va: -70, ey: -30, rd: -20, av: -30, ve: -30 } as Record<string, number>,
  },
  sans: {
    cap: 0.66,
    widths: [665, 662, 684, 720, 636, 611, 724, 736, 303, 582, 667, 599, 871, 736, 745, 627, 745, 672, 642, 619, 709, 659, 972, 620, 597, 631, 570, 627, 562, 627, 578, 400, 540, 619, 274, 274, 583, 312, 949, 619, 600, 627, 627, 414, 529, 424, 618, 532, 855, 550, 530, 529, 325, 630, 515],
    kern: {} as Record<string, number>,
  },
  script: {
    cap: 0.6,
    widths: [1370, 1265, 977, 1393, 984, 1134, 1278, 1339, 991, 1243, 1243, 1162, 1530, 1318, 1107, 1359, 1073, 1318, 1141, 957, 1134, 971, 1509, 1373, 1168, 746, 867, 547, 615, 841, 723, 258, 713, 549, 334, 189, 507, 381, 784, 607, 733, 507, 507, 436, 708, 328, 482, 636, 902, 707, 594, 543, 230, 917, 683],
    kern: {} as Record<string, number>,
  },
}
export type SignFont = keyof typeof FONTS
const advance = (font: SignFont, c: string, next = "") =>
  ((FONTS[font].widths[KEYS.indexOf(c)] ?? 600) + (FONTS[font].kern[c + next] ?? 0)) / 1000

/** how wide a line runs, in em */
export const lineWidth = (font: SignFont, text: string) =>
  [...text].reduce((sum, c, i) => sum + advance(font, c, text[i + 1]), 0)

export type SignLetter = { c: string; matrix: string }

/** a line centred on the sheet, its baseline at y: one matrix for each letter (each word in script) */
export function setLine(text: string, { y, size, font }: { y: number; size: number; font: SignFont }): SignLetter[] {
  let u = 400 - (lineWidth(font, text) * size) / 2
  const cap = FONTS[font].cap * size
  const out: SignLetter[] = []
  const pieces = font === "script" ? text.split(/( )/) : [...text]
  pieces.forEach((c, i) => {
    const w = (font === "script" ? lineWidth(font, c) : advance(font, c, pieces[i + 1])) * size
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
    u += w
  })
  return out
}
