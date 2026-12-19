"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useAffiliates, useAlerts, useRuns } from "@/lib/affiliate-queries"
import { cn } from "@/lib/utils"

const LINKS = [
  { href: "/affiliates", label: "Affiliates" },
  { href: "/affiliates/applications", label: "Applications" },
  { href: "/affiliates/runs", label: "Commission runs" },
  { href: "/affiliates/payouts", label: "Payouts" },
  { href: "/affiliates/finder-fees", label: "Finder’s fees" },
  { href: "/affiliates/fraud", label: "Fraud review" },
  { href: "/affiliates/tax", label: "Tax export" },
  { href: "/affiliates/settings", label: "Settings" },
] as const

/** The Affiliates section's tabs (underline, like FilterTabs). Amber pills count what waits on someone. */
export function AffiliatesNav() {
  const pathname = usePathname()
  const affiliates = useAffiliates()
  const runs = useRuns()
  const alerts = useAlerts()
  const waiting: Record<string, number> = {
    "/affiliates/applications": (affiliates.data ?? []).filter((row) => row.status === "pending").length,
    "/affiliates/runs": (runs.data ?? []).filter((run) => run.status === "draft").length,
    "/affiliates/payouts": (alerts.data ?? []).filter((alert) => !alert.seen_at).length,
  }

  return (
    <nav aria-label="Affiliates" className="mb-6 flex items-center gap-1 overflow-x-auto shadow-[inset_0_-1px_0_var(--border)]">
      {LINKS.map((link) => {
        const active = pathname === link.href
        const count = waiting[link.href] ?? 0
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap px-3 text-sm font-medium transition-colors",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
              active ? "text-foreground shadow-[inset_0_-2px_0_var(--primary)]" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {link.label}
            {count > 0 ? (
              <span
                className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-warning-surface px-1.5 text-xs font-semibold tabular-nums text-warning-text"
                aria-label={`${count} waiting`}
              >
                {count}
              </span>
            ) : null}
          </Link>
        )
      })}
    </nav>
  )
}
