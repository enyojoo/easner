"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { PageHeader } from "@/components/ui/page-header"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { affiliateDb } from "@/lib/affiliate"
import { useAuth } from "@/lib/auth-context"
import { permissionsFor } from "@/lib/roles"
import { supabase } from "@/lib/supabase"

export default function FinderFeesPage() {
  const { role, user } = useAuth()
  const { canManageAffiliateMoney } = permissionsFor(role)
  const [rows, setRows] = useState<Array<{ id: string; affiliate_id: string; amount_cents: number; note: string }>>([])
  const [affiliateId, setAffiliateId] = useState("")
  const [amount, setAmount] = useState("")
  const [note, setNote] = useState("")

  const load = () => {
    void affiliateDb()
      .from("finder_fees")
      .select("id, affiliate_id, amount_cents, note")
      .order("created_at", { ascending: false })
      .then(({ data }) => setRows(data ?? []))
  }
  useEffect(() => {
    load()
  }, [])

  const save = async () => {
    const cents = Math.round(Number(amount) * 100)
    await affiliateDb().from("finder_fees").insert({
      affiliate_id: affiliateId,
      amount_cents: cents,
      note,
      created_by: user?.id,
    })
    const { data } = await supabase.auth.getSession()
    await fetch(`${process.env.NEXT_PUBLIC_AFFILIATE_ORIGIN || "https://affiliate.easner.com"}/api/admin/finder-fee`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${data.session?.access_token}` },
      body: JSON.stringify({ affiliate_id: affiliateId }),
    }).catch(() => undefined)
    setAmount("")
    setNote("")
    load()
  }

  return (
    <div>
      <PageHeader title="Finder's fees" description="Owners enter a one-off credit for Gold, API or Agency deals. There is no default amount." />
      {canManageAffiliateMoney ? (
        <form
          className="mt-6 grid max-w-lg gap-3"
          onSubmit={(event) => {
            event.preventDefault()
            void save()
          }}
        >
          <Field label="Affiliate id">
            <Input value={affiliateId} onChange={(e) => setAffiliateId(e.target.value)} required />
          </Field>
          <Field label="Amount (USD)">
            <Input value={amount} onChange={(e) => setAmount(e.target.value)} required />
          </Field>
          <Field label="Note">
            <Input value={note} onChange={(e) => setNote(e.target.value)} required />
          </Field>
          <Button type="submit">Add finder's fee</Button>
        </form>
      ) : (
        <p className="mt-4 text-sm text-muted-foreground">Owners only.</p>
      )}
      <Table className="mt-8">
        <TableHeader>
          <TableRow>
            <TableHead>Affiliate</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead>Note</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.id}>
              <TableCell>{row.affiliate_id}</TableCell>
              <TableCell>${(row.amount_cents / 100).toFixed(2)}</TableCell>
              <TableCell>{row.note}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
