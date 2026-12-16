// next/image without Vercel's optimizer. Every photo under /photos is saved
// in a few widths beside itself by scripts/images/photos.mjs; this picks the
// smallest one at least as wide as the browser asks for.
const WIDTHS = [384, 640, 828, 1200, 1600, 2048, 2560]

export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }) {
  if (!src.startsWith("/photos/") || !/\.(webp|png|jpe?g)$/i.test(src)) return src
  // the engraved plates (scripts/plates/build.mjs) are cut no wider than 1200,
  // the small photos in the Why sentence no wider than 828, the menu page's
  // two signs no wider than 1200
  const widths = src.startsWith("/photos/plates/")
    ? WIDTHS.slice(0, 4)
    : src.startsWith("/photos/why/tiles/")
      ? WIDTHS.slice(0, 3)
      : src.startsWith("/photos/menu/")
        ? WIDTHS.slice(0, 4)
        : WIDTHS
  const w = widths.find((x) => x >= width) ?? widths[widths.length - 1]
  return src.replace(/\.(webp|png|jpe?g)$/i, `.w${w}.webp`)
}
