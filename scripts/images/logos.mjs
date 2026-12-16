// The client logos from the old homepage's "Trusted by wonderful Companies"
// band, turned into one-colour marks so the strip reads as one calm line.
// Originals (as the old site served them) live in media/logos, git-ignored.
// node scripts/images/logos.mjs -> public/logos/clients/<name>.png + logos.json
import { mkdirSync, writeFileSync } from "node:fs"
import sharp from "sharp"

const SRC = "media/logos"
const OUT = "public/logos/clients"
const INK = [56, 54, 41] // olive, for the marine panel

// order = the old site's order
export const LOGOS = [
  { name: "RYZE Mushroom Coffee", src: "ryze.jpg", out: "ryze", mode: "light", crop: [0, 0, 0.74, 1] },
  { name: "Reddit", src: "reddit.svg", out: "reddit" },
  { name: "Disney", src: "disney.jpg", out: "disney" },
  { name: "General Motors", src: "gm.png", out: "general-motors" },
  { name: "Sweet James", src: "sweet-james.png", out: "sweet-james" },
  { name: "Snapdragon", src: "snapdragon.png", out: "snapdragon" },
  { name: "SDG&E", src: "sdge.png", out: "sdge" },
  { name: "Madewell", src: "madewell.jpg", out: "madewell" },
  { name: "Vuori", src: "vuori.jpg", out: "vuori" },
  { name: "Aston Martin", src: "aston-martin.png", out: "aston-martin" },
  { name: "Health Net", src: "health-net.png", out: "health-net" },
]

const clamp = (v) => Math.max(0, Math.min(1, v))
mkdirSync(OUT, { recursive: true })
const manifest = []
for (const l of LOGOS) {
  let img = sharp(`${SRC}/${l.src}`, { density: 320 }).ensureAlpha()
  if (l.crop) {
    const m = await sharp(`${SRC}/${l.src}`).metadata()
    const [x, y, w, h] = l.crop
    img = img.extract({ left: Math.round(x * m.width), top: Math.round(y * m.height), width: Math.round(w * m.width), height: Math.round(h * m.height) })
  }
  const { data, info } = await img.raw().toBuffer({ resolveWithObject: true })
  const { width: W, height: H } = info
  const out = Buffer.alloc(W * H * 4)
  let x0 = W, y0 = H, x1 = -1, y1 = -1
  for (let i = 0; i < W * H; i++) {
    const r = data[i * 4] / 255, g = data[i * 4 + 1] / 255, b = data[i * 4 + 2] / 255, a = data[i * 4 + 3] / 255
    let k
    if (l.mode === "light") k = clamp((Math.min(r, g, b) - 0.62) / 0.28) // white type on a colour field
    else k = clamp((1 - (0.2126 * r + 0.7152 * g + 0.0722 * b) - 0.1) / 0.5) // dark marks on white or clear
    const alpha = Math.round(255 * a * k)
    out.set([...INK, alpha], i * 4)
    if (alpha > 10) {
      const x = i % W, y = (i / W) | 0
      if (x < x0) x0 = x
      if (x > x1) x1 = x
      if (y < y0) y0 = y
      if (y > y1) y1 = y
    }
  }
  const cw = x1 - x0 + 1, ch = y1 - y0 + 1
  const mark = sharp(out, { raw: { width: W, height: H, channels: 4 } }).extract({ left: x0, top: y0, width: cw, height: ch })
  const targetH = Math.min(ch, 160)
  const file = `${OUT}/${l.out}.png`
  const res = await mark.resize({ height: targetH }).png({ compressionLevel: 9 }).toFile(file)
  manifest.push({ name: l.name, src: `/logos/clients/${l.out}.png`, width: res.width, height: res.height })
  console.log("ok", l.out, res.width + "x" + res.height)
}
writeFileSync(`${OUT}/logos.json`, JSON.stringify(manifest, null, 2) + "\n")
