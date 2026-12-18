"use client"

import { useEffect, useRef, useState } from "react"
import { PortalShell } from "@/components/layout/portal-shell"
import { Button } from "@/components/ui/button"
import { Card, CardBody } from "@/components/ui/card"
import { EmptyState } from "@/components/ui/empty-state"
import { PageHeader } from "@/components/ui/page-header"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useAuth } from "@/lib/auth-context"
import { affiliateDb, supabase } from "@/lib/supabase"

declare global {
  interface Window {
    EasnerConnect?: {
      connect: (options: {
        clientSecret: string
        onLinked?: (code: string, state: string) => void
      }) => void
      panel: (element: string | HTMLElement, options: { clientSecret: string | (() => Promise<string>) }) => void
    }
  }
}

export default function PayoutsPage() {
  const { affiliate, session, refresh } = useAuth()
  const panelRef = useRef<HTMLDivElement>(null)
  const [rows, setRows] = useState<Array<{ month: string | null; amount_cents: number; status: string }>>([])
  const linked = Boolean(affiliate?.linked_account_id)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const code = params.get("code")
    const state = params.get("state")
    const token = session?.access_token
    if (!code || !state || !token) return
    void fetch("/api/connect/redeem", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ code, state }),
    }).then(() => {
      window.history.replaceState(window.history.state, "", "/payouts")
      void refresh()
    })
  }, [session, refresh])

  useEffect(() => {
    if (!affiliate) return
    void affiliateDb()
      .from("credits")
      .select("month, amount_cents, status")
      .eq("affiliate_id", affiliate.id)
      .order("created_at", { ascending: false })
      .then(({ data }) => setRows(data ?? []))
  }, [affiliate])

  useEffect(() => {
    if (!linked || !panelRef.current) return
    const script = document.createElement("script")
    script.src = "https://js.easner.com/v1/connect.js"
    script.onload = () => {
      window.EasnerConnect?.panel(panelRef.current!, {
        clientSecret: async () => {
          const token = (await supabase.auth.getSession()).data.session?.access_token
          const response = await fetch("/api/connect/session", {
            method: "POST",
            headers: { Authorization: `Bearer ${token}` },
          })
          const json = await response.json()
          return json.client_secret
        },
      })
    }
    document.body.appendChild(script)
    return () => script.remove()
  }, [linked])

  const connect = async () => {
    const token = session?.access_token
    const response = await fetch("/api/connect/session", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    })
    const json = await response.json()
    if (!json.client_secret) return
    const start = () => {
      window.EasnerConnect?.connect({
        clientSecret: json.client_secret,
        onLinked: async (code, state) => {
          await fetch("/api/connect/redeem", {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
            body: JSON.stringify({ code, state }),
          })
        },
      })
    }
    if (window.EasnerConnect) start()
    else {
      const script = document.createElement("script")
      script.src = "https://js.easner.com/v1/connect.js"
      script.onload = start
      document.body.appendChild(script)
    }
  }

  return (
    <PortalShell>
      <PageHeader title="Payouts" description="Paid in US dollars through Easner Connect." />
      {!linked ? (
        <Card className="mt-6">
          <CardBody className="grid gap-4">
            <p className="text-sm text-muted-foreground">Connect your Easner account to receive earnings. A tax form is required before the first payment.</p>
            <div>
              <Button onClick={() => void connect()}>Connect your Easner account</Button>
            </div>
          </CardBody>
        </Card>
      ) : (
        <div id="easner-panel" ref={panelRef} className="mt-6" />
      )}
      <Card padding="none" className="mt-4">
      {rows.length === 0 ? (
        <EmptyState title="No payouts yet" message="Credits show here after a commission run is approved." />
      ) : (
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Month</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row, index) => (
            <TableRow key={`${row.month}-${index}`}>
              <TableCell>{row.month ?? "–"}</TableCell>
              <TableCell>${(row.amount_cents / 100).toFixed(2)}</TableCell>
              <TableCell>{row.status}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      )}
      </Card>
    </PortalShell>
  )
}
