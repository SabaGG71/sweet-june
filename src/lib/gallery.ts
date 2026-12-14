// Gallery (Saba, 2026-12-09: "make the Gallery section", then "add more
// photos"). All of Sweet June's own photos, whole and uncut, in one place
// that opens into a viewer. Saba asked for more photos, so this is the one
// section where photos from the hero, Why Sweet June, the reviews and the
// services show again. The ones only here: manifest nos. 14, 13 and 21, and
// the ten the client sent on WhatsApp on 2026-12-13 (exports in
// scripts/images/photos.mjs, gallery/), the best of them among the first
// eight. Saba took no. 08, Zach laughing by the palms, out ("remove this
// entirely"). Captions and alts say only what the photo shows. The title is the old homepage's own line, "We'll
// bring the coffee shop experience to you!", and the line under it is from
// their FAQ ("We can fit almost anywhere").
// Not here, and why: manifest nos. 02, 03 and 19 are customer photos (need
// their permission), 16 (the Barretts' Coffee panel) needs Sweet June's yes,
// and the owner's Google frame of the cart in a clothing store is too soft.
export type GalleryPhoto = {
  id: string
  src: string
  alt: string
  caption: string
  /** the export's size: the viewer shows the photo whole at this shape */
  w: number
  h: number
  /** where the square-ish tile crops it, if not the middle */
  pos?: string
}

export const galleryTitle = "We’ll bring the coffee shop experience to you"
export const galleryLine = "We can fit almost anywhere."

/** how many tiles show before "Show all photos": phones and tablets, desktop */
export const galleryFirst = { phone: 6, wide: 8 }

export const galleryPhotos: GalleryPhoto[] = [
  {
    id: "owners",
    src: "/photos/hero/alexis-and-zach-behind-the-sweet-june-coffee-cart.webp",
    alt: "Alexis and Zach of Sweet June Coffee smiling behind their espresso cart on a sunny terrace with palm trees",
    caption: "Alexis and Zach, owners and baristas",
    w: 2500,
    h: 2617,
  },
  {
    id: "signature",
    src: "/photos/gallery/signature-drinks-sign-for-the-bride-and-groom.webp",
    alt: "A round Signature Drinks sign on the Sweet June cart, The Bride and The Groom with a latte each, a cup with latte art beside it",
    caption: "Signature drinks for the bride and groom",
    w: 1067,
    h: 1600,
    pos: "50% 35%",
  },
  {
    id: "ryze",
    src: "/photos/gallery/sweet-june-coffee-cart-for-ryze-mushroom-coffee.webp",
    alt: "The Sweet June coffee cart wrapped in an orange RYZE Mushroom Coffee panel, RYZE coffee bags on the counter and a RYZE banner beside it",
    caption: "RYZE Mushroom Coffee pop-up",
    w: 768,
    h: 1024,
  },
  {
    id: "garden",
    src: "/photos/hero/sweet-june-espresso-bar-at-a-garden-party.webp",
    alt: "View over the Sweet June espresso bar onto a garden party with white tables and a pink balloon arch",
    caption: "Garden party",
    w: 2560,
    h: 3413,
  },
  {
    id: "golf",
    src: "/photos/gallery/sweet-june-coffee-cart-at-a-golf-themed-party.webp",
    alt: "The Sweet June coffee cart under a white umbrella at a golf-themed baby shower, a sign on its front reading This Baby is TaylorMade, a pink gingham signpost and pink and white balloons",
    caption: "Golf-themed baby shower",
    w: 901,
    h: 1600,
    pos: "50% 45%",
  },
  {
    id: "gm",
    src: "/photos/gallery/latte-with-the-gm-logo-printed-on-the-foam.webp",
    alt: "A latte with the GM logo printed on the foam, held over a pine garland with a red ribbon",
    caption: "GM logo printed on a latte",
    w: 768,
    h: 1024,
  },
  {
    id: "bridal",
    src: "/photos/hero/sweet-june-coffee-cart-at-a-bridal-shower.webp",
    alt: "The Sweet June coffee cart with raised wooden letters, pink flowers and a custom bridal shower menu",
    caption: "Bridal shower",
    w: 2560,
    h: 3413,
  },
  {
    id: "olive",
    src: "/photos/gallery/sweet-june-coffee-cart-for-olive-and-june-and-avery-woods.webp",
    alt: "The Sweet June coffee cart in a store, wrapped in a yellow Olive & June and Avery Woods panel that reads Coffee and cute nails cure everything, yellow flowers on the counter",
    caption: "Olive & June and Avery Woods pop-up",
    w: 768,
    h: 1024,
  },
  {
    id: "terrace",
    src: "/photos/services/alexis-and-zach-at-the-sweet-june-espresso-bar-on-a-terrace.webp",
    alt: "Alexis and Zach at the Sweet June espresso bar on a sunny hillside terrace, chatting over an iced drink in a Sweet June cup",
    caption: "A hillside terrace",
    w: 2500,
    h: 1875,
    pos: "42% 50%",
  },
  {
    id: "lexs",
    src: "/photos/gallery/zach-at-a-custom-lexs-coffee-club-cart.webp",
    alt: "Zach at the Sweet June cart, its front branded Lex's Coffee Club, with flowers and a small menu on the counter",
    caption: "A custom Lex's Coffee Club cart",
    w: 768,
    h: 1024,
  },
  {
    id: "rooftop",
    src: "/photos/hero/sweet-june-coffee-cart-at-a-rooftop-event.webp",
    alt: "The Sweet June coffee cart with raised letters on a sunny rooftop deck with a city skyline behind",
    caption: "Rooftop event",
    w: 2500,
    h: 3333,
  },
  {
    id: "latte",
    src: "/photos/why/latte-art-in-front-of-the-sweet-june-menu.webp",
    alt: "A latte with heart-shaped latte art in a white cup on a wooden counter, in front of the Sweet June menu sign",
    caption: "A latte in front of our menu",
    w: 2560,
    h: 3413,
  },
  {
    id: "resort",
    src: "/photos/hero/two-sweet-june-coffee-carts-at-a-resort-event.webp",
    alt: "Two Sweet June coffee carts joined into one long espresso bar in a resort courtyard",
    caption: "Two carts, one long bar",
    w: 2500,
    h: 3333,
  },
  {
    id: "lovelatte",
    src: "/photos/gallery/sweet-june-coffee-cart-with-a-we-love-you-a-latte-banner.webp",
    alt: "The Sweet June coffee cart in the sun with a banner reading We love you a latte, a grinder and espresso machine on the counter",
    caption: "We love you a latte",
    w: 1067,
    h: 1600,
  },
  {
    id: "cups",
    src: "/photos/reviews/iced-matcha-and-iced-latte-in-sweet-june-coffee-cups.webp",
    alt: "An iced matcha and an iced latte in clear cups with round Sweet June Coffee Co. stickers, on a brick ledge in front of green leaves",
    caption: "Iced matcha and an iced latte",
    w: 2560,
    h: 3413,
  },
  {
    id: "vuori",
    src: "/photos/hero/sweet-june-coffee-cart-at-a-vuori-store-pop-up.webp",
    alt: "The Sweet June coffee cart with a Vuori front panel inside a Vuori store",
    caption: "Brand pop-up at Vuori",
    w: 2560,
    h: 3413,
  },
  {
    id: "monogram",
    src: "/photos/gallery/sweet-june-coffee-cart-with-a-gold-monogram-on-a-terrace.webp",
    alt: "The Sweet June coffee cart with a gold looped monogram on its front, on a tiled terrace with a stone balustrade",
    caption: "A gold monogram on a terrace",
    w: 768,
    h: 1024,
  },
  {
    id: "office",
    src: "/photos/gallery/sweet-june-coffee-cart-in-an-office-with-glass-walls.webp",
    alt: "The Sweet June coffee cart in an office with glass walls, SWEET JUNE COFFEE in raised letters on its front, a grinder, an espresso machine and a small menu on the counter",
    caption: "An office with glass walls",
    w: 2560,
    h: 3200,
  },
  {
    id: "beach",
    src: "/photos/why/alexis-and-zach-of-sweet-june-coffee-on-the-beach.webp",
    alt: "Alexis and Zach, the owners of Sweet June Coffee, laughing as they walk on the beach at golden hour",
    caption: "Alexis and Zach",
    w: 2500,
    h: 3750,
  },
  {
    id: "vuori-front",
    src: "/photos/gallery/sweet-june-coffee-cart-wrapped-for-vuori.webp",
    alt: "The Sweet June coffee cart wrapped with a large Vuori wordmark inside a Vuori store, clothing racks behind",
    caption: "Vuori store, from the front",
    w: 768,
    h: 1024,
  },
  {
    id: "pour",
    src: "/photos/why/zach-making-a-drink-at-the-sweet-june-coffee-cart.webp",
    alt: "Zach pouring from a bottle into a clear cup at the Sweet June cart, on a sunny patio with palm trees behind",
    caption: "Zach making a drink",
    w: 2500,
    h: 3333,
  },
  {
    id: "menu",
    src: "/photos/gallery/sweet-june-checkered-menu-sign.webp",
    alt: "Sweet June’s checkered menu sign on the cart: vanilla latte, hazelnut latte, serving whole or oat milk, iced hibiscus tea, sip the sweet life, with stacks of cups beside it",
    caption: "Our menu sign",
    w: 1071,
    h: 1339,
  },
  {
    id: "deck",
    src: "/photos/gallery/sweet-june-coffee-cart-on-a-sunny-deck.webp",
    alt: "The Sweet June coffee cart on a sunny wooden deck beside a white house",
    caption: "A sunny deck",
    w: 1067,
    h: 1600,
    pos: "50% 60%",
  },
  {
    id: "backyard",
    src: "/photos/why/sweet-june-coffee-cart-under-a-white-umbrella-in-a-backyard.webp",
    alt: "The Sweet June coffee cart set up under a white umbrella on a backyard lawn, with a menu sign, grinder and espresso machine",
    caption: "A backyard",
    w: 2560,
    h: 3173,
  },
  {
    id: "lobby",
    src: "/photos/gallery/sweet-june-coffee-cart-in-a-modern-lobby.webp",
    alt: "The Sweet June coffee cart set up in a modern lobby, a grinder, an espresso machine and syrups on its counter, a black steel grid screen and palm trees in the windows behind",
    caption: "A modern lobby",
    w: 2560,
    h: 3202,
  },
  {
    id: "lobby-owners",
    src: "/photos/services/alexis-and-zach-behind-the-sweet-june-coffee-cart-in-a-modern-lobby.webp",
    alt: "Alexis and Zach smiling behind the Sweet June coffee cart in a modern lobby with a black steel grid screen",
    caption: "Alexis and Zach behind the cart",
    w: 2500,
    h: 3333,
  },
]
