"use client"

import Image from "next/image"
import { useState } from "react"
import { QuoteButton } from "@/components/site/quote-button"
import { menuIntro, menuParts, signature, type Drink } from "@/lib/menu"
import { cn } from "@/lib/utils"
import { SignWords } from "./sign-words"

// The menu page (Saba, 2026-12-15: the line of 3D glasses "is very
// overloaded, let's try something simpler and interesting"). One picture,
// their own menu sign, and five names beside it. Choose a name and the sign
// is printed again with that part of the menu; the last one shows the sign
// they made for a bride and groom. One part is always open, and the names
// never move: what is in the open part reads in one place under them. On
// phones the names stand together under the sign, so it is in view when they
// are used.
//
// On desktop the title is on a plate of glass over the photo's edge (Saba,
// 2026-12-16). It stays on screen for as long as the photo is beside it, and
// the quote button stays until the questions end. On phones and tablets it is
// plain type as wide as the photo under it, and nothing sticks (Saba, same
// day). A sticky grid item is held by the whole grid and not by its own row,
// so the title sticks inside a box that fills the row.
export function MenuSign({ children }: { children?: React.ReactNode }) {
  const [open, setOpen] = useState(menuParts[0].id)

  return (
    <section aria-labelledby="menu-title" className="pt-7 pb-16 sm:pt-9 lg:pt-6 lg:pb-24">
      <div className="mx-auto max-w-[86rem] px-5 sm:px-8 lg:grid lg:grid-cols-[minmax(0,1fr)_min(36rem,41vw)_minmax(0,1fr)] lg:gap-x-8 lg:px-6 xl:gap-x-12 xl:px-10 2xl:gap-x-14">
        <div className="@container mb-7 sm:mb-9 lg:col-start-1 lg:row-start-1 lg:mr-[-4.4rem] lg:mb-0 lg:-ml-4 lg:[container-type:normal] xl:mr-[-5.75rem] xl:-ml-6 2xl:mr-[-6.4rem]">
          <h1
            id="menu-title"
            className="font-display text-[min(8.8cqi,3.75rem)] leading-[1.02] tracking-[0.01em] text-sage-ink uppercase lg:sticky lg:top-36 lg:z-10 lg:my-7 lg:px-4 lg:pt-6.5 lg:pb-6 lg:text-[min(4.2vw,3.75rem,8svh)] lg:leading-[0.98] xl:px-6 xl:pt-8.5 xl:pb-8"
          >
            <span aria-hidden className="sj-glass absolute inset-0 -z-10 hidden rounded-[1.5rem] [--glass-tint:0.5] lg:block" />
            Coffee cart catering <span className="block text-sage-deep">Sweet June Coffee menu</span>
          </h1>
        </div>

        <div className="grid md:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)] md:grid-rows-[auto_1fr] md:gap-x-10 lg:contents">
          <div className="relative aspect-[10/11.4] overflow-hidden rounded-[1.6rem] bg-paper-2 sm:aspect-[10/9.6] md:aspect-[3/4] lg:col-start-2 lg:row-start-1">
            <Image
              src="/photos/menu/sweet-june-wavy-menu-sign.webp"
              alt="Sweet June Coffee’s own menu sign on the cart’s wooden counter, a white frame with a thick wavy line around the menu, and a latte with a heart in the foam in front of it"
              width={1200}
              height={1600}
              preload
              sizes="(min-width: 1024px) min(36rem, 41vw), (min-width: 768px) 48vw, 92vw"
              className="absolute inset-x-0 top-0 h-auto w-full"
            />
            <SignWords part={open} />
            <Image
              src="/photos/menu/signature-drinks-sign-for-the-bride-and-groom.webp"
              alt="A round-topped wooden Signature Drinks sign, The Bride with a vanilla latte and The Groom with a honey lavender latte, with a latte in front of it"
              fill
              sizes="(min-width: 1024px) min(36rem, 41vw), (min-width: 768px) 48vw, 92vw"
              aria-hidden={open !== signature.id}
              className={cn(
                "object-cover object-[50%_72%] transition-opacity duration-500 ease-out motion-reduce:transition-none",
                open === signature.id ? "opacity-100" : "opacity-0",
              )}
            />
          </div>

          <div className="mt-4 flex flex-wrap gap-x-5 md:col-start-2 md:row-span-2 md:row-start-1 md:-mt-3.5 md:grid md:grid-cols-1 md:grid-rows-[repeat(5,auto)_0fr_auto_1fr] lg:col-start-3 lg:row-span-1 lg:h-[min(48.875rem,54.6vw_+_0.875rem,100svh_-_7.375rem)] lg:grid-rows-[repeat(5,auto)_1fr_auto]">
            {menuParts.map((p) => (
              <Part key={p.id} id={p.id} name={p.name} note={p.note} on={open === p.id} choose={setOpen}>
                <Drinks drinks={p.drinks} />
              </Part>
            ))}
            <Part id={signature.id} name={signature.name} note={signature.note} on={open === signature.id} choose={setOpen}>
              <p className="text-[0.97rem] leading-[1.6] text-pretty text-ink-2">{signature.text}</p>
              <p className="mt-2.5 text-[0.97rem] leading-[1.6] text-pretty text-ink-2">{signature.seen}</p>
            </Part>
          </div>

          {/* on desktop as tall as the photo, or less when the window is short */}
          <div className="mt-7 md:col-start-1 md:row-start-2 lg:sticky lg:top-[7.25rem] lg:row-span-2 lg:row-start-1 lg:mt-0 lg:flex lg:h-[max(29rem,min(48rem,54.6vw,100svh_-_8.25rem))] lg:flex-col lg:justify-end">
            <p className="max-w-[26rem] text-[1.02rem] leading-[1.65] text-pretty text-ink-2 lg:text-[0.97rem] xl:text-[1.02rem]">{menuIntro}</p>
            <QuoteButton size="lg" className="mt-6 max-sm:w-full lg:self-start lg:max-xl:px-5" />
          </div>
        </div>

        {children}
      </div>
    </section>
  )
}

function Part({
  id,
  name,
  note,
  on,
  choose,
  children,
}: {
  id: string
  name: string
  note: string
  on: boolean
  choose: (id: string) => void
  children: React.ReactNode
}) {
  return (
    <div className="contents">
      <h2 className={cn("order-1 md:border-b md:transition-colors md:duration-300", on ? "md:border-transparent" : "md:border-line")}>
        <button
          type="button"
          id={`${id}-name`}
          aria-expanded={on}
          aria-controls={id}
          aria-disabled={on || undefined}
          onClick={() => choose(id)}
          className={cn(
            "group/part flex min-h-11 items-center justify-between gap-3 text-left font-display text-[clamp(1.15rem,5.1vw,1.36rem)] leading-[1.15] outline-offset-2 transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-sage-deep md:w-full md:py-3.5 md:text-[1.75rem] lg:text-[clamp(1.5rem,2.2vw,1.95rem)]",
            on ? "cursor-default text-sage-ink" : "text-sage-deep hover:text-sage-ink",
          )}
        >
          <span className="relative">
            {name}
            <span aria-hidden className={cn("absolute inset-x-0 top-full mt-1.5 h-px bg-sage/55 transition-opacity duration-300 md:hidden", on && "opacity-0")} />
            <Wave on={on} />
          </span>
          <svg
            aria-hidden
            viewBox="0 0 20 20"
            className={cn("size-4.5 shrink-0 text-sage-deep transition-opacity duration-300 max-md:hidden", on ? "opacity-0" : "opacity-60 group-hover/part:opacity-100")}
          >
            <path d="M10 3.5v13M3.5 10h13" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
      </h2>
      <div
        id={id}
        role="region"
        aria-labelledby={`${id}-name`}
        inert={!on}
        className={cn(
          "order-2 grid basis-full transition-[grid-template-rows,opacity,visibility] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none md:col-start-1 md:row-start-7 md:grid-rows-[1fr] md:self-start md:transition-[opacity,visibility]",
          on ? "grid-rows-[1fr] md:delay-150" : "invisible grid-rows-[0fr] opacity-0 md:duration-150",
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="pt-3 md:pt-7">
            <p className="mb-3 text-[0.95rem] text-[#8a6526]">{note}</p>
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}

function Drinks({ drinks }: { drinks: Drink[] }) {
  const said = drinks.some((d) => d.text)
  return (
    <ul className={said ? "grid gap-3.5" : "grid grid-cols-2 gap-x-5 gap-y-2.5"}>
      {drinks.map((d) => (
        <li key={d.name}>
          <h3 className="text-[1.02rem] font-semibold text-sage-ink">
            {d.name}
            {d.seasonal && <span className="ml-2.5 text-[0.86rem] font-medium text-[#8a6526]">Seasonal</span>}
          </h3>
          {d.text && <p className="mt-0.5 text-[0.95rem] leading-[1.5] text-pretty text-ink-2">{d.text}</p>}
        </li>
      ))}
    </ul>
  )
}

// the sign's wavy line, drawn under the open name
function Wave({ on }: { on: boolean }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 600 8"
      preserveAspectRatio="xMinYMid slice"
      className={cn(
        "absolute top-full left-0 mt-0.5 h-2 w-full transition-[clip-path] duration-500 ease-[cubic-bezier(0.45,0,0.2,1)] motion-reduce:transition-none",
        on ? "[clip-path:inset(0_0_0_0)] delay-150" : "[clip-path:inset(0_100%_0_0)]",
      )}
    >
      <path d={WAVE} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}
const WAVE = `M1 4${Array.from({ length: 24 }, () => "q6.25 -5 12.5 0t12.5 0").join("")}`
