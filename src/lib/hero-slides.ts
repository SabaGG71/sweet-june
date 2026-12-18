// The hero slideshow, in play order (Saba, 2026-12-08). Only Sweet June's own
// photos; the golf party, RYZE and Lex's Coffee Club slides are from the ten
// the client sent on 2026-12-13 (their gallery exports, WhatsApp-sized, sharp
// enough at this frame's size). Captions say only what the photo shows, as recorded in the photo
// research manifest: no invented venues, cities or dates.
// Since 2026-12-17 the office and brand slides come right after the owners
// (Alexis and Zach: "We want to focus more on corporate events!"); the
// office one is manifest no. 13, also in the gallery.
// focus = object-position (0..1 from the top left), kept for every frame size.
export type HeroSlide = {
  src: string
  alt: string
  caption: string
  focus: readonly [number, number]
}

export const heroSlides: HeroSlide[] = [
  {
    src: "/photos/hero/alexis-and-zach-behind-the-sweet-june-coffee-cart.webp",
    alt: "Alexis and Zach of Sweet June Coffee smiling behind their espresso cart on a sunny terrace with palm trees",
    caption: "Alexis and Zach, owners and baristas",
    focus: [0.5, 0.5],
  },
  {
    src: "/photos/gallery/sweet-june-coffee-cart-in-an-office-with-glass-walls.webp",
    alt: "The Sweet June coffee cart in an office with glass walls, SWEET JUNE COFFEE in raised letters on its front, a grinder, an espresso machine and a small menu on the counter",
    caption: "Office coffee bar",
    focus: [0.4, 0.55],
  },
  {
    src: "/photos/gallery/sweet-june-coffee-cart-for-ryze-mushroom-coffee.webp",
    alt: "The Sweet June coffee cart wrapped in an orange RYZE Mushroom Coffee panel, RYZE coffee bags on the counter and a RYZE banner beside it",
    caption: "RYZE Mushroom Coffee pop-up",
    focus: [0.5, 0.55],
  },
  {
    src: "/photos/gallery/sweet-june-coffee-cart-at-a-golf-themed-party.webp",
    alt: "The Sweet June coffee cart under a white umbrella at a golf-themed baby shower, a sign on its front reading This Baby is TaylorMade, a pink gingham signpost and pink and white balloons",
    caption: "Golf-themed baby shower",
    focus: [0.5, 0.55],
  },
  {
    src: "/photos/hero/sweet-june-coffee-cart-at-a-vuori-store-pop-up.webp",
    alt: "The Sweet June coffee cart with a Vuori front panel inside a Vuori store",
    caption: "Brand pop-up at Vuori",
    focus: [0.5, 0.5],
  },
  {
    src: "/photos/hero/sweet-june-coffee-cart-at-a-bridal-shower.webp",
    alt: "The Sweet June coffee cart with raised wooden letters, pink flowers and a custom bridal shower menu",
    caption: "Bridal shower",
    focus: [0.5, 0.6],
  },
  {
    src: "/photos/gallery/zach-at-a-custom-lexs-coffee-club-cart.webp",
    alt: "Zach at the Sweet June cart, its front branded Lex's Coffee Club, with flowers and a small menu on the counter",
    caption: "A custom Lex's Coffee Club cart",
    focus: [0.5, 0.45],
  },
  {
    src: "/photos/hero/sweet-june-espresso-bar-at-a-garden-party.webp",
    alt: "View over the Sweet June espresso bar onto a garden party with white tables and a pink balloon arch",
    caption: "Garden party",
    focus: [0.5, 0.5],
  },
  {
    src: "/photos/hero/sweet-june-coffee-cart-at-a-rooftop-event.webp",
    alt: "The Sweet June coffee cart with raised letters on a sunny rooftop deck with a city skyline behind",
    caption: "Rooftop event",
    focus: [0.5, 0.55],
  },
  {
    src: "/photos/hero/two-sweet-june-coffee-carts-at-a-resort-event.webp",
    alt: "Two Sweet June coffee carts joined into one long espresso bar in a resort courtyard",
    caption: "Two carts, one long bar",
    focus: [0.5, 0.4],
  },
]
