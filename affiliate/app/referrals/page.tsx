"use client"

import { useEffect, useState } from "react"
import { PortalShell } from "@/components/layout/portal-shell"
import { Card } from "@/components/ui/card"
import { EmptyState } from "@/components/ui/empty-state"
import { PageHeader } from "@/components/ui/page-header"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useAuth } from "@/lib/auth-context"
import { affiliateDb } from "@/lib/supabase"

type Row = {
  id: string
  account_type: string
  country: string | null
  signed_up_at: string
  status: string
  earned: number
}

export default function ReferralsPage() {
  const { affiliate } = useAuth()
  const [rows, setRows] = useState<Row[]>([])

  useEffect(() => {
    if (!affiliate) return
    void (async () => {
      const db = affiliateDb()
      const { data: referrals } = await db
        .from("referrals")
        .select("id, account_type, country, signed_up_at, status")
        .eq("affiliate_id", affiliate.id)
        .order("signed_up_at", { ascending: false })
      const { data: lines } = await db.from("commission_lines").select("referral_id, amount_cents").eq("affiliate_id", affiliate.id)
      const earned = new Map<string, number>()
      for (const line of lines ?? []) {
        if (!line.referral_id) continue
        earned.set(line.referral_id, (earned.get(line.referral_id) ?? 0) + line.amount_cents)
      }
      setRows(
        (referrals ?? []).map((row) => ({
          ...row,
          earned: earned.get(row.id) ?? 0,
        })),
      )
    })()
  }, [affiliate])

  return (
    <PortalShell>
      <PageHeader title="Referrals" description="Masked details only. Names, emails and business names are never shown." />
      <Card padding="none" className="mt-6">
      {rows.length === 0 ? (
        <EmptyState title="No referrals yet" message="When someone opens an account from your link, they show up here." />
      ) : (
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Type</TableHead>
            <TableHead>Country</TableHead>
            <TableHead>Joined</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Earned</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.id}>
              <TableCell>{row.account_type}</TableCell>
              <TableCell>{row.country ?? "–"}</TableCell>
              <TableCell>{row.signed_up_at.slice(0, 7)}</TableCell>
              <TableCell>{row.status}</TableCell>
              <TableCell>${(row.earned / 100).toFixed(2)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      )}
      </Card>
    </PortalShell>
  )
}
