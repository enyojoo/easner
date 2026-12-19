import { cn } from "@/lib/utils"

/** Cold-load placeholder. Shown only when this device has no cached data yet; never over cached rows. */
export function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("animate-pulse rounded-md bg-muted", className)} {...props} />
}

/** A table-shaped skeleton: the real header, then rows of bars. */
export function TableSkeleton({ columns, rows = 5, label }: { columns: string[]; rows?: number; label: string }) {
  return (
    <div aria-busy="true" aria-label={label} className="w-full">
      <div className="grid gap-4 border-b border-border/60 px-6 py-3" style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` }}>
        {columns.map((name) => (
          <span key={name} className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
            {name}
          </span>
        ))}
      </div>
      {Array.from({ length: rows }).map((_, index) => (
        <div
          key={index}
          className="grid h-14 items-center gap-4 border-b border-border/60 px-6 last:border-b-0"
          style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` }}
        >
          {columns.map((name, cell) => (
            <Skeleton key={name} className={cell === 0 ? "h-4 w-32" : "h-4 w-20"} />
          ))}
        </div>
      ))}
    </div>
  )
}
