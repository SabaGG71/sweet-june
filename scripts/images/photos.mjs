// Sweet June's own photos, exported under descriptive file names, each with a
// set of widths beside it so next/image never needs Vercel's optimizer (the
// Hobby team's image quota is used up, every /_next/image answers 402).
// src/lib/image-loader.ts picks the width.
//
// Originals live in media/originals (git-ignored). Add a line to PHOTOS, then:
// node scripts/images/photos.mjs            all photos
// node scripts/images/photos.mjs hero       only names that contain "hero"
import { mkdirSync } from "node:fs"
import { dirname, join } from "node:path"
import sharp from "sharp"

export const WIDTHS = [384, 640, 828, 1200, 1600, 2048, 2560]
const SRC = "media/originals"
const OUT = "public/photos"

// src (in media/originals) -> public/photos/<out>.webp (+ .w<width>.webp)
// crop is [left, top, width, height] as fractions of the original.
export const PHOTOS = [
  // hero slider (Saba, 2026-12-08), in play order. Event types come from the
  // photo research manifest: only what the photo itself shows.
  { src: "owners-behind-cart.jpg", out: "hero/alexis-and-zach-behind-the-sweet-june-coffee-cart" },
  { src: "cart-bridal-shower.jpg", out: "hero/sweet-june-coffee-cart-at-a-bridal-shower" },
  { src: "cart-garden-party.jpg", out: "hero/sweet-june-espresso-bar-at-a-garden-party" },
  { src: "cart-vuori-activation.jpg", out: "hero/sweet-june-coffee-cart-at-a-vuori-store-pop-up" },
  { src: "cart-rooftop-skyline.jpg", out: "hero/sweet-june-coffee-cart-at-a-rooftop-event" },
  { src: "double-cart-resort.jpg", out: "hero/two-sweet-june-coffee-carts-at-a-resort-event" },
  // reviews: their own drinks under the glass sign (old site photo, manifest no. 20)
  { src: "branded-cups.jpg", out: "reviews/iced-matcha-and-iced-latte-in-sweet-june-coffee-cups" },
  // why Sweet June (Saba, 2026-12-08): four of their own photos set in the
  // sentence "Coffee brought us together. Now we bring it to your day."
  // Each has a small tile cut for the line and the whole photo it opens into.
  // Manifest nos. 18 and 17 are the owner's Business Profile uploads, 07 and 05 the old site's.
  { src: "latte-art-menu.jpg", out: "why/latte-art-in-front-of-the-sweet-june-menu" },
  { src: "owners-beach-portrait.jpg", out: "why/alexis-and-zach-of-sweet-june-coffee-on-the-beach" },
  { src: "zach-pouring.jpg", out: "why/zach-making-a-drink-at-the-sweet-june-coffee-cart" },
  { src: "cart-backyard-umbrella.jpg", out: "why/sweet-june-coffee-cart-under-a-white-umbrella-in-a-backyard" },
  { src: "latte-art-menu.jpg", out: "why/tiles/latte-art", crop: [0.05, 0.645, 0.52, 0.2276], widths: [384, 640, 828] },
  { src: "owners-beach-portrait.jpg", out: "why/tiles/alexis-and-zach", crop: [0, 0.16, 0.8, 0.3137], widths: [384, 640, 828] },
  { src: "zach-pouring.jpg", out: "why/tiles/zach-pouring", crop: [0.12, 0.29, 0.78, 0.344], widths: [384, 640, 828] },
  { src: "cart-backyard-umbrella.jpg", out: "why/tiles/cart-backyard", crop: [0.1, 0.22, 0.8, 0.3797], widths: [384, 640, 828] },
  // our catering services (Saba, 2026-12-09): one photo for each kind of
  // event, shown one at a time in the frame between the service names and
  // their lines, so lib/services.ts says where each one sits in that frame.
  // Manifest nos. 01 (Alexis and Zach at their espresso bar on a hillside
  // terrace, a man holding an iced drink in a Sweet June cup) and 06 (the two
  // of them behind the cart in a modern lobby) are new to the page; no. 15
  // ran in the hero slider too until the client sent new photos on 12-13;
  // brand activations now show their RYZE Mushroom Coffee cart (below).
  { src: "alexis-zach-serving-guest.jpg", out: "services/alexis-and-zach-at-the-sweet-june-espresso-bar-on-a-terrace" },
  { src: "owners-cart-office-lobby.jpg", out: "services/alexis-and-zach-behind-the-sweet-june-coffee-cart-in-a-modern-lobby" },
  // gallery (Saba, 2026-12-09): their photos not shown anywhere else on the
  // page. Manifest nos. 14 (the cart in a modern lobby), 13 (the cart in an
  // office with glass walls, the owner's own Google upload), 21 (their
  // checkered menu sign). No. 08 (Zach by the palms) was taken out by Saba,
  // and the owner's Google frame of the cart in a clothing store is too soft
  // to show big, so both are left out.
  { src: "cart-modern-lobby.jpg", out: "gallery/sweet-june-coffee-cart-in-a-modern-lobby", crop: [0.02, 0, 0.958, 1] },
  { src: "cart-office-glass-walls.jpg", out: "gallery/sweet-june-coffee-cart-in-an-office-with-glass-walls", crop: [0, 0.2031, 0.85, 0.7969] },
  { src: "checkered-menu-sip-the-sweet-life.jpg", out: "gallery/sweet-june-checkered-menu-sign", crop: [0.0915, 0, 0.9085, 1] },
  // the client's own photos, sent on WhatsApp 2026-12-13 (Saba: "use them on
  // the website"); originals in media/originals/client-2026-12-13. WhatsApp
  // shrank them (768 to 1067 wide), so they only ever show at gallery and
  // service-frame sizes. Captions say only what each photo shows.
  { src: "client-2026-12-13/wedding-signature-drinks-sign.jpeg", out: "gallery/signature-drinks-sign-for-the-bride-and-groom" },
  { src: "client-2026-12-13/ryze-mushroom-coffee-cart.jpeg", out: "gallery/sweet-june-coffee-cart-for-ryze-mushroom-coffee" },
  { src: "client-2026-12-13/golf-party-cart-umbrella.jpeg", out: "gallery/sweet-june-coffee-cart-at-a-golf-themed-party" },
  { src: "client-2026-12-13/olive-june-avery-woods-popup.jpeg", out: "gallery/sweet-june-coffee-cart-for-olive-and-june-and-avery-woods" },
  { src: "client-2026-12-13/gm-logo-latte.jpeg", out: "gallery/latte-with-the-gm-logo-printed-on-the-foam" },
  { src: "client-2026-12-13/lexs-coffee-club-cart-zach.jpeg", out: "gallery/zach-at-a-custom-lexs-coffee-club-cart" },
  { src: "client-2026-12-13/we-love-you-a-latte-cart.jpeg", out: "gallery/sweet-june-coffee-cart-with-a-we-love-you-a-latte-banner" },
  { src: "client-2026-12-13/gold-monogram-cart-terrace.jpeg", out: "gallery/sweet-june-coffee-cart-with-a-gold-monogram-on-a-terrace" },
  { src: "client-2026-12-13/vuori-cart-front.jpeg", out: "gallery/sweet-june-coffee-cart-wrapped-for-vuori" },
  { src: "client-2026-12-13/cart-deck-white-house.jpeg", out: "gallery/sweet-june-coffee-cart-on-a-sunny-deck" },
  // brand activations in Our catering services: the RYZE cart, cut 4 by 5
  { src: "client-2026-12-13/ryze-mushroom-coffee-cart.jpeg", out: "services/sweet-june-coffee-cart-for-ryze-mushroom-coffee" },
  // the cup with their new logo, from page 12 of their brand guide
  // (2026-12-16), without the dark line down its left edge
  { src: "brand-2026-12-16/from-the-guide/new-cup.jpeg", out: "brand/sweet-june-coffee-cup-beside-a-monstera", crop: [0.0115, 0, 0.9885, 1] },
]

const only = process.argv[2]
for (const p of PHOTOS) {
  if (only && !p.out.includes(only)) continue
  let img = sharp(join(SRC, p.src)).rotate()
  const meta = await img.metadata()
  const W = meta.autoOrient?.width ?? meta.width
  const H = meta.autoOrient?.height ?? meta.height
  if (p.crop) {
    const [l, t, w, h] = p.crop
    img = img.extract({ left: Math.round(l * W), top: Math.round(t * H), width: Math.round(w * W), height: Math.round(h * H) })
  }
  const buf = await img.toBuffer()
  const base = join(OUT, p.out)
  mkdirSync(dirname(base), { recursive: true })
  const full = sharp(buf)
  const { width } = await full.metadata()
  if (!p.widths) await full.clone().resize({ width: Math.min(width, 2560), withoutEnlargement: true }).webp({ quality: 82 }).toFile(base + ".webp")
  // a small tile only needs the small widths (the loader never asks it for more)
  for (const w of p.widths ?? WIDTHS) {
    await sharp(buf).resize({ width: Math.min(w, width), withoutEnlargement: true }).webp({ quality: w <= 828 ? 78 : 80 }).toFile(`${base}.w${w}.webp`)
  }
  console.log("ok", p.out, width)
}
