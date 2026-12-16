import { cn } from "@/lib/utils"

// The wavy line from the frame of Sweet June's menu sign, drawn from the left
// under a chosen name: the open part of the menu, the page you are on.
export function Wave({ on, className }: { on: boolean; className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 600 8"
      preserveAspectRatio="xMinYMid slice"
      className={cn(
        "absolute top-full left-0 h-2 w-full transition-[clip-path] duration-500 ease-[cubic-bezier(0.45,0,0.2,1)] motion-reduce:transition-none",
        on ? "[clip-path:inset(0_0_0_0)]" : "[clip-path:inset(0_100%_0_0)]",
        className,
      )}
    >
      <path d={LINE} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}
const LINE = `M1 4${Array.from({ length: 24 }, () => "q6.25 -5 12.5 0t12.5 0").join("")}`
