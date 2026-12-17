"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { PageHeader } from "@/components/ui/page-header"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { affiliateAdminPost, affiliateDb } from "@/lib/affiliate"
import { useAuth } from "@/lib/auth-context"
import { permissionsFor } from "@/lib/roles"

export default function RunsPage() {
  const { role } = useAuth()
  const { canManageAffiliateMoney } = permissionsFor(role)
  const [runs, setRuns] = useState<Array<{ id: string; month: string; status: string; approved_at: string | null }>>([])
  const [lines, setLines] = useState<Array<{ id: string; affiliate_id: string; amount_cents: number; net_cents: number; kind: string }>>([])

  const load = async () => {
    const { data } = await affiliateDb().from("commission_runs").select("id, month, status, approved_at").order("month", { ascending: false })
    setRuns(data ?? [])
    const draft = (data ?? []).find((run) => run.status === "draft")
    if (draft) {
      const { data: lineRows } = await affiliateDb().from("commission_lines").select("id, affiliate_id, amount_cents, net_cents, kind").eq("run_id", draft.id)
      setLines(lineRows ?? [])
    }
  }
  useEffect(() => {
    void load()
  }, [])

  return (
    <div>
      <PageHeader title="Commission runs" description="Draft lines are visible before an owner approves. Credits go out only after approval." />
      <Table className="mt-6">
        <TableHeader>
          <TableRow>
            <TableHead>Month</TableHead>
            <TableHead>Status</TableHead>
            <TableHead></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {runs.map((run) => (
            <TableRow key={run.id}>
              <TableCell>{run.month}</TableCell>
              <TableCell>{run.status}</TableCell>
              <TableCell>
                {canManageAffiliateMoney && run.status === "draft" ? (
                  <Button size="sm" onClick={() => void affiliateAdminPost("/api/admin/approve-run", { month: run.month }).then(load)}>
                    Approve
                  </Button>
                ) : null}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <h2 className="mt-8 text-base font-semibold">Draft lines</h2>
      <Table className="mt-3">
        <TableHeader>
          <TableRow>
            <TableHead>Affiliate</TableHead>
            <TableHead>Kind</TableHead>
            <TableHead>Net</TableHead>
            <TableHead>Commission</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {lines.map((line) => (
            <TableRow key={line.id}>
              <TableCell>{line.affiliate_id}</TableCell>
              <TableCell>{line.kind}</TableCell>
              <TableCell>${(line.net_cents / 100).toFixed(2)}</TableCell>
              <TableCell>${(line.amount_cents / 100).toFixed(2)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
