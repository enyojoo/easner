/* eslint-disable @next/next/no-img-element -- static 3:2 flag PNGs, sized by the caller; next/image adds nothing here */
import { cn } from "@/lib/utils"

/**
 * The same flags Business and the Easner app show (/public/flags/{iso}.png, synced by
 * scripts/sync-affiliate-countries.mjs): 3:2, 2px radius, a 10% foreground hairline so pale flags keep their edge.
 */
export function CountryFlag({ code, size = 22, className }: { code: string; size?: number; className?: string }) {
  const height = Math.round((size * 2) / 3)
  return (
    <img
      src={`/flags/${code.toLowerCase()}.png`}
      alt=""
      aria-hidden="true"
      width={size}
      height={height}
      loading="lazy"
      decoding="async"
      className={cn("shrink-0 rounded-[2px] object-cover outline outline-1 -outline-offset-1 outline-foreground/10", className)}
      style={{ width: size, height }}
    />
  )
}
