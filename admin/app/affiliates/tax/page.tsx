"use client"

import { useMemo, useState } from "react"
import { Download, FileSpreadsheet } from "lucide-react"
import { toast } from "sonner"
import { formatUsdCents } from "@easner/shared"
import { SimpleTableSkeleton } from "@/components/admin-skeletons"
import { AffiliateStatusBadge } from "@/components/affiliates/affiliate-status-badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { EmptyState } from "@/components/ui/empty-state"
import { FilterTabs } from "@/components/ui/filter-tabs"
import { PageHeader } from "@/components/ui/page-header"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useAffiliateActivity, useAffiliates } from "@/lib/affiliate-queries"

const COLUMNS = ["Affiliate", "Tax form", "Form", "Tax ID", "Paid in year"]

function csv(value: string) {
  return `"${value.replaceAll('"', '""')}"`
}

/** US affiliates only: the 1099-NEC list. */
function isUs(country: string) {
  const value = country.trim().toUpperCase()
  return value === "US" || value === "USA" || value === "UNITED STATES" || value === "UNITED STATES OF AMERICA"
}

export default function TaxExportPage() {
  const thisYear = new Date().getUTCFullYear()
  const years = [thisYear, thisYear - 1, thisYear - 2].map(String)
  const [year, setYear] = useState(String(thisYear))
  const affiliates = useAffiliates()
  const activity = useAffiliateActivity()

  const rows = useMemo(() => {
    if (!affiliates.data || !activity.data) return null
    return affiliates.data
      .filter((row) => isUs(row.country))
      .map((row) => ({
        ...row,
        paid: activity.data.payouts
          .filter((payout) => payout.affiliate_id === row.id && (payout.status === "completed" || payout.status === "paid") && payout.created_at.startsWith(year))
          .reduce((sum, payout) => sum + payout.amount_cents, 0),
      }))
      .filter((row) => row.paid > 0)
      .sort((a, b) => b.paid - a.paid)
  }, [affiliates.data, activity.data, year])

  const missing = rows?.filter((row) => row.tax_form_status !== "on_file").length ?? 0

  const download = () => {
    if (!rows) return
    try {
      const lines = ["affiliate_id,name,email,tax_form_type,tax_form_last4,total_paid_usd,total_paid_cents"]
      for (const row of rows) {
        lines.push(
          [row.id, csv(row.name), csv(row.email), row.tax_form_type ?? "", row.tax_form_last4 ?? "", (row.paid / 100).toFixed(2), String(row.paid)].join(","),
        )
      }
      const blob = new Blob([lines.join("\n")], { type: "text/csv" })
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = `affiliate-1099-nec-${year}.csv`
      link.click()
      URL.revokeObjectURL(url)
      toast.success(`${year} export downloaded`, { description: `${rows.length.toLocaleString("en-US")} US ${rows.length === 1 ? "affiliate" : "affiliates"}.` })
    } catch {
      toast.error("Couldn’t build the file. Try again.")
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tax export"
        description="What each US affiliate was paid in a year, for 1099-NEC filing. Only the last 4 digits of a tax ID are ever stored."
        actions={
          <Button type="button" size="sm" variant="primary" disabled={!rows || rows.length === 0} onClick={download}>
            <Download aria-hidden />
            Download CSV
          </Button>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <FilterTabs variant="pills" ariaLabel="Tax year" value={year} onChange={setYear} tabs={years.map((value) => ({ value, label: value }))} />
        {rows && missing > 0 ? (
          <p className="text-[13px] text-warning-text">
            {missing === 1 ? "1 affiliate has" : `${missing} affiliates have`} no tax form on file.
          </p>
        ) : null}
      </div>

      <Card padding="none" className="overflow-hidden">
        {!rows ? (
          affiliates.isError || activity.isError ? (
            <EmptyState title="Couldn’t load payouts" message="Check your connection and reload the page." />
          ) : (
            <SimpleTableSkeleton columns={COLUMNS} rows={3} label="Loading tax export" />
          )
        ) : rows.length === 0 ? (
          <EmptyState icon={FileSpreadsheet} title={`No US payouts in ${year}`} message="US affiliates paid in this year show here, ready to export." />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                {COLUMNS.map((column) => (
                  <TableHead key={column} className={column === "Paid in year" ? "text-right" : undefined}>
                    {column}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.id} className="h-14">
                  <TableCell>
                    <p className="text-sm font-medium text-foreground">{row.name}</p>
                    <p className="text-xs text-muted-foreground">{row.email}</p>
                  </TableCell>
                  <TableCell>
                    <AffiliateStatusBadge kind="tax" status={row.tax_form_status} />
                  </TableCell>
                  <TableCell>{row.tax_form_type ? row.tax_form_type.toUpperCase() : "–"}</TableCell>
                  <TableCell className="font-mono text-[13px]">{row.tax_form_last4 ? `•••• ${row.tax_form_last4}` : "–"}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatUsdCents(row.paid)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>
    </div>
  )
}
