// Why Sweet June (Saba, 2026-12-08: "very creative and refined"; the glass
// lens version was turned down the same day as "a different style, please").
// One sentence set large with four of their own photos standing in it, then
// how it started and the details. Every line comes from their old site, their
// FlashQuotes package or the fact check of 2026-12-08: the story as the About
// page tells it, nothing that says the owners serve every event, and the paid
// add-ons (branded cups and cart, signature drink) never called included.
export type WhyPhoto = {
  id: string
  /** the small cut that stands in the sentence (only .w384/.w640/.w828 exist) */
  tile: string
  /** the whole photo it opens into */
  src: string
  width: number
  height: number
  alt: string
  caption: string
}

const photo = (p: WhyPhoto) => p

export const whyPhotos = {
  latte: photo({
    id: "latte",
    tile: "/photos/why/tiles/latte-art.webp",
    src: "/photos/why/latte-art-in-front-of-the-sweet-june-menu.webp",
    width: 3024,
    height: 4032,
    alt: "A latte with heart-shaped latte art in a white cup on a wooden counter, in front of the Sweet June menu sign",
    caption: "Latte art in front of our menu sign",
  }),
  owners: photo({
    id: "owners",
    tile: "/photos/why/tiles/alexis-and-zach.webp",
    src: "/photos/why/alexis-and-zach-of-sweet-june-coffee-on-the-beach.webp",
    width: 2500,
    height: 3750,
    alt: "Alexis and Zach, the owners of Sweet June Coffee, laughing as they walk on the beach at golden hour",
    caption: "Alexis and Zach",
  }),
  pour: photo({
    id: "pour",
    tile: "/photos/why/tiles/zach-pouring.webp",
    src: "/photos/why/zach-making-a-drink-at-the-sweet-june-coffee-cart.webp",
    width: 2500,
    height: 3333,
    alt: "Zach pouring from a bottle into a clear cup at the Sweet June cart, on a sunny patio with palm trees behind",
    caption: "Zach making a drink at the cart",
  }),
  cart: photo({
    id: "cart",
    tile: "/photos/why/tiles/cart-backyard.webp",
    src: "/photos/why/sweet-june-coffee-cart-under-a-white-umbrella-in-a-backyard.webp",
    width: 4096,
    height: 5077,
    alt: "The Sweet June coffee cart set up under a white umbrella on a backyard lawn, with a menu sign, grinder and espresso machine",
    caption: "Our cart set up in a backyard",
  }),
}

/** the sentence, read in order: words, and the photos that stand in it */
export const whyLine: (string | WhyPhoto | "break")[] = [
  "Coffee",
  whyPhotos.latte,
  "brought us",
  whyPhotos.owners,
  "together.",
  "break",
  "Now we bring it",
  whyPhotos.pour,
  "to your day",
  whyPhotos.cart,
  ".",
]
export const whyLineText = "Coffee brought us together. Now we bring it to your day."

export const whyStory =
  "Alexis was a regular at the coffee shop where Zach was a barista. She came in for hot vanilla lattes, and he tried to impress her with his latte art. It worked. Three years later they were engaged, and in 2024 they started Sweet June."

export const whyDetails: { term: string; text: string }[] = [
  { term: "Beans", text: "Daily Brew Coffee House, a local coffee shop in Riverside." },
  {
    term: "The bar",
    text: "Lattes hot or iced, cappuccinos and americanos, as many as your guests want. Chai and hot chocolate are on the menu too.",
  },
  {
    term: "Syrups",
    text: "House-made in small batches, like vanilla, caramel, mocha, honey cinnamon, orange cardamom and lavender. You pick three.",
  },
  { term: "Milk", text: "Whole and oat, at every event." },
  { term: "The team", text: "A professional barista and one more staff member." },
  {
    term: "Your touch",
    text: "We match the menu to your event. Branded cups, a branded cart and a signature drink are add-ons.",
  },
]
