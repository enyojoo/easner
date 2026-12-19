"use client"

import { Users } from "lucide-react"
import { formatUsdCents } from "@easner/shared"
import { PortalShell } from "@/components/layout/portal-shell"
import { Card } from "@/components/ui/card"
import { EmptyState } from "@/components/ui/empty-state"
import { PageHeader } from "@/components/ui/page-header"
import { TableSkeleton } from "@/components/ui/skeleton"
import { StatusBadge } from "@/components/ui/status-badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { formatMonth, useReferrals } from "@/lib/queries"

const COLUMNS = ["Account", "Country", "Joined", "Status", "Earned"]

export default function ReferralsPage() {
  const referrals = useReferrals()
  const rows = referrals.data

  return (
    <PortalShell>
      <PageHeader title="Referrals" description="Accounts opened from your links. Names, emails and business names are never shown." />
      {rows && rows.length > 0 ? (
        <p className="mt-6 text-[13px] text-muted-foreground" aria-live="polite">
          {rows.length === 1 ? "1 referral" : `${rows.length.toLocaleString("en-US")} referrals`}
        </p>
      ) : null}
      <Card padding="none" className={rows && rows.length > 0 ? "mt-3" : "mt-6"}>
        {!rows ? (
          referrals.isError ? (
            <EmptyState title="Couldn’t load your referrals" message="Check your connection and reload the page." />
          ) : (
            <TableSkeleton columns={COLUMNS} label="Loading referrals" />
          )
        ) : rows.length === 0 ? (
          <EmptyState icon={Users} title="No referrals yet" message="When someone opens an account from your link, they show up here." />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                {COLUMNS.map((column) => (
                  <TableHead key={column} className={column === "Earned" ? "text-right" : undefined}>
                    {column}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.id}>
                  <TableCell>{row.account_type === "business" ? "Business" : "Personal"}</TableCell>
                  <TableCell>{row.country ?? "–"}</TableCell>
                  <TableCell className="tabular-nums text-muted-foreground">{formatMonth(row.signed_up_at)}</TableCell>
                  <TableCell>
                    <StatusBadge kind="referral" status={row.status} />
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{formatUsdCents(row.earned)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>
      <p className="mt-3 text-[13px] text-muted-foreground">
        A referral is Signed up, then Verified once the account is checked. Earning starts with its first fee and runs for 12 months.
      </p>
    </PortalShell>
  )
}
