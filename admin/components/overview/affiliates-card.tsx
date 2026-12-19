"use client"

import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { formatUsdCents } from "@easner/shared"
import { Card, CardBody } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { overviewTotals } from "@/lib/affiliate-book"
import { useAffiliateActivity, useAffiliates } from "@/lib/affiliate-queries"

/** The Affiliates card on Overview: program totals from the persisted cache, a skeleton only on a cold load. */
export function AffiliatesCard() {
  const affiliates = useAffiliates()
  const activity = useAffiliateActivity()
  const pending = (affiliates.data ?? []).filter((row) => row.status === "pending").length
  const totals = activity.data ? overviewTotals(activity.data, pending) : null

  const items: Array<[string, string | null]> = [
    ["Clicks", totals ? totals.clicks.toLocaleString("en-US") : null],
    ["Sign-ups", totals ? totals.signups.toLocaleString("en-US") : null],
    ["Verified", totals ? totals.verified.toLocaleString("en-US") : null],
    ["Earning", totals ? totals.qualified.toLocaleString("en-US") : null],
    ["Commission earned", totals ? formatUsdCents(totals.owed) : null],
    ["Paid out", totals ? formatUsdCents(totals.paid) : null],
  ]

  return (
    <Card>
      <CardBody className="grid gap-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-foreground">Affiliates</h2>
          <div className="flex items-center gap-3">
            {affiliates.data && pending > 0 ? (
              <Link
                href="/affiliates/applications"
                className="inline-flex h-6 items-center rounded-full bg-warning-surface px-2.5 text-xs font-medium text-warning-text"
              >
                {pending === 1 ? "1 application waiting" : `${pending} applications waiting`}
              </Link>
            ) : null}
            <Link href="/affiliates" className="inline-flex items-center gap-1 text-sm font-medium text-primary-text underline-offset-4 hover:underline">
              Open
              <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          </div>
        </div>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm md:grid-cols-3">
          {items.map(([label, value]) => (
            <div key={label} className="grid gap-0.5">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="font-semibold tabular-nums text-foreground">{value === null ? <Skeleton className="h-5 w-16" /> : value}</dd>
            </div>
          ))}
        </dl>
      </CardBody>
    </Card>
  )
}
