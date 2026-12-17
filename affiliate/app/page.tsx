"use client"

import { useEffect, useState } from "react"
import { defaultAffiliateLink } from "@easner/shared"
import { KIT_DISCLOSURE } from "@easner/shared/affiliate-kit"
import { PortalShell } from "@/components/layout/portal-shell"
import { Button } from "@/components/ui/button"
import { Card, CardBody } from "@/components/ui/card"
import { PageHeader } from "@/components/ui/page-header"
import { useAuth } from "@/lib/auth-context"
import { affiliateDb } from "@/lib/supabase"

export default function DashboardPage() {
  const { affiliate } = useAuth()
  const [totals, setTotals] = useState({ clicks: 0, signups: 0, verified: 0, earned: 0, hold: 0, available: 0, paid: 0 })

  useEffect(() => {
    if (!affiliate) return
    void (async () => {
      const db = affiliateDb()
      const [clicks, referrals, lines, credits, payouts] = await Promise.all([
        db.from("clicks").select("id", { count: "exact", head: true }).eq("affiliate_id", affiliate.id),
        db.from("referrals").select("status").eq("affiliate_id", affiliate.id),
        db.from("commission_lines").select("amount_cents").eq("affiliate_id", affiliate.id),
        db.from("credits").select("amount_cents, status").eq("affiliate_id", affiliate.id),
        db.from("payouts").select("amount_cents, status").eq("affiliate_id", affiliate.id),
      ])
      const refs = referrals.data ?? []
      setTotals({
        clicks: clicks.count ?? 0,
        signups: refs.length,
        verified: refs.filter((row) => row.status === "verified" || row.status === "qualified").length,
        earned: (lines.data ?? []).reduce((sum, row) => sum + (row.amount_cents ?? 0), 0),
        hold: (credits.data ?? []).filter((row) => row.status === "on_hold" || row.status === "pending").reduce((sum, row) => sum + row.amount_cents, 0),
        available: (credits.data ?? []).filter((row) => row.status === "available").reduce((sum, row) => sum + row.amount_cents, 0),
        paid: (payouts.data ?? []).filter((row) => row.status === "completed").reduce((sum, row) => sum + row.amount_cents, 0),
      })
    })()
  }, [affiliate])

  const link = affiliate?.code ? defaultAffiliateLink(affiliate.code) : ""

  return (
    <PortalShell>
      <PageHeader title="Dashboard" description="Your link, results and earnings." />
      <Card className="mt-6">
        <CardBody className="grid gap-3">
          <p className="text-sm text-muted-foreground">{KIT_DISCLOSURE}</p>
          <p className="break-all font-medium">{link || "Your code is set when the application is approved."}</p>
          {link ? (
            <Button
              variant="outline"
              onClick={() => {
                void navigator.clipboard.writeText(link)
              }}
            >
              Copy link
            </Button>
          ) : null}
        </CardBody>
      </Card>
      <dl className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          ["Clicks", totals.clicks],
          ["Sign-ups", totals.signups],
          ["Verified", totals.verified],
          ["Earned", `$${(totals.earned / 100).toFixed(2)}`],
          ["On hold", `$${(totals.hold / 100).toFixed(2)}`],
          ["Available", `$${(totals.available / 100).toFixed(2)}`],
          ["Paid", `$${(totals.paid / 100).toFixed(2)}`],
        ].map(([label, value]) => (
          <Card key={String(label)}>
            <CardBody>
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="text-lg font-semibold tabular-nums">{value}</dd>
            </CardBody>
          </Card>
        ))}
      </dl>
    </PortalShell>
  )
}
