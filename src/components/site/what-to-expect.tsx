import { cn } from "@/lib/utils"
import { h2Small, script } from "./type"

// "Book Sweet June Coffee! / What to Expect:" from the old /faqs and
// /bookthecart pages, kept as real headings (the second is the line of script
// over the first), read as an itinerary instead of numbered steps (Saba: no
// 1-2-3): when, then what. The four lines are the old steps ("Fill out our
// quote form", "Receive an email from us with your free custom quote",
// "Approve and book the cart", "Enjoy your event!") with the 24-hour reply
// from the old thank-you page, the three syrups from the old /menu and the
// hour of setup from their FlashQuotes service.
const stops = [
  { when: "Today", what: "Fill Out Our Quote Form", note: "Your date, the place, how many guests and for how long." },
  { when: "Within 24 hours", what: "Receive Your Free Custom Quote", note: "By email, with everything for your event." },
  { when: "When you’re ready", what: "Approve and Book the Cart", note: "Then pick the three house-made syrups for your menu." },
  { when: "On the day", what: "Enjoy Your Event!", note: "We arrive an hour early to set up, and pour." },
]

export function WhatToExpect({ className }: { className?: string }) {
  return (
    <div className={cn("relative", className)}>
      <div className="flex flex-col-reverse">
        <h2 className={`${h2Small} mt-1 text-espresso`}>Book Sweet June Coffee</h2>
        <h3 className={`${script} text-hazelnut`}>What to expect</h3>
      </div>
      <ol className="mt-6 border-t border-hazelnut/20">
        {stops.map((s) => (
          <li key={s.when} className="grid gap-1 border-b border-hazelnut/20 py-4 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-6 sm:py-5">
            <span className="text-[0.98rem] leading-[1.6] font-semibold text-hazelnut sm:pt-0.5">{s.when}</span>
            <span>
              <span className="block font-display text-[1.45rem] leading-[1.2] text-espresso">{s.what}</span>
              <span className="mt-1 block text-[0.97rem] leading-[1.55] text-ink-2">{s.note}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}
