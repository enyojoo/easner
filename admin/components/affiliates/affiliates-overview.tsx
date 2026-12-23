"use client"

import Link from "next/link"
import { formatUsdCents } from "@easner/shared"
import { Card, CardBody } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { overviewTotals } from "@/lib/affiliate-book"
import { useAffiliateActivity, useAffiliates } from "@/lib/affiliate-queries"

/** Program totals for /affiliates: clicks, sign-ups, standing and money. */
export function AffiliatesOverview() {
  const affiliates = useAffiliates()
  const activity = useAffiliateActivity()
  const pending = (affiliates.data ?? []).filter((row) => row.status === "pending").length
  const totals = activity.data ? overviewTotals(activity.data, pending) : null
  const loading = (!affiliates.data && !affiliates.isError) || (!activity.data && !activity.isError)

  const items: Array<[string, string | null]> = [
    ["Clicks", totals ? totals.clicks.toLocaleString("en-US") : null],
    ["Sign-ups", totals ? totals.signups.toLocaleString("en-US") : null],
    ["Verified", totals ? totals.verified.toLocaleString("en-US") : null],
    ["Earning", totals ? totals.qualified.toLocaleString("en-US") : null],
    ["Commission earned", totals ? formatUsdCents(totals.owed) : null],
    ["Paid out", totals ? formatUsdCents(totals.paid) : null],
  ]

  if (affiliates.isError || activity.isError) return null

  return (
    <Card>
      <CardBody className="grid gap-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-foreground">Program</h2>
            <p className="text-[13px] leading-[18px] text-muted-foreground">Clicks, sign-ups, standing and money across every affiliate.</p>
          </div>
          {affiliates.data && pending > 0 ? (
            <Link
              href="/affiliates/applications"
              className="inline-flex h-6 items-center rounded-full bg-warning-surface px-2.5 text-xs font-medium text-warning-text"
            >
              {pending === 1 ? "1 application waiting" : `${pending} applications waiting`}
            </Link>
          ) : null}
        </div>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm md:grid-cols-3">
          {items.map(([label, value]) => (
            <div key={label} className="grid gap-0.5">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="font-semibold tabular-nums text-foreground">{loading || value === null ? <Skeleton className="h-5 w-16" /> : value}</dd>
            </div>
          ))}
        </dl>
      </CardBody>
    </Card>
  )
}
