"use client"

import Link from "next/link"
import { useState } from "react"
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { countyPages, nav, site } from "@/lib/site"
import { QuoteButton } from "./quote-button"

export function MobileMenu({ quoteHref }: { quoteHref?: string } = {}) {
  const [open, setOpen] = useState(false)
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        aria-label="Open menu"
        className="-mr-3.5 inline-flex size-11 items-center justify-center rounded-[0.8rem] text-hazelnut outline-none hover:bg-oat-soft focus-visible:ring-3 focus-visible:ring-agave/60 min-[75rem]:hidden"
      >
        <svg viewBox="0 0 24 24" className="size-6" aria-hidden>
          <path d="M4 8h16M4 16h16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </SheetTrigger>
      <SheetContent
        side="right"
        className="sj-glass sj-glass-deep border-white/50 data-[side=right]:w-[max(75%,17.5rem)] bg-paper/70 p-0 shadow-none"
      >
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <SheetDescription className="sr-only">Pages on the Sweet June site</SheetDescription>
        <div className="flex h-full flex-col overflow-y-auto overscroll-contain px-7 pt-20 pb-8">
          <nav aria-label="Mobile" className="flex flex-col">
            {nav.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="border-b border-line py-4 font-display text-[1.65rem] leading-none text-espresso"
              >
                {l.label}
              </Link>
            ))}
          </nav>
          <p className="mt-8 font-display text-[1.25rem] leading-none text-hazelnut">Service Areas</p>
          <ul className="mt-2">
            {countyPages.map((c) => (
              <li key={c.href}>
                <Link href={c.href} onClick={() => setOpen(false)} className="block py-2 text-[0.98rem] leading-[1.3] font-medium text-hazelnut">
                  {c.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-auto pt-10">
            <div onClick={() => setOpen(false)}>
              <QuoteButton size="lg" href={quoteHref} className="w-full px-3" />
            </div>
            <a href={`tel:${site.phone.tel}`} className="mt-4 block text-center text-[0.98rem] font-medium text-hazelnut">
              Call or text {site.phone.display}
            </a>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
