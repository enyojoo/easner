"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { BellOff, Wallet } from "lucide-react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { formatUsdCents } from "@easner/shared"
import { SimpleTableSkeleton } from "@/components/admin-skeletons"
import { AffiliateStatusBadge } from "@/components/affiliates/affiliate-status-badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { EmptyState } from "@/components/ui/empty-state"
import { FilterTabs } from "@/components/ui/filter-tabs"
import { PageHeader } from "@/components/ui/page-header"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { affiliateDb } from "@/lib/affiliate"
import { formatMonth } from "@/lib/affiliate-book"
import { affiliateKeys, useAffiliateActivity, useAffiliateNames, useAlerts } from "@/lib/affiliate-queries"
import { errorMessage, formatListDate } from "@/lib/queries"

type PayoutFilter = "all" | "waiting" | "completed" | "failed"
const WAITING = new Set(["pending", "processing", "waiting_for_funds"])
const FAILED = new Set(["failed", "returned", "canceled", "cancelled"])
const COLUMNS = ["Affiliate", "Month", "Status", "Reason", "Created", "Amount"]

function matches(status: string, filter: PayoutFilter) {
  if (filter === "all") return true
  if (filter === "waiting") return WAITING.has(status)
  if (filter === "completed") return status === "completed" || status === "paid"
  return FAILED.has(status)
}

/** "payout_failed" → "Payout failed". */
function alertLabel(kind: string) {
  const text = kind.replace(/[_.]/g, " ").trim()
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : "Alert"
}

export default function PayoutsAdminPage() {
  const queryClient = useQueryClient()
  const activity = useAffiliateActivity()
  const alerts = useAlerts()
  const names = useAffiliateNames()
  const [filter, setFilter] = useState<PayoutFilter>("all")
  const payouts = activity.data?.payouts
  const visible = useMemo(() => (payouts ?? []).filter((row) => matches(row.status, filter)), [payouts, filter])
  const unseen = (alerts.data ?? []).filter((alert) => !alert.seen_at)

  const markSeen = useMutation({
    mutationFn: async (ids: string[]) => {
      const { error } = await affiliateDb().from("alerts").update({ seen_at: new Date().toISOString() }).in("id", ids)
      if (error) throw error
    },
    onSuccess: async (_, ids) => {
      await queryClient.invalidateQueries({ queryKey: affiliateKeys.alerts() })
      toast.success(ids.length === 1 ? "Alert cleared" : `${ids.length} alerts cleared`)
    },
    onError: (error) => toast.error(errorMessage(error, "Couldn’t clear the alert. Try again.")),
  })

  const count = (value: PayoutFilter) => (payouts ? payouts.filter((row) => matches(row.status, value)).length : undefined)

  return (
    <div className="space-y-6">
      <PageHeader title="Payouts and alerts" description="Monthly payouts through Easner Connect: what’s waiting for funds, what failed and why." />

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <CardTitle className="text-base">Alerts</CardTitle>
            <CardDescription>Failures, restricted payees and payouts waiting for funds.</CardDescription>
          </div>
          {unseen.length > 1 ? (
            <Button type="button" size="sm" variant="outline" loading={markSeen.isPending} onClick={() => markSeen.mutate(unseen.map((alert) => alert.id))}>
              Clear all
            </Button>
          ) : null}
        </CardHeader>
        <CardContent>
          {!alerts.data ? (
            alerts.isError ? (
              <p className="text-sm text-muted-foreground">Couldn’t load alerts.</p>
            ) : (
              <div className="grid gap-3 py-1" aria-busy="true" aria-label="Loading alerts">
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            )
          ) : unseen.length === 0 ? (
            <div className="flex items-center gap-3 py-2 text-sm text-muted-foreground">
              <BellOff className="size-4" aria-hidden />
              No open alerts.
            </div>
          ) : (
            <ul className="grid">
              {unseen.map((alert) => (
                <li key={alert.id} className="flex items-center gap-4 border-b border-border/60 py-3 last:border-b-0">
                  <span className="inline-flex shrink-0 items-center rounded-full bg-warning-surface px-3 py-1 text-xs font-medium text-warning-text">{alertLabel(alert.kind)}</span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-foreground">{alert.message}</p>
                    <p className="text-xs text-muted-foreground">
                      {alert.affiliate_id ? (
                        <Link href={`/affiliates?id=${alert.affiliate_id}`} className="font-medium text-primary-text underline-offset-4 hover:underline">
                          {names.get(alert.affiliate_id)?.name ?? "Open affiliate"}
                        </Link>
                      ) : (
                        "Program"
                      )}{" "}
                      · {formatListDate(alert.created_at)}
                    </p>
                  </div>
                  <Button type="button" size="sm" variant="ghost" disabled={markSeen.isPending} onClick={() => markSeen.mutate([alert.id])}>
                    Clear
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <div className="space-y-4">
        <FilterTabs
          variant="pills"
          ariaLabel="Filter payouts"
          value={filter}
          onChange={setFilter}
          tabs={[
            { value: "all", label: "All", count: count("all") },
            { value: "waiting", label: "Waiting", count: count("waiting") },
            { value: "completed", label: "Paid", count: count("completed") },
            { value: "failed", label: "Failed or returned", count: count("failed") },
          ]}
        />
        <Card padding="none" className="overflow-hidden">
          {!payouts ? (
            activity.isError ? (
              <EmptyState title="Couldn’t load payouts" message="Check your connection and reload the page." />
            ) : (
              <SimpleTableSkeleton columns={COLUMNS} label="Loading payouts" />
            )
          ) : visible.length === 0 ? (
            filter === "all" ? (
              <EmptyState icon={Wallet} title="No payouts yet" message="Payouts go out on the 1st of each month to affiliates with a linked account, a tax form on file and at least the minimum payout available." />
            ) : (
              <EmptyState
                title="No payouts here"
                message="Nothing matches this filter."
                actions={
                  <Button type="button" size="sm" variant="outline" onClick={() => setFilter("all")}>
                    Show all
                  </Button>
                }
              />
            )
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  {COLUMNS.map((column) => (
                    <TableHead key={column} className={column === "Amount" ? "text-right" : undefined}>
                      {column}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {visible.map((row) => (
                  <TableRow key={row.id} className="h-14">
                    <TableCell>
                      <Link href={`/affiliates?id=${row.affiliate_id}`} className="font-medium text-foreground underline-offset-4 hover:underline">
                        {names.get(row.affiliate_id)?.name ?? "Unknown affiliate"}
                      </Link>
                    </TableCell>
                    <TableCell className="tabular-nums">{formatMonth(row.month)}</TableCell>
                    <TableCell>
                      <AffiliateStatusBadge kind="payout" status={row.status} />
                    </TableCell>
                    <TableCell className="max-w-xs truncate text-muted-foreground">{row.reason ?? "–"}</TableCell>
                    <TableCell className="tabular-nums text-muted-foreground">{formatListDate(row.created_at)}</TableCell>
                    <TableCell className="text-right tabular-nums">{formatUsdCents(row.amount_cents)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </Card>
      </div>
    </div>
  )
}
