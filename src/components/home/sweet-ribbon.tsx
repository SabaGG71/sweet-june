import Image from "next/image"
import { cn } from "@/lib/utils"

// Their own tagline from the old homepage ("Sip the sweet life · Taste the
// sweet life"), kept as a slow ribbon under the hero. Pure CSS; it stops for
// reduced motion.
const words = ["Sip the sweet life", "Taste the sweet life"]

export function SweetRibbon({ className }: { className?: string }) {
  const row = Array.from({ length: 6 }, (_, i) => words[i % 2])
  return (
    <div className={cn("relative overflow-hidden border-y border-sage/35 bg-sage-mist py-3.5", className)}>
      <p className="sr-only">Sip the sweet life. Taste the sweet life.</p>
      <div aria-hidden className="sweet-ribbon flex w-max">
        {[0, 1].map((k) => (
          <div key={k} className="flex shrink-0 items-center">
            {row.map((w, i) => (
              <span key={i} className="flex items-center">
                <span className="px-7 font-display text-[1.35rem] leading-none text-sage-ink sm:text-[1.5rem]">{w}</span>
                <Image src="/brand/sweet-june-honeysuckle.png" alt="" width={500} height={500} unoptimized className="size-8" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
