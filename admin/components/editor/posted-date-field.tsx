"use client"

import { useMemo, useState } from "react"
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"]

/** The latest day the site can show, in UTC, which is how the public date is formatted. */
function utcToday(): string {
  return new Date().toISOString().slice(0, 10)
}

function parts(day: string): { y: number; m: number; d: number } {
  const [y, m, d] = day.split("-").map(Number)
  return { y, m: m - 1, d }
}

function iso(y: number, m: number, d: number): string {
  return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`
}

function dayLabel(day: string): string {
  const { y, m, d } = parts(day)
  return new Date(Date.UTC(y, m, d)).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  })
}

/** A month grid in the admin’s own chrome, instead of the browser’s date popup. */
export function PostedDateField({
  value,
  disabled,
  onChange,
}: {
  value: string
  disabled?: boolean
  onChange: (day: string) => void
}) {
  const max = utcToday()
  const selected = parts(value)
  const [open, setOpen] = useState(false)
  const [cursor, setCursor] = useState({ y: selected.y, m: selected.m })

  const cells = useMemo(() => {
    const pad = (new Date(Date.UTC(cursor.y, cursor.m, 1)).getUTCDay() + 6) % 7
    const count = new Date(Date.UTC(cursor.y, cursor.m + 1, 0)).getUTCDate()
    const days: Array<number | null> = Array.from({ length: pad }, () => null)
    for (let d = 1; d <= count; d++) days.push(d)
    while (days.length % 7) days.push(null)
    return days
  }, [cursor])

  const monthLabel = new Date(Date.UTC(cursor.y, cursor.m, 1)).toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  })
  const next = new Date(Date.UTC(cursor.y, cursor.m + 1, 1))
  const canNext = iso(next.getUTCFullYear(), next.getUTCMonth(), 1).slice(0, 7) <= max.slice(0, 7)

  const shift = (delta: number) => {
    const moved = new Date(Date.UTC(cursor.y, cursor.m + delta, 1))
    setCursor({ y: moved.getUTCFullYear(), m: moved.getUTCMonth() })
  }
  const pick = (day: string) => {
    setOpen(false)
    if (day !== value) onChange(day)
  }

  return (
    <Popover
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen)
        if (nextOpen) setCursor({ y: selected.y, m: selected.m })
      }}
    >
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label="Posted date"
          disabled={disabled}
          className={cn(
            "flex h-12 w-fit items-center gap-3 rounded-md border border-input bg-background px-4 text-left text-[15px] tabular-nums text-foreground md:text-sm",
            "shadow-[inset_0_1px_0_0_color-mix(in_srgb,var(--foreground)_2%,transparent)]",
            "transition-[border-color,box-shadow] duration-150 hover:border-muted-foreground",
            "focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
            "disabled:pointer-events-none disabled:border-border/60 disabled:bg-muted/60 disabled:text-muted-foreground",
          )}
        >
          <span>{dayLabel(value)}</span>
          <Calendar className="size-4 text-muted-foreground" aria-hidden />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-3">
        <div className="mb-2 flex items-center justify-between gap-2">
          <button
            type="button"
            aria-label="Previous month"
            onClick={() => shift(-1)}
            className="grid size-8 place-items-center rounded-md text-muted-foreground hover:bg-muted/70 hover:text-foreground"
          >
            <ChevronLeft className="size-4" aria-hidden />
          </button>
          <span className="text-sm font-medium text-foreground">{monthLabel}</span>
          <button
            type="button"
            aria-label="Next month"
            disabled={!canNext}
            onClick={() => shift(1)}
            className="grid size-8 place-items-center rounded-md text-muted-foreground hover:bg-muted/70 hover:text-foreground disabled:pointer-events-none disabled:opacity-30"
          >
            <ChevronRight className="size-4" aria-hidden />
          </button>
        </div>
        <div className="grid grid-cols-7 gap-0.5 text-center" role="grid" aria-label={monthLabel}>
          {WEEKDAYS.map((name, index) => (
            <span key={`${name}-${index}`} className="py-1 text-[11px] font-medium text-muted-foreground" aria-hidden>
              {name}
            </span>
          ))}
          {cells.map((day, index) => {
            if (!day) return <span key={`empty-${index}`} />
            const dayIso = iso(cursor.y, cursor.m, day)
            const future = dayIso > max
            const isSelected = dayIso === value
            return (
              <button
                key={dayIso}
                type="button"
                role="gridcell"
                aria-selected={isSelected}
                aria-label={dayLabel(dayIso)}
                disabled={future}
                onClick={() => pick(dayIso)}
                className={cn(
                  "grid size-8 place-items-center rounded-md text-sm tabular-nums",
                  isSelected ? "bg-primary font-medium text-primary-foreground" : "text-foreground hover:bg-muted/70",
                  !isSelected && dayIso === max && "font-medium text-primary-text",
                  future && "pointer-events-none text-muted-foreground/40",
                )}
              >
                {day}
              </button>
            )
          })}
        </div>
        <div className="mt-2 flex justify-end">
          <button
            type="button"
            onClick={() => pick(max)}
            className="rounded-md px-2 py-1 text-sm font-medium text-primary-text hover:bg-muted/70"
          >
            Today
          </button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
