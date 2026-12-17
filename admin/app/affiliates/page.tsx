"use client"

import { useEffect, useState } from "react"
import { PageHeader } from "@/components/ui/page-header"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { affiliateDb } from "@/lib/affiliate"
import { useAuth } from "@/lib/auth-context"
import { permissionsFor } from "@/lib/roles"

type Row = {
  id: string
  name: string
  email: string
  status: string
  code: string | null
  linked_account_id: string | null
  tax_form_status: string
  notes: string | null
}

export default function AffiliatesPage() {
  const { role } = useAuth()
  const { canReviewAffiliates } = permissionsFor(role)
  const [rows, setRows] = useState<Row[]>([])

  const load = () => {
    void affiliateDb()
      .from("affiliates")
      .select("id, name, email, status, code, linked_account_id, tax_form_status, notes")
      .order("created_at", { ascending: false })
      .then(({ data }) => setRows((data as Row[]) ?? []))
  }

  useEffect(() => {
    load()
  }, [])

  const setStatus = async (id: string, status: string) => {
    await affiliateDb().from("affiliates").update({ status, updated_at: new Date().toISOString() }).eq("id", id)
    load()
  }

  return (
    <div>
      <PageHeader title="Affiliates" description="Codes, status, linked accounts, tax forms and notes." />
      <Table className="mt-6">
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Code</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Linked account</TableHead>
            <TableHead>Tax form</TableHead>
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
              <TableCell>{row.code ?? "–"}</TableCell>
              <TableCell>{row.status}</TableCell>
              <TableCell>{row.linked_account_id ?? "–"}</TableCell>
              <TableCell>{row.tax_form_status}</TableCell>
              <TableCell>
                {canReviewAffiliates && row.status === "approved" ? (
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => void setStatus(row.id, "suspended")}>
                      Suspend
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => void setStatus(row.id, "closed")}>
                      Close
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
