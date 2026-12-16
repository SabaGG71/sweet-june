// Sweet June's own brand kit (their designer's, 2026-12-16), cut for the web:
// the logos and drawings without their empty margins, in the colourway each
// place on the site uses, and the three painted textures. Nothing is redrawn
// or recoloured: every file is the kit's own, in one of its seven colours.
// The originals, the two guides included, live in
// media/originals/brand-2026-12-16 (git-ignored).
// node scripts/images/brand.mjs -> public/brand, src/app (icons)
import { mkdirSync } from "node:fs"
import sharp from "sharp"

const SRC = "media/originals/brand-2026-12-16"
const OUT = "public/brand"
mkdirSync(`${OUT}/drawings`, { recursive: true })
mkdirSync(`${OUT}/textures`, { recursive: true })

const trim = async (file, width, pad = 0) => {
  const art = await sharp(`${SRC}/${file}`).trim({ threshold: 4 }).png().toBuffer()
  const m = await sharp(art).metadata()
  const w = Math.min(width, m.width)
  let img = sharp(art).resize({ width: w, kernel: "lanczos3" })
  if (pad) img = sharp(await img.png().toBuffer()).extend({ top: pad, bottom: pad, left: pad, right: pad, background: { r: 0, g: 0, b: 0, alpha: 0 } })
  return img
}
// every mark is one flat colour, so the colour is laid under the whole file and
// only the shape (the alpha) has to be stored
const save = async (img, out) => {
  const { data, info } = await img.ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  let best = 0
  for (let i = 0; i < data.length; i += 4) if (data[i + 3] > data[best + 3]) best = i
  const ink = [data[best], data[best + 1], data[best + 2]]
  for (let i = 0; i < data.length; i += 4) data.set(ink, i)
  const r = await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } })
    .webp({ quality: 90, alphaQuality: 78, effort: 6 })
    .toFile(`${OUT}/${out}.webp`)
  console.log(out.padEnd(58), `${r.width} x ${r.height}`, `${(r.size / 1024).toFixed(1)} KB`)
}

// logos: the guide says the primary one goes most places, centred; the others
// where there is little room
for (const [file, out, width] of [
  ["Espresso_V5.png", "sweet-june-coffee-cart-logo-espresso", 800],
  ["Espresso_Primary.png", "sweet-june-coffee-cart-southern-california-logo-espresso", 1100],
  ["Oat_Primary.png", "sweet-june-coffee-cart-southern-california-logo-oat", 1400],
  ["Espresso_V3.png", "sweet-june-coffee-grounded-in-good-things-logo-espresso", 800],
])
  await save(await trim(file, width, 2), out)

// drawings
for (const [file, out, width] of [
  ["Espresso_cart.png", "coffee-cart-espresso", 900],
  ["Espresso_cheers.png", "cheers-espresso", 780],
  ["Espresso_mug.png", "mug-espresso", 480],
  ["Olive_lamp.png", "lamp-olive", 420],
  ["Espresso_plant.png", "plant-espresso", 600],
])
  await save(await trim(file, width, 2), `drawings/${out}`)

// the oval logo as the guide's agave sticker: olive on an agave oval. The
// oval's own outline says where the agave goes.
{
  const art = await sharp(`${SRC}/Olive_Oval.png`).trim({ threshold: 4 }).resize({ width: 760 }).png().toBuffer()
  const { data, info } = await sharp(art).raw().toBuffer({ resolveWithObject: true })
  const { width: W, height: H } = info
  // everything the empty outside can't reach is inside the oval
  const outside = new Uint8Array(W * H)
  const stack = []
  const push = (x, y) => {
    const i = y * W + x
    if (x < 0 || y < 0 || x >= W || y >= H || outside[i] || data[i * 4 + 3] > 127) return
    outside[i] = 1
    stack.push([x, y])
  }
  for (let x = 0; x < W; x++) for (const y of [0, H - 1]) push(x, y)
  for (let y = 0; y < H; y++) for (const x of [0, W - 1]) push(x, y)
  while (stack.length) {
    const [x, y] = stack.pop()
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) push(x + dx, y + dy)
  }
  const AGAVE = [167, 163, 122]
  const fill = Buffer.alloc(W * H * 4)
  for (let i = 0; i < W * H; i++) fill.set([...AGAVE, outside[i] ? 0 : 255], i * 4)
  const r = await sharp(fill, { raw: { width: W, height: H, channels: 4 } })
    .composite([{ input: art }])
    .webp({ quality: 92, alphaQuality: 90, effort: 6 })
    .toFile(`${OUT}/sweet-june-oval-logo-olive-on-agave.webp`)
  console.log("sweet-june-oval-logo-olive-on-agave".padEnd(58), `${r.width} x ${r.height}`, `${(r.size / 1024).toFixed(1)} KB`)
}

// evens out a picture's opposite edges, so it can repeat with no line where the
// copies meet: what the two sides differ by is shared out over `edge` px
const evenOut = (data, W, H, edge, down = false) => {
  const [long, wide] = down ? [W, H] : [H, W]
  const at = (i, k, c) => (down ? k * W + i : i * W + k) * 3 + c
  const NEAR = 14
  const mean = (k0, k1, i, c) => {
    const [v0, v1] = [Math.max(0, i - NEAR), Math.min(long - 1, i + NEAR)]
    let sum = 0
    for (let v = v0; v <= v1; v++) for (let k = k0; k < k1; k++) sum += data[at(v, k, c)]
    return sum / ((v1 - v0 + 1) * (k1 - k0))
  }
  const strip = Math.max(2, Math.round(edge / 5))
  const shift = new Float32Array(long * 3)
  for (let i = 0; i < long; i++) for (let c = 0; c < 3; c++) shift[i * 3 + c] = (mean(wide - strip, wide, i, c) - mean(0, strip, i, c)) / 2
  for (let i = 0; i < long; i++)
    for (let k = 0; k < edge; k++)
      for (let c = 0; c < 3; c++) {
        const d = (1 - k / edge) * shift[i * 3 + c]
        const [l, r] = [at(i, k, c), at(i, wide - 1 - k, c)]
        data[l] = Math.max(0, Math.min(255, data[l] + d))
        data[r] = Math.max(0, Math.min(255, data[r] - d))
      }
}

// textures. The stripes repeat side to side. The checkerboard comes whole, for
// panels, and as a small tile that repeats both ways, from the middle of one
// square to the middle of a like one, so its joins fall inside plain colour.
{
  const log = (n, r) => console.log(`textures/${n}`.padEnd(58), `${r.width} x ${r.height}`, `${(r.size / 1024).toFixed(1)} KB`)
  const { data, info } = await sharp(`${SRC}/cream-tan-painted-stripes.png`).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  const raw = ({ width, height }) => ({ raw: { width, height, channels: 3 } })
  evenOut(data, info.width, info.height, 50) // 50: the cream before the first tan stripe and after the last
  log("stripes", await sharp(data, raw(info)).webp({ quality: 84, effort: 6 }).toFile(`${OUT}/textures/cream-tan-painted-stripes.webp`))
  log("olive", await sharp(`${SRC}/Winter_Atelier_61.jpg`).resize({ width: 1600 }).webp({ quality: 84, smartSubsample: true, effort: 6 }).toFile(`${OUT}/textures/olive-paint.webp`))
  log("checkerboard", await sharp(`${SRC}/Winter_Atelier_70.jpg`).resize({ width: 1280 }).webp({ quality: 76, effort: 6 }).toFile(`${OUT}/textures/espresso-blush-checkerboard.webp`))
  const cut = await sharp(`${SRC}/Winter_Atelier_70.jpg`).extract({ left: 935, top: 480, width: 1980, height: 3760 }).png().toBuffer()
  const tile = await sharp(cut).resize({ width: 160 }).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  evenOut(tile.data, tile.info.width, tile.info.height, 34)
  evenOut(tile.data, tile.info.width, tile.info.height, 30, true)
  log("checkerboard tile", await sharp(tile.data, raw(tile.info)).webp({ quality: 88, effort: 6 }).toFile(`${OUT}/textures/espresso-blush-checkerboard-tile.webp`))
}

// browser and phone icons. The mug for the small ones, in Oat on Espresso,
// its thin line thickened so it still reads at 16 px; their oval logo on the
// olive paint for a phone's home screen.
{
  const S = 512
  const mug = await sharp(`${SRC}/Oat_mug.png`).trim({ threshold: 4 }).resize({ width: 372, height: 372, fit: "inside" }).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const { width: w, height: h } = mug.info
  const R = 8 // px to add around every line, at 512
  const thick = Buffer.alloc(S * S)
  const [ox, oy] = [Math.round((S - w) / 2), Math.round((S - h) / 2)]
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      if (mug.data[(y * w + x) * 4 + 3] < 110) continue
      for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) if (dx * dx + dy * dy <= R * R) thick[(y + oy + dy) * S + x + ox + dx] = 255
    }
  const oat = await sharp({ create: { width: S, height: S, channels: 3, background: "#e8e1d6" } }).joinChannel(await sharp(thick, { raw: { width: S, height: S, channels: 1 } }).blur(1).png().toBuffer()).png().toBuffer()
  const tile = Buffer.from(`<svg width="${S}" height="${S}"><rect width="${S}" height="${S}" rx="112" fill="#3a1f15"/></svg>`)
  const icon = await sharp(tile).composite([{ input: oat }]).png().toBuffer()
  await sharp(icon).resize(96).png({ compressionLevel: 9 }).toFile("src/app/icon.png")
  const oval = await sharp(`${SRC}/Oat_Oval.png`).trim({ threshold: 4 }).resize({ height: 148 }).png().toBuffer()
  await sharp(`${SRC}/Winter_Atelier_61.jpg`).extract({ left: 400, top: 900, width: 1500, height: 1500 }).resize(180, 180).composite([{ input: oval }]).png({ compressionLevel: 9 }).toFile("src/app/apple-icon.png")
  console.log("icon.png, apple-icon.png")
}

// what a shared link shows (1200 x 630): the primary logo in Oat on the olive
// paint, beside the cup from the guide
{
  const [W, H, L] = [1200, 630, 640]
  const paint = await sharp(`${SRC}/Winter_Atelier_61.jpg`).resize({ width: W }).extract({ left: 0, top: 420, width: W, height: H }).toBuffer()
  const logo = await sharp(`${SRC}/Oat_Primary.png`).trim({ threshold: 4 }).resize({ width: 500 }).png().toBuffer()
  const m = await sharp(logo).metadata()
  const cup = await sharp(`${SRC}/from-the-guide/new-cup.jpeg`).extract({ left: 330, top: 130, width: 900, height: Math.round((900 * H) / (W - L)) > 1070 ? 1012 : Math.round((900 * H) / (W - L)) }).resize({ width: W - L, height: H, fit: "cover" }).toBuffer()
  const r = await sharp(paint)
    .composite([
      { input: cup, left: L, top: 0 },
      { input: logo, left: Math.round((L - m.width) / 2), top: Math.round((H - m.height) / 2) },
    ])
    .jpeg({ quality: 86, mozjpeg: true })
    .toFile(`${OUT}/sweet-june-coffee-cart-southern-california.jpg`)
  console.log("share image".padEnd(58), `${r.width} x ${r.height}`, `${(r.size / 1024).toFixed(1)} KB`)
}
