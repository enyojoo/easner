"use client"

import { useMemo } from "react"
import Link from "next/link"
import { ShieldCheck } from "lucide-react"
import { SimpleTableSkeleton } from "@/components/admin-skeletons"
import { AffiliateStatusBadge } from "@/components/affiliates/affiliate-status-badge"
import { Card } from "@/components/ui/card"
import { EmptyState } from "@/components/ui/empty-state"
import { PageHeader } from "@/components/ui/page-header"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { CLICK_CLUSTER_MIN, FRAUD_KIND_LABEL, RATIO_MAX, RATIO_MIN_CLICKS, fraudFlags } from "@/lib/affiliate-book"
import { useAffiliateActivity, useAffiliates } from "@/lib/affiliate-queries"

const COLUMNS = ["Flag", "Affiliate", "Standing", "What we saw"]

export default function FraudPage() {
  const affiliates = useAffiliates()
  const activity = useAffiliateActivity()
  const byId = useMemo(() => new Map((affiliates.data ?? []).map((row) => [row.id, row])), [affiliates.data])
  const flags = useMemo(() => (affiliates.data && activity.data ? fraudFlags(affiliates.data, activity.data) : null), [affiliates.data, activity.data])

  return (
    <div className="space-y-6">
      <PageHeader title="Fraud review" description="Self-referrals, fraud closures, click clusters and unusual sign-up rates. Open an affiliate to suspend them." />

      <Card padding="none" className="overflow-hidden">
        {!flags ? (
          affiliates.isError || activity.isError ? (
            <EmptyState title="Couldn’t run the checks" message="Check your connection and reload the page." />
          ) : (
            <SimpleTableSkeleton columns={COLUMNS} rows={3} label="Running fraud checks" />
          )
        ) : flags.length === 0 ? (
          <EmptyState icon={ShieldCheck} title="Nothing flagged" message="Every referral and click passes the checks below." />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                {COLUMNS.map((column) => (
                  <TableHead key={column}>{column}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {flags.map((flag) => {
                const affiliate = byId.get(flag.affiliateId)
                return (
                  <TableRow key={flag.key} className="h-14">
                    <TableCell>
                      <span className="inline-flex items-center rounded-full bg-destructive-surface px-3 py-1 text-xs font-medium text-destructive-text">
                        {FRAUD_KIND_LABEL[flag.kind]}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Link href={`/affiliates?id=${flag.affiliateId}`} className="font-medium text-foreground underline-offset-4 hover:underline">
                        {affiliate?.name ?? "Unknown affiliate"}
                      </Link>
                      {affiliate?.code ? <p className="font-mono text-xs text-muted-foreground">{affiliate.code}</p> : null}
                    </TableCell>
                    <TableCell>{affiliate ? <AffiliateStatusBadge kind="affiliate" status={affiliate.status} /> : "–"}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{flag.detail}</TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        )}
      </Card>

      <p className="max-w-3xl text-[13px] leading-5 text-muted-foreground">
        The checks: a referred account that is the affiliate’s own linked account; referrals closed for fraud or dropped as self-referrals; {CLICK_CLUSTER_MIN} or more
        clicks from one device and network; and more than {Math.round(RATIO_MAX * 100)}% of clicks becoming sign-ups once an affiliate has {RATIO_MIN_CLICKS} clicks.
      </p>
    </div>
  )
}
