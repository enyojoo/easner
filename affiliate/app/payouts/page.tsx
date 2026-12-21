"use client"

import { useEffect, useRef, useState } from "react"
import { Wallet } from "lucide-react"
import { toast } from "sonner"
import { useQueryClient } from "@tanstack/react-query"
import { formatUsdCents } from "@easner/shared"
import { PortalShell } from "@/components/layout/portal-shell"
import { Button } from "@/components/ui/button"
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card"
import { EmptyState } from "@/components/ui/empty-state"
import { PageHeader } from "@/components/ui/page-header"
import { TableSkeleton } from "@/components/ui/skeleton"
import { StatusBadge } from "@/components/ui/status-badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useAuth } from "@/lib/auth-context"
import { formatListDate, formatMonth, portalKeys, useCredits } from "@/lib/queries"
import { supabase } from "@/lib/supabase"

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

const CONNECT_SCRIPT = "https://js.easner.com/v1/connect.js"
const COLUMNS = ["Month", "Status", "Available from", "Amount"]

function loadConnect(): Promise<void> {
  if (window.EasnerConnect) return Promise.resolve()
  return new Promise((resolve, reject) => {
    const script = document.createElement("script")
    script.src = CONNECT_SCRIPT
    script.onload = () => resolve()
    script.onerror = () => reject(new Error("Couldn’t load Easner Connect. Check your connection and try again."))
    document.body.appendChild(script)
  })
}

async function accessToken() {
  return (await supabase.auth.getSession()).data.session?.access_token ?? ""
}

async function sessionSecret(): Promise<string> {
  const response = await fetch("/api/connect/session", { method: "POST", headers: { Authorization: `Bearer ${await accessToken()}` } })
  const json = (await response.json().catch(() => ({}))) as { client_secret?: string; error?: string }
  if (!response.ok || !json.client_secret) throw new Error(json.error || "Couldn’t start linking. Try again.")
  return json.client_secret
}

async function redeem(code: string, state: string) {
  const response = await fetch("/api/connect/redeem", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${await accessToken()}` },
    body: JSON.stringify({ code, state }),
  })
  if (!response.ok) {
    const json = (await response.json().catch(() => ({}))) as { error?: string }
    throw new Error(json.error || "Couldn’t link your Easner account. Try again.")
  }
}

export default function PayoutsPage() {
  const { affiliate, refresh } = useAuth()
  const queryClient = useQueryClient()
  const panelRef = useRef<HTMLDivElement>(null)
  const credits = useCredits()
  const rows = credits.data
  const linked = Boolean(affiliate?.linked_account_id)
  const [connecting, setConnecting] = useState(false)

  const afterLink = async () => {
    await refresh()
    await queryClient.invalidateQueries({ queryKey: portalKeys.all })
    toast.success("Easner account linked", { description: "Earnings are paid into it each month." })
  }

  // Back from the hosted link page with ?code=&state=.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const code = params.get("code")
    const state = params.get("state")
    if (!code || !state) return
    window.history.replaceState(window.history.state, "", "/payouts")
    void redeem(code, state)
      .then(afterLink)
      .catch((error: unknown) => toast.error(error instanceof Error ? error.message : "Couldn’t link your Easner account."))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!linked || !panelRef.current) return
    const element = panelRef.current
    let cancelled = false
    loadConnect()
      .then(() => {
        if (!cancelled) window.EasnerConnect?.panel(element, { clientSecret: sessionSecret })
      })
      .catch((error: unknown) => toast.error(error instanceof Error ? error.message : "Couldn’t load your payout details."))
    return () => {
      cancelled = true
    }
  }, [linked])

  const connect = async () => {
    setConnecting(true)
    try {
      const secret = await sessionSecret()
      await loadConnect()
      window.EasnerConnect?.connect({
        clientSecret: secret,
        onLinked: (code, state) => {
          void redeem(code, state)
            .then(afterLink)
            .catch((error: unknown) => toast.error(error instanceof Error ? error.message : "Couldn’t link your Easner account."))
        },
      })
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Couldn’t start linking. Try again.")
    } finally {
      setConnecting(false)
    }
  }

  return (
    <PortalShell>
      <PageHeader title="Payouts" description="Paid monthly in US dollars into your own Easner account." />
      {!linked ? (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Link your Easner account</CardTitle>
          </CardHeader>
          <CardBody className="grid gap-4">
            <p className="text-sm text-muted-foreground">
              Earnings are paid into an Easner account in your name. Linking takes a minute, and a tax form is needed before the first payout.
            </p>
            <div>
              <Button variant="primary" loading={connecting} onClick={() => void connect()}>
                Link your Easner account
              </Button>
            </div>
          </CardBody>
        </Card>
      ) : (
        <div id="easner-panel" ref={panelRef} className="mt-6" />
      )}

      <div className="mt-8 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-foreground">Monthly credits</h2>
          <p className="text-[13px] text-muted-foreground">Each month’s commission is 20% of net revenue. One credit per approved month, paid out once it’s available.</p>
        </div>
        {affiliate ? (
          <p className="flex items-center gap-2 text-[13px] text-muted-foreground">
            Tax form <StatusBadge kind="tax" status={affiliate.tax_form_status} />
          </p>
        ) : null}
      </div>
      <Card padding="none" className="mt-3">
        {!rows ? (
          credits.isError ? (
            <EmptyState title="Couldn’t load your credits" message="Check your connection and reload the page." />
          ) : (
            <TableSkeleton columns={COLUMNS} rows={3} label="Loading credits" />
          )
        ) : rows.length === 0 ? (
          <EmptyState icon={Wallet} title="No credits yet" message="Credits show here after a monthly commission run is approved." />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                {COLUMNS.map((column) => (
                  <TableHead key={column} className={column === "Amount" ? "text-right" : undefined}>
                    {column}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="tabular-nums">{formatMonth(row.month)}</TableCell>
                  <TableCell>
                    <StatusBadge kind="credit" status={row.status} />
                  </TableCell>
                  <TableCell className="tabular-nums text-muted-foreground">{row.status === "available" ? "Now" : formatListDate(row.available_at)}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatUsdCents(row.amount_cents)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>
    </PortalShell>
  )
}
