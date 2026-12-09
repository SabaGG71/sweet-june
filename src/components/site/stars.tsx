import { cn } from "@/lib/utils"

// Five honey stars, decoration only: the rating is always written out beside them.
export function Stars({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("flex gap-0.5 text-honey", className)}>
      {Array.from({ length: 5 }, (_, i) => (
        <svg key={i} viewBox="0 0 20 20" className="size-3.5 fill-current">
          <path d="M10 1.6l2.5 5.3 5.8.7-4.3 4 1.1 5.7L10 14.5l-5.1 2.8 1.1-5.7-4.3-4 5.8-.7z" />
        </svg>
      ))}
    </span>
  )
}
