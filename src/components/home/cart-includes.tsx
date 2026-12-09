"use client"

import { useId, useState } from "react"
import { cartIncludes, quoteAddOns } from "@/lib/quote"
import { cn } from "@/lib/utils"

// The body of the sample quote sheet: what comes with the cart, each line
// marked Included, then the add-ons. On desktop it is always open, like a
// printed quote. On phones the form comes first and the list folds under
// one line, so the section stays near one screen (house rule 19); the lines
// stay in the page either way.
export function CartIncludes() {
  const [open, setOpen] = useState(false)
  const id = useId()
  const label = "What comes with the cart"

  return (
    <div>
      {/* folded on a phone it needs no rule under it: the footer's rule follows */}
      <h3
        className={cn(
          "border-line text-[0.62rem] font-semibold tracking-[0.2em] text-sage-deep uppercase lg:border-b",
          open && "border-b",
        )}
      >
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((v) => !v)}
          className="flex w-full cursor-pointer items-center justify-between gap-4 rounded-[0.3rem] py-3 text-left tracking-[0.2em] uppercase focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage-deep lg:hidden"
        >
          {label}
          <svg aria-hidden viewBox="0 0 16 16" className="size-3.5 shrink-0">
            <path d="M2.5 8h11" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            {!open && <path d="M8 2.5v11" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />}
          </svg>
        </button>
        <span className="hidden pb-2.5 lg:block">{label}</span>
      </h3>
      <div id={id} className={cn(open ? "block" : "hidden", "lg:block")}>
        <ul>
          {cartIncludes.map((item) => (
            <li
              key={item}
              className="flex items-baseline justify-between gap-4 border-b border-line/80 py-2 text-[0.95rem] leading-[1.4] text-ink lg:py-[0.45rem]"
            >
              <span>{item}</span>
              <span className="shrink-0 text-[0.56rem] font-semibold tracking-[0.2em] text-sage-deep uppercase">Included</span>
            </li>
          ))}
        </ul>
        <p className="mt-2.5 text-[0.88rem] leading-[1.5] text-pretty text-ink-2">
          <span className="font-semibold text-ink">Add-ons:</span> {quoteAddOns}.
        </p>
      </div>
    </div>
  )
}
