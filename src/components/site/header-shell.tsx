"use client"

import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"

// Sticky bar: sits on the paper at the top and turns to glass once the page
// moves under it (Saba, 2026-12-08): the photos blur through it.
export function HeaderShell({ children }: { children: React.ReactNode }) {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8)
    on()
    window.addEventListener("scroll", on, { passive: true })
    return () => window.removeEventListener("scroll", on)
  }, [])
  return (
    <header
      className={cn(
        "sticky top-0 z-50 h-[4.5rem] transition-[background-color,box-shadow,backdrop-filter] duration-500 lg:h-[5.75rem]",
        scrolled ? "sj-glass-bar" : "bg-transparent",
      )}
    >
      {children}
    </header>
  )
}
