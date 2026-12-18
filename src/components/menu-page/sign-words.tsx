import type { CSSProperties } from "react"
import { menuParts } from "@/lib/menu"
import { lineWidth, PHOTO, setLine, type SignLetter } from "@/lib/sign-type"

// The words on Sweet June's own menu sign. The photo is theirs (the framed
// menu with the thick wavy line, a latte in front, on the cart's counter)
// with the printed words taken off, so the same sheet can be printed again
// with each part of the menu. Menu, the milk line and Sweet June Coffee
// stand where the real ones stood. Since the brand kit (2026-12-16) the sheet
// is set the way its guide sets type: the part's name in script, the drinks
// under it in Calgary Drawn. One part is inked at a time, letter by letter
// (globals.css, .sj-ink); the others wait unseen.

/** the clear width between the two sides of the printed wavy line */
const CLEAR = 560
/** halfway between Menu and the milk line */
const MIDDLE = 470
/** the part's name, in script: its size, and how wide it may run */
const NAME = { size: 54, width: 470 }
/** the most a part may stand, from its name to its last drink: six syrups at
    62px, as the sheet was first set. A longer list is set smaller, so a month
    with more syrups still fits between Menu and the milk line */
const TALL = 490

type Line = { size: number; face: "font-display" | "font-script" | "font-sans font-medium"; letters: SignLetter[] }

const stays: Line[] = [
  { size: 96, face: "font-display", letters: setLine("Menu", { y: 176, size: 96, font: "display" }) },
  { size: 26, face: "font-sans font-medium", letters: setLine("Serving whole & oat milk", { y: 792, size: 26, font: "sans" }) },
  { size: 50, face: "font-display", letters: setLine("Sweet June Coffee", { y: 886, size: 50, font: "display" }) },
]

const parts = menuParts.map((p) => {
  // as large as the longest name can stand clear of the wavy line, less when
  // the list is long, and never taller than TALL
  const longest = Math.max(...p.drinks.map((d) => lineWidth("display", d.name)))
  const name = Math.min(NAME.size, NAME.width / lineWidth("script", p.name))
  const rise = name * 0.6
  const fits = (TALL - rise - 42) / (0.7 + 1.18 * (p.drinks.length - 1))
  const size = Math.min(p.drinks.length > 4 ? 62 : 88, CLEAR / longest, fits)
  const first = size * 0.7 + 42
  const step = size * 1.18
  const top = MIDDLE - (rise + first + step * (p.drinks.length - 1)) / 2 + rise
  const lines: Line[] = [
    { size: name, face: "font-script", letters: setLine(p.name, { y: top, size: name, font: "script" }) },
    ...p.drinks.map((d, i): Line => ({ size, face: "font-display", letters: setLine(d.name, { y: top + first + step * i, size, font: "display" }) })),
  ]
  return { id: p.id, lines }
})

function Lines({ lines }: { lines: Line[] }) {
  const before = lines.map((_, i) => lines.slice(0, i).reduce((n, l) => n + l.letters.length, 0))
  return lines.map((l, i) => (
    <g key={i} fontSize={l.size} className={l.face}>
      {l.letters.map((t, k) => (
        <text key={k} transform={t.matrix} style={{ "--c": before[i] + k } as CSSProperties}>
          {t.c}
        </text>
      ))}
    </g>
  ))
}

export function SignWords({ part }: { part: string }) {
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${PHOTO.w} ${PHOTO.h}`}
      className="pointer-events-none absolute inset-x-0 top-0 h-auto w-full fill-[#1b1918]/95 select-none"
    >
      <Lines lines={stays} />
      {parts.map((p) => (
        <g key={p.id} className="sj-ink" data-on={p.id === part || undefined}>
          <Lines lines={p.lines} />
        </g>
      ))}
    </svg>
  )
}
