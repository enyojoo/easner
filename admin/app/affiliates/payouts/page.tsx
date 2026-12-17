"use client"

import { useEffect, useState } from "react"
import { PageHeader } from "@/components/ui/page-header"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { affiliateDb } from "@/lib/affiliate"

export default function PayoutsAdminPage() {
  const [payouts, setPayouts] = useState<Array<{ id: string; affiliate_id: string; amount_cents: number; status: string; reason: string | null }>>([])
  const [alerts, setAlerts] = useState<Array<{ id: string; kind: string; message: string; created_at: string }>>([])

  useEffect(() => {
    void affiliateDb()
      .from("payouts")
      .select("id, affiliate_id, amount_cents, status, reason")
      .order("created_at", { ascending: false })
      .then(({ data }) => setPayouts(data ?? []))
    void affiliateDb()
      .from("alerts")
      .select("id, kind, message, created_at")
      .order("created_at", { ascending: false })
      .then(({ data }) => setAlerts(data ?? []))
  }, [])

  return (
    <div>
      <PageHeader title="Payouts and alerts" description="Connect payouts, waiting for funds, failures and restricted payees." />
      <h2 className="mt-6 text-base font-semibold">Alerts</h2>
      <ul className="mt-2 grid gap-2 text-sm">
        {alerts.map((alert) => (
          <li key={alert.id}>
            {alert.kind}: {alert.message}
          </li>
        ))}
      </ul>
      <Table className="mt-6">
        <TableHeader>
          <TableRow>
            <TableHead>Affiliate</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Reason</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {payouts.map((row) => (
            <TableRow key={row.id}>
              <TableCell>{row.affiliate_id}</TableCell>
              <TableCell>${(row.amount_cents / 100).toFixed(2)}</TableCell>
              <TableCell>{row.status}</TableCell>
              <TableCell>{row.reason ?? "–"}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
