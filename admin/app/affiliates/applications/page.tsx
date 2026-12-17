"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { PageHeader } from "@/components/ui/page-header"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { affiliateAdminPost, affiliateDb } from "@/lib/affiliate"
import { useAuth } from "@/lib/auth-context"
import { permissionsFor } from "@/lib/roles"

type Row = { id: string; name: string; email: string; country: string; website: string | null; promotion: string | null; status: string }

export default function ApplicationsPage() {
  const { role } = useAuth()
  const { canReviewAffiliates } = permissionsFor(role)
  const [rows, setRows] = useState<Row[]>([])
  const [codes, setCodes] = useState<Record<string, string>>({})

  const load = () => {
    void affiliateDb()
      .from("affiliates")
      .select("id, name, email, country, website, promotion, status")
      .eq("status", "pending")
      .then(({ data }) => setRows((data as Row[]) ?? []))
  }
  useEffect(() => {
    load()
  }, [])

  return (
    <div>
      <PageHeader title="Applications" description="Approve with a code, or reject with a reason. Owners and editors." />
      {!canReviewAffiliates ? <p className="mt-4 text-sm text-muted-foreground">Writers can view affiliates but cannot review applications.</p> : null}
      <Table className="mt-6">
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Country</TableHead>
            <TableHead>Promotion</TableHead>
            <TableHead>Code</TableHead>
            <TableHead></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.id}>
              <TableCell>
                {row.name}
                <div className="text-xs text-muted-foreground">{row.email}</div>
              </TableCell>
              <TableCell>{row.country}</TableCell>
              <TableCell className="max-w-xs truncate">{row.promotion}</TableCell>
              <TableCell>
                <Input value={codes[row.id] ?? ""} onChange={(e) => setCodes({ ...codes, [row.id]: e.target.value })} placeholder="code" />
              </TableCell>
              <TableCell>
                {canReviewAffiliates ? (
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => void affiliateAdminPost("/api/admin/approve-affiliate", { id: row.id, code: codes[row.id] }).then(load)}>
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => void affiliateAdminPost("/api/admin/approve-affiliate", { id: row.id, reject: true, reason: "Not a fit" }).then(load)}
                    >
                      Reject
                    </Button>
                  </div>
                ) : null}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
