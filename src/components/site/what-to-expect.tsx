import { cn } from "@/lib/utils"

// "Book Sweet June Coffee! / What to Expect:" from the old /faqs and
// /bookthecart pages, kept as real headings, read as an itinerary instead of
// numbered steps (Saba: no 1-2-3): when, then what. The four lines are the
// old steps ("Fill out our quote form", "Receive an email from us with your
// free custom quote", "Approve and book the cart", "Enjoy your event!") with
// the 24-hour reply from the old thank-you page, the three syrups from the
// old /menu and the hour of setup from their FlashQuotes service.
const stops = [
  { when: "Today", what: "Fill out our quote form", note: "Your date, the place, how many guests and for how long." },
  { when: "Within 24 hours", what: "Receive your free custom quote", note: "By email, with everything for your event." },
  { when: "When you’re ready", what: "Approve and book the cart", note: "Then pick the three house-made syrups for your menu." },
  { when: "On the day", what: "Enjoy your event!", note: "We arrive an hour early to set up, and pour." },
]

export function WhatToExpect({ className, row }: { className?: string; /** the four steps side by side on large screens */ row?: boolean }) {
  if (row)
    return (
      <div className={className}>
        <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 border-b border-line pb-5">
          <h2 className="font-display text-[clamp(2rem,8vw,2.5rem)] leading-[0.98] tracking-[0.01em] text-sage-ink uppercase lg:text-[clamp(2.1rem,2.5vw,2.4rem)]">
            Book Sweet June Coffee
          </h2>
          <h3 className="text-[1.02rem] font-medium text-sage-deep">What to expect</h3>
        </div>
        <ol className="grid sm:grid-cols-2 sm:gap-x-10 lg:grid-cols-4 lg:gap-x-9">
          {stops.map((s) => (
            <li key={s.when} className="border-b border-line py-5 max-sm:last:border-b-0 sm:pt-6 lg:border-b-0 lg:pb-0">
              <p className="text-[0.92rem] font-medium text-[#8a6526]">{s.when}</p>
              <p className="mt-1.5 font-display text-[1.35rem] leading-[1.2] text-sage-ink">{s.what}</p>
              <p className="mt-1.5 text-[0.95rem] leading-[1.55] text-ink-2">{s.note}</p>
            </li>
          ))}
        </ol>
      </div>
    )
  return (
    <div className={cn("relative", className)}>
      <h2 className="font-display text-[clamp(2rem,8vw,2.5rem)] leading-[0.98] tracking-[0.01em] text-sage-ink uppercase lg:text-[clamp(2.3rem,2.8vw,2.7rem)]">
        Book Sweet June Coffee
      </h2>
      <h3 className="mt-3 text-[0.7rem] font-semibold tracking-[0.22em] text-sage-deep uppercase">What to expect</h3>
      <ol className="mt-6 border-t border-line">
        {stops.map((s) => (
          <li key={s.when} className="grid gap-1 border-b border-line py-4 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-6 sm:py-5">
            <span className="flex items-center gap-2.5 pt-1 text-[0.68rem] font-semibold tracking-[0.2em] text-sage-deep uppercase">
              <span aria-hidden className="size-2 rounded-full bg-honey" />
              {s.when}
            </span>
            <span>
              <span className="block font-display text-[1.35rem] leading-[1.2] text-sage-ink">{s.what}</span>
              <span className="mt-1 block text-[0.95rem] leading-[1.55] text-ink-2">{s.note}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}
