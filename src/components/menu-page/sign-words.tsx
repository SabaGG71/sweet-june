import type { CSSProperties } from "react"
import { menuParts } from "@/lib/menu"
import { lineWidth, PHOTO, setLine, type SignLetter } from "@/lib/sign-type"

// The words on Sweet June's own menu sign. The photo is theirs (the framed
// menu with the thick wavy line, a latte in front, on the cart's counter)
// with the printed words taken off, so the same sheet can be printed again
// with each part of the menu. MENU, the milk line and SWEET JUNE COFFEE
// stand where the real ones stood. One part is inked at a time, letter by
// letter (globals.css, .sj-ink); the others wait unseen.

/** the clear width between the two sides of the printed wavy line */
const CLEAR = 560
/** halfway between MENU and the milk line */
const MIDDLE = 474

type Line = { size: number; sans?: "font-medium" | "font-semibold"; letters: SignLetter[] }

const stays: Line[] = [
  { size: 68, letters: setLine("Menu", { y: 166, size: 68, font: "serif", track: 0.02 }) },
  { size: 21, sans: "font-medium", letters: setLine("Serving whole & oat milk", { y: 790, size: 21, font: "sans", track: 0.17 }) },
  { size: 36, letters: setLine("Sweet June Coffee", { y: 886, size: 36, font: "serif", track: 0.01 }) },
]

const parts = menuParts.map((p) => {
  // as large as the longest name can stand clear of the wavy line, less when
  // the list is long
  const longest = Math.max(...p.drinks.map((d) => lineWidth("serif", d.name, 0.02)))
  const size = Math.min(p.drinks.length > 4 ? 52 : 76, CLEAR / longest)
  const first = size * 0.74 + 36
  const step = size * 1.22
  const top = MIDDLE - (18 + first + step * (p.drinks.length - 1)) / 2 + 18
  const lines: Line[] = [
    { size: 25, sans: "font-semibold", letters: setLine(p.name, { y: top, size: 25, font: "sans", track: 0.24 }) },
    ...p.drinks.map((d, i) => ({ size, letters: setLine(d.name, { y: top + first + step * i, size, font: "serif", track: 0.02 }) })),
  ]
  return { id: p.id, lines }
})

function Lines({ lines }: { lines: Line[] }) {
  const before = lines.map((_, i) => lines.slice(0, i).reduce((n, l) => n + l.letters.length, 0))
  return lines.map((l, i) => (
    <g key={i} fontSize={l.size} className={l.sans ? `font-sans ${l.sans}` : "font-display"}>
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
