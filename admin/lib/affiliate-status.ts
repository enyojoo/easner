/**
 * The affiliate status table (StatusBadge). One word per status, in its colour pair: green done,
 * amber waiting, red failed or refused, neutral idle or reversed. Blue is never a status.
 * The affiliate portal keeps the same table in affiliate/lib/status.ts; change both together.
 */
export type StatusTone = "success" | "warning" | "destructive" | "neutral"
export type StatusIconName = "check-circle" | "clock" | "x-circle" | "alert-circle" | "undo" | "lock"
export type StatusKind = "affiliate" | "referral" | "credit" | "payout" | "run" | "tax"

export type StatusPresentation = { label: string; tone: StatusTone; icon: StatusIconName | null }

const TABLE: Record<StatusKind, Record<string, StatusPresentation>> = {
  affiliate: {
    pending: { label: "In review", tone: "warning", icon: "clock" },
    approved: { label: "Approved", tone: "success", icon: "check-circle" },
    rejected: { label: "Rejected", tone: "destructive", icon: "x-circle" },
    suspended: { label: "Suspended", tone: "destructive", icon: "alert-circle" },
    closed: { label: "Closed", tone: "neutral", icon: "lock" },
  },
  referral: {
    signed_up: { label: "Signed up", tone: "neutral", icon: null },
    verified: { label: "Verified", tone: "warning", icon: "clock" },
    qualified: { label: "Earning", tone: "success", icon: "check-circle" },
    closed: { label: "Closed", tone: "neutral", icon: "lock" },
    fraud: { label: "Fraud", tone: "destructive", icon: "x-circle" },
    dropped: { label: "Not counted", tone: "neutral", icon: null },
  },
  credit: {
    pending: { label: "Pending", tone: "warning", icon: "clock" },
    on_hold: { label: "On hold", tone: "warning", icon: "clock" },
    available: { label: "Available", tone: "success", icon: "check-circle" },
    reversed: { label: "Reversed", tone: "neutral", icon: "undo" },
  },
  payout: {
    pending: { label: "Pending", tone: "warning", icon: "clock" },
    processing: { label: "Processing", tone: "warning", icon: "clock" },
    waiting_for_funds: { label: "Waiting for funds", tone: "warning", icon: "clock" },
    completed: { label: "Paid", tone: "success", icon: "check-circle" },
    paid: { label: "Paid", tone: "success", icon: "check-circle" },
    failed: { label: "Failed", tone: "destructive", icon: "x-circle" },
    returned: { label: "Returned", tone: "neutral", icon: "undo" },
    canceled: { label: "Canceled", tone: "neutral", icon: null },
    cancelled: { label: "Canceled", tone: "neutral", icon: null },
  },
  run: {
    draft: { label: "Draft", tone: "neutral", icon: null },
    approved: { label: "Approved", tone: "success", icon: "check-circle" },
  },
  tax: {
    missing: { label: "Missing", tone: "warning", icon: "alert-circle" },
    on_file: { label: "On file", tone: "success", icon: "check-circle" },
  },
}

/** Unknown values read as neutral, in sentence case, never as a raw key ("on_hold" → "On hold"). */
export function getStatusPresentation(kind: StatusKind, status: string | null | undefined): StatusPresentation {
  const key = (status ?? "").toLowerCase()
  return (
    TABLE[kind][key] ?? {
      label: key ? key.charAt(0).toUpperCase() + key.slice(1).replace(/_/g, " ") : "–",
      tone: "neutral",
      icon: null,
    }
  )
}

/** Soft pill fill + readable text per tone. */
export const STATUS_BADGE_TONE_CLASS: Record<StatusTone, string> = {
  success: "bg-success-surface text-success-text",
  warning: "bg-warning-surface text-warning-text",
  destructive: "bg-destructive-surface text-destructive-text",
  neutral: "bg-muted text-muted-foreground",
}
