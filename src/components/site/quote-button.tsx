import { cn } from "@/lib/utils"
import { QUOTE_HREF, QUOTE_LABEL, QUOTE_LABEL_SHORT } from "@/lib/site"

// The one quote button (house rules 13 and 14): same words everywhere, solid
// Hazelnut on light grounds and milk on coloured ones, always going to a quote form: the homepage's by default,
// the one on the same page where a page has its own (the contact page).
export function QuoteButton({
  short = false,
  tone = "hazelnut",
  size = "md",
  href = QUOTE_HREF,
  className,
}: {
  short?: boolean
  tone?: "hazelnut" | "milk"
  size?: "sm" | "md" | "lg"
  href?: string
  className?: string
}) {
  return (
    <a
      href={href}
      className={cn(
        "group/quote inline-flex shrink-0 items-center justify-center gap-2.5 rounded-[0.8rem] font-medium tracking-[0.005em] whitespace-nowrap transition-[background-color,color,transform] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hazelnut active:translate-y-px",
        size === "sm" && "h-10 px-4 text-[0.9rem]",
        size === "md" && "h-12 px-5.5 text-[0.98rem]",
        size === "lg" && "h-14 px-7 text-[1.05rem]",
        tone === "hazelnut" && "bg-hazelnut text-milk hover:bg-espresso",
        tone === "milk" && "bg-milk text-espresso hover:bg-white",
        className,
      )}
    >
      {short ? QUOTE_LABEL_SHORT : QUOTE_LABEL}
      <svg
        aria-hidden
        viewBox="0 0 16 16"
        className="size-3.5 shrink-0 transition-transform duration-200 group-hover/quote:translate-y-0.5"
      >
        <path d="M8 2.5v10M3.5 8.5 8 13l4.5-4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </a>
  )
}
