import * as React from "react"
import { AlertCircle, CheckCircle2, Clock, Lock, Undo2, XCircle, type LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { getStatusPresentation, STATUS_BADGE_TONE_CLASS, type StatusIconName, type StatusKind } from "@/lib/affiliate-status"

const STATUS_ICONS: Record<StatusIconName, LucideIcon> = {
  "check-circle": CheckCircle2,
  clock: Clock,
  "x-circle": XCircle,
  "alert-circle": AlertCircle,
  undo: Undo2,
  lock: Lock,
}

/**
 * StatusBadge for affiliate records: the same pill as the admin's StatusBadge, with words and tones from the affiliate
 * status table (lib/affiliate-status.ts). `kind` picks the table: an affiliate's Pending is In review, a payout's is
 * Pending.
 */
export function AffiliateStatusBadge({
  kind,
  status,
  showIcon = true,
  className,
}: {
  kind: StatusKind
  status: string | null | undefined
  showIcon?: boolean
  className?: string
}) {
  const { label, tone, icon } = getStatusPresentation(kind, status)
  const Icon = showIcon && icon ? STATUS_ICONS[icon] : null
  return (
    <span
      data-slot="badge"
      data-tone={tone}
      className={cn(
        "inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden whitespace-nowrap",
        "rounded-full border border-transparent px-3 py-1 text-xs font-medium",
        "[&>svg]:pointer-events-none [&>svg]:size-3 [&>svg]:shrink-0",
        STATUS_BADGE_TONE_CLASS[tone],
        className,
      )}
    >
      {Icon ? <Icon strokeWidth={2.25} aria-hidden /> : null}
      {label}
    </span>
  )
}
