"use client"

import { useLayoutEffect, useRef, useState } from "react"

// The wavy line border from Sweet June's own menu sign at the cart, drawn
// around whatever box it sits in. The wave length stays the same at every
// size: each side gets a whole number of waves, so corners always meet.
export function WavyFrame({
  inset = 14,
  amplitude = 3.2,
  wavelength = 34,
  radius = 14,
  strokeWidth = 1.4,
  className = "text-sage-deep/70",
}: {
  inset?: number
  amplitude?: number
  wavelength?: number
  radius?: number
  strokeWidth?: number
  className?: string
}) {
  const ref = useRef<SVGSVGElement>(null)
  const [box, setBox] = useState<{ w: number; h: number } | null>(null)

  useLayoutEffect(() => {
    const el = ref.current?.parentElement
    if (!el) return
    // the parent's border box: padding included, so the line sits near the edge
    const ro = new ResizeObserver(([e]) => {
      const size = e.borderBoxSize?.[0]
      const width = size ? size.inlineSize : el.offsetWidth
      const height = size ? size.blockSize : el.offsetHeight
      setBox((b) => (b && Math.abs(b.w - width) < 0.5 && Math.abs(b.h - height) < 0.5 ? b : { w: width, h: height }))
    })
    ro.observe(el, { box: "border-box" })
    return () => ro.disconnect()
  }, [])

  return (
    <svg
      ref={ref}
      aria-hidden
      className={`pointer-events-none absolute inset-0 size-full ${className}`}
      width={box?.w}
      height={box?.h}
    >
      {box && (
        <path
          d={wavyRect(box.w, box.h, inset, amplitude, wavelength, radius)}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      )}
    </svg>
  )
}

function wavyRect(W: number, H: number, inset: number, A: number, wl: number, r: number) {
  const x0 = inset
  const y0 = inset
  const x1 = W - inset
  const y1 = H - inset
  const pts: string[] = []
  const side = (ax: number, ay: number, bx: number, by: number, first: boolean) => {
    const len = Math.hypot(bx - ax, by - ay)
    const n = Math.max(2, Math.round(len / wl))
    const ux = (bx - ax) / len
    const uy = (by - ay) / len
    // outward normal for a clockwise rectangle
    const nx = uy
    const ny = -ux
    const steps = Math.max(8, Math.ceil(len / 2))
    for (let i = first ? 0 : 1; i <= steps; i++) {
      const t = i / steps
      const s = Math.sin(t * n * Math.PI * 2) * A
      const x = ax + (bx - ax) * t + nx * s
      const y = ay + (by - ay) * t + ny * s
      pts.push(`${pts.length === 0 ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)}`)
    }
  }
  const arc = (x: number, y: number) => pts.push(`A${r} ${r} 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)}`)
  side(x0 + r, y0, x1 - r, y0, true)
  arc(x1, y0 + r)
  side(x1, y0 + r, x1, y1 - r, false)
  arc(x1 - r, y1)
  side(x1 - r, y1, x0 + r, y1, false)
  arc(x0, y1 - r)
  side(x0, y1 - r, x0, y0 + r, false)
  arc(x0 + r, y0)
  return pts.join(" ") + " Z"
}
