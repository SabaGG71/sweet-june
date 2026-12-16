import type { CSSProperties } from "react"

// The brand guide's three painted textures, as backgrounds (cut for the web
// by scripts/images/brand.mjs). They are inline styles and not classes
// because Turbopack drops a stylesheet whose url() it can't resolve.

/** cream and tan stripes; width is seven stripes' width in px. One tile is
    1.29 times as tall as it is wide: a taller box needs a larger width */
export const stripes = (width = 551): CSSProperties => ({
  backgroundColor: "#f8f0e4",
  backgroundImage: "url(/brand/textures/cream-tan-painted-stripes.webp)",
  backgroundSize: `${width}px auto`,
})

/** the olive paint of their cards, for oat and agave type */
export const olivePaint: CSSProperties = {
  backgroundColor: "#2d2c1e",
  backgroundImage: "url(/brand/textures/olive-paint.webp)",
  backgroundSize: "cover",
  backgroundPosition: "50% 30%",
}

/** the espresso and blush checkerboard, four squares across a panel */
export const checkerboard: CSSProperties = {
  backgroundColor: "#3a1f15",
  backgroundImage: "url(/brand/textures/espresso-blush-checkerboard.webp)",
  backgroundSize: "cover",
  backgroundPosition: "50% 50%",
}

/** the same as a narrow band, square px to a square. The tile (two squares
    by four) starts in the middle of one, so it is moved back by half */
export const checkerboardBand = (square = 22): CSSProperties => {
  const [w, h] = [square * 2, square * 4]
  return {
    backgroundColor: "#3a1f15",
    backgroundImage: "url(/brand/textures/espresso-blush-checkerboard-tile.webp)",
    backgroundSize: `${w}px ${h}px`,
    backgroundPosition: `${-w / 4}px ${-h / 8}px`,
  }
}
