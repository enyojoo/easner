"use client"

import { useMemo, useState } from "react"
import { CalendarClock } from "lucide-react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { formatUsdCents } from "@easner/shared"
import { SimpleTableSkeleton } from "@/components/admin-skeletons"
import { AffiliateStatusBadge } from "@/components/affiliates/affiliate-status-badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { EmptyState } from "@/components/ui/empty-state"
import { PageHeader } from "@/components/ui/page-header"
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { affiliateAdminPost } from "@/lib/affiliate"
import { formatMonth } from "@/lib/affiliate-book"
import { affiliateKeys, useAffiliateNames, useRunLines, useRuns, type RunRow } from "@/lib/affiliate-queries"
import { useAuth } from "@/lib/auth-context"
import { formatListDate } from "@/lib/queries"
import { permissionsFor } from "@/lib/roles"
import { cn } from "@/lib/utils"

const RUN_COLUMNS = ["Month", "Status", "Approved"]
const LINE_COLUMNS = ["Affiliate", "Kind", "Rate", "Net revenue", "Commission"]
const KIND_LABEL: Record<string, string> = { revenue: "Revenue share", finder: "Finder’s fee", adjustment: "Adjustment" }

export default function RunsPage() {
  const queryClient = useQueryClient()
  const { role } = useAuth()
  const { canManageAffiliateMoney } = permissionsFor(role)
  const runs = useRuns()
  const names = useAffiliateNames()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [confirming, setConfirming] = useState<RunRow | null>(null)

  // Open the draft (or the latest run) until one is picked.
  const fallbackRun = runs.data?.find((run) => run.status === "draft") ?? runs.data?.[0] ?? null
  const selected = runs.data?.find((run) => run.id === selectedId) ?? fallbackRun
  const lines = useRunLines(selected?.id ?? null)
  const totals = useMemo(() => {
    const rows = lines.data ?? []
    return {
      net: rows.reduce((sum, row) => sum + row.net_cents, 0),
      commission: rows.reduce((sum, row) => sum + row.amount_cents, 0),
      affiliates: new Set(rows.map((row) => row.affiliate_id)).size,
    }
  }, [lines.data])

  const approve = useMutation({
    mutationFn: (run: RunRow) => affiliateAdminPost("/api/admin/approve-run", { month: run.month }),
    onSuccess: async (_, run) => {
      await queryClient.invalidateQueries({ queryKey: affiliateKeys.all })
      toast.success(`${formatMonth(run.month)} run approved`, { description: "Credits are on their way to each affiliate’s Easner account." })
      setConfirming(null)
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Couldn’t approve the run. Try again."),
  })

  return (
    <div className="space-y-6">
      <PageHeader
        title="Commission runs"
        description="Each month’s commission is drafted first. Nothing is credited until an Owner approves the run."
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
        <Card padding="none" className="h-fit overflow-hidden">
          {!runs.data ? (
            runs.isError ? (
              <EmptyState title="Couldn’t load runs" message="Check your connection and reload the page." />
            ) : (
              <SimpleTableSkeleton columns={RUN_COLUMNS} rows={3} label="Loading runs" />
            )
          ) : runs.data.length === 0 ? (
            <EmptyState icon={CalendarClock} title="No runs yet" message="Each month’s run is drafted on the 6th, for the month before." />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  {RUN_COLUMNS.map((column) => (
                    <TableHead key={column}>{column}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {runs.data.map((run) => (
                  <TableRow
                    key={run.id}
                    tabIndex={0}
                    aria-selected={run.id === selected?.id}
                    className={cn("h-14 cursor-pointer", run.id === selected?.id && "bg-surface-tint hover:bg-surface-tint")}
                    onClick={() => setSelectedId(run.id)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault()
                        setSelectedId(run.id)
                      }
                    }}
                  >
                    <TableCell className="font-medium tabular-nums">{formatMonth(run.month)}</TableCell>
                    <TableCell>
                      <AffiliateStatusBadge kind="run" status={run.status} />
                    </TableCell>
                    <TableCell className="tabular-nums text-muted-foreground">{formatListDate(run.approved_at)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </Card>

        <div className="space-y-3">
          {selected ? (
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-foreground">{formatMonth(selected.month)} lines</h2>
                <p className="text-[13px] text-muted-foreground">
                  {lines.data
                    ? `${totals.affiliates.toLocaleString("en-US")} ${totals.affiliates === 1 ? "affiliate" : "affiliates"} · ${formatUsdCents(totals.commission)} commission`
                    : "Loading lines"}
                </p>
              </div>
              {canManageAffiliateMoney && selected.status === "draft" ? (
                <Button type="button" variant="primary" size="sm" disabled={!lines.data} onClick={() => setConfirming(selected)}>
                  Approve run
                </Button>
              ) : null}
            </div>
          ) : null}
          {selected ? (
            <Card padding="none" className="overflow-hidden">
              {!lines.data ? (
                lines.isError ? (
                  <EmptyState title="Couldn’t load the lines" message="Check your connection and reload the page." />
                ) : (
                  <SimpleTableSkeleton columns={LINE_COLUMNS} rows={4} label="Loading lines" />
                )
              ) : lines.data.length === 0 ? (
                <EmptyState title="No commission this month" message="No referral paid Easner a fee in this month, so there’s nothing to credit." />
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      {LINE_COLUMNS.map((column) => (
                        <TableHead key={column} className={column === "Net revenue" || column === "Commission" || column === "Rate" ? "text-right" : undefined}>
                          {column}
                        </TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {lines.data.map((line) => (
                      <TableRow key={line.id}>
                        <TableCell>{names.get(line.affiliate_id)?.name ?? "Unknown affiliate"}</TableCell>
                        <TableCell>{KIND_LABEL[line.kind] ?? line.kind}</TableCell>
                        <TableCell className="text-right tabular-nums">{line.rate_bps != null ? `${line.rate_bps / 100}%` : "–"}</TableCell>
                        <TableCell className="text-right tabular-nums">{formatUsdCents(line.net_cents)}</TableCell>
                        <TableCell className="text-right tabular-nums">{formatUsdCents(line.amount_cents)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                  <TableFooter>
                    <TableRow>
                      <TableCell colSpan={3} className="font-semibold">
                        Total
                      </TableCell>
                      <TableCell className="text-right font-semibold tabular-nums">{formatUsdCents(totals.net)}</TableCell>
                      <TableCell className="text-right font-semibold tabular-nums">{formatUsdCents(totals.commission)}</TableCell>
                    </TableRow>
                  </TableFooter>
                </Table>
              )}
            </Card>
          ) : null}
          {!canManageAffiliateMoney ? <p className="text-[13px] text-muted-foreground">Only Owners approve runs.</p> : null}
        </div>
      </div>

      <ConfirmDialog
        open={confirming !== null}
        onOpenChange={(next) => (!next && !approve.isPending ? setConfirming(null) : undefined)}
        title={`Approve the ${confirming ? formatMonth(confirming.month) : ""} run?`}
        description={`${formatUsdCents(totals.commission)} is credited to ${totals.affiliates.toLocaleString("en-US")} ${totals.affiliates === 1 ? "affiliate" : "affiliates"}. Credits can’t be taken back from here; a clawback is the only way to reverse one.`}
        confirmLabel={`Approve and credit ${formatUsdCents(totals.commission)}`}
        pending={approve.isPending}
        onConfirm={() => (confirming ? approve.mutate(confirming) : undefined)}
      />
    </div>
  )
}
