"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { nav } from "@/lib/site"
import { cn } from "@/lib/utils"
import { Wave } from "./wave"

// The header's links, in the brand's drawn face. The page you are on keeps the
// wavy line of their menu sign under it, and the one you point at gets it too.
// Hazelnut, never black or grey (house rule 2).
export function NavLinks({ className }: { className?: string }) {
  const path = usePathname()
  return (
    <nav aria-label="Main" className={className}>
      <ul className="flex items-center gap-[clamp(1.35rem,1.9vw,2rem)]">
        {nav.map((l) => {
          const here = l.href === path
          return (
            <li key={l.href}>
              <Link
                href={l.href}
                aria-current={here ? "page" : undefined}
                className={cn(
                  "group/nav relative block rounded-[0.2rem] py-2 font-display text-[1.125rem] leading-none whitespace-nowrap transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-hazelnut",
                  here ? "text-espresso" : "text-hazelnut hover:text-espresso",
                )}
              >
                {l.label}
                <Wave on={here} className="-mt-1 h-1.5 group-hover/nav:[clip-path:inset(0_0_0_0)]" />
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
