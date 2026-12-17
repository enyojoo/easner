"use client"

import { useEffect, useState } from "react"
import { PageHeader } from "@/components/ui/page-header"
import { affiliateDb } from "@/lib/affiliate"

export default function FraudPage() {
  const [items, setItems] = useState<string[]>([])

  useEffect(() => {
    void (async () => {
      const db = affiliateDb()
      const [{ data: affiliates }, { data: referrals }, { data: clicks }] = await Promise.all([
        db.from("affiliates").select("id, name, linked_account_id"),
        db.from("referrals").select("id, affiliate_id, account_id, status, dropped_reason"),
        db.from("clicks").select("affiliate_id, ip_ua_hash"),
      ])
      const notes: string[] = []
      for (const referral of referrals ?? []) {
        const affiliate = (affiliates ?? []).find((row) => row.id === referral.affiliate_id)
        if (affiliate?.linked_account_id && affiliate.linked_account_id === referral.account_id) {
          notes.push(`Self-referral match: ${affiliate.name} / ${referral.account_id}`)
        }
        if (referral.status === "fraud" || referral.dropped_reason === "self_referral") {
          notes.push(`Closed or dropped for fraud: ${referral.account_id} (${referral.status})`)
        }
      }
      const hashCounts = new Map<string, number>()
      for (const click of clicks ?? []) {
        const key = `${click.affiliate_id}:${click.ip_ua_hash}`
        hashCounts.set(key, (hashCounts.get(key) ?? 0) + 1)
      }
      for (const [key, count] of hashCounts) {
        if (count >= 20) notes.push(`Click-hash cluster ${key}: ${count} clicks`)
      }
      const clicksBy = new Map<string, number>()
      const signupsBy = new Map<string, number>()
      for (const click of clicks ?? []) clicksBy.set(click.affiliate_id, (clicksBy.get(click.affiliate_id) ?? 0) + 1)
      for (const referral of referrals ?? []) signupsBy.set(referral.affiliate_id, (signupsBy.get(referral.affiliate_id) ?? 0) + 1)
      for (const affiliate of affiliates ?? []) {
        const c = clicksBy.get(affiliate.id) ?? 0
        const s = signupsBy.get(affiliate.id) ?? 0
        if (c >= 50 && s / c > 0.4) notes.push(`Unusual click/signup ratio for ${affiliate.name}: ${s} sign-ups from ${c} clicks`)
      }
      setItems(notes)
    })()
  }, [])

  return (
    <div>
      <PageHeader title="Fraud review" description="Self-referral matches, click-hash clusters, fraud closures and unusual ratios." />
      <ul className="mt-6 grid gap-2 text-sm">
        {items.length === 0 ? <li>Nothing flagged.</li> : items.map((item) => <li key={item}>{item}</li>)}
      </ul>
    </div>
  )
}
