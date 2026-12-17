"use client"

import { useEffect, useState } from "react"
import { Card, CardBody } from "@/components/ui/card"
import { affiliateDb } from "@/lib/affiliate"

export function AffiliatesCard() {
  const [stats, setStats] = useState({ clicks: 0, signups: 0, verified: 0, qualified: 0, owed: 0, paid: 0 })

  useEffect(() => {
    void (async () => {
      const db = affiliateDb()
      const [clicks, referrals, lines, payouts] = await Promise.all([
        db.from("clicks").select("id", { count: "exact", head: true }),
        db.from("referrals").select("status"),
        db.from("commission_lines").select("amount_cents"),
        db.from("payouts").select("amount_cents, status"),
      ])
      const refs = referrals.data ?? []
      setStats({
        clicks: clicks.count ?? 0,
        signups: refs.length,
        verified: refs.filter((row) => row.status === "verified" || row.status === "qualified").length,
        qualified: refs.filter((row) => row.status === "qualified").length,
        owed: (lines.data ?? []).reduce((sum, row) => sum + row.amount_cents, 0),
        paid: (payouts.data ?? []).filter((row) => row.status === "completed").reduce((sum, row) => sum + row.amount_cents, 0),
      })
    })()
  }, [])

  return (
    <Card>
      <CardBody className="grid gap-3">
        <h2 className="text-base font-semibold">Affiliates</h2>
        <dl className="grid grid-cols-2 gap-2 text-sm md:grid-cols-3">
          <div><dt className="text-muted-foreground">Clicks</dt><dd className="font-semibold tabular-nums">{stats.clicks}</dd></div>
          <div><dt className="text-muted-foreground">Sign-ups</dt><dd className="font-semibold tabular-nums">{stats.signups}</dd></div>
          <div><dt className="text-muted-foreground">Verified</dt><dd className="font-semibold tabular-nums">{stats.verified}</dd></div>
          <div><dt className="text-muted-foreground">Qualified</dt><dd className="font-semibold tabular-nums">{stats.qualified}</dd></div>
          <div><dt className="text-muted-foreground">Commission owed</dt><dd className="font-semibold tabular-nums">${(stats.owed / 100).toFixed(2)}</dd></div>
          <div><dt className="text-muted-foreground">Paid</dt><dd className="font-semibold tabular-nums">${(stats.paid / 100).toFixed(2)}</dd></div>
        </dl>
      </CardBody>
    </Card>
  )
}
