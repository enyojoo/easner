"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { PageHeader } from "@/components/ui/page-header"
import { Textarea } from "@/components/ui/textarea"
import { affiliateDb } from "@/lib/affiliate"
import { useAuth } from "@/lib/auth-context"
import { permissionsFor } from "@/lib/roles"

export default function AffiliateSettingsPage() {
  const { role } = useAuth()
  const { canManageAffiliateMoney } = permissionsFor(role)
  const [settings, setSettings] = useState({ rate_bps: 2000, window_days: 90, hold_days: 60, min_payout_cents: 2000, commission_months: 12, notice_days: 30 })
  const [terms, setTerms] = useState("")
  const [assetTitle, setAssetTitle] = useState("")
  const [assetBody, setAssetBody] = useState("")

  useEffect(() => {
    void affiliateDb()
      .from("settings")
      .select("rate_bps, window_days, hold_days, min_payout_cents, commission_months, notice_days, current_terms_id")
      .eq("id", 1)
      .maybeSingle()
      .then(async ({ data }) => {
        if (data) setSettings(data)
        if (data?.current_terms_id) {
          const { data: termsRow } = await affiliateDb().from("terms_versions").select("body").eq("id", data.current_terms_id).maybeSingle()
          if (termsRow?.body) setTerms(termsRow.body)
        }
      })
  }, [])

  const save = async () => {
    await affiliateDb().from("settings").update({ ...settings, updated_at: new Date().toISOString() }).eq("id", 1)
  }

  const publishTerms = async () => {
    const { data: latest } = await affiliateDb().from("terms_versions").select("version").order("version", { ascending: false }).limit(1).maybeSingle()
    const version = (latest?.version ?? 1) + 1
    const { data } = await affiliateDb().from("terms_versions").insert({ version, body: terms }).select("id").single()
    if (data?.id) await affiliateDb().from("settings").update({ current_terms_id: data.id }).eq("id", 1)
  }

  const addAsset = async () => {
    await affiliateDb().from("assets").insert({ kind: "copy", title: assetTitle, body: assetBody, published: true })
    setAssetTitle("")
    setAssetBody("")
  }

  return (
    <div>
      <PageHeader
        title="Affiliate settings"
        description="Rate changes apply only to referrals that qualify after the change, and public copy still says 20% until notice and a marketing deploy."
      />
      {!canManageAffiliateMoney ? <p className="mt-4 text-sm text-muted-foreground">Owners only.</p> : null}
      <div className="mt-6 grid max-w-lg gap-3">
        <Field label="Rate (bps)">
          <Input type="number" value={settings.rate_bps} onChange={(e) => setSettings({ ...settings, rate_bps: Number(e.target.value) })} disabled={!canManageAffiliateMoney} />
        </Field>
        <Field label="Window days">
          <Input type="number" value={settings.window_days} onChange={(e) => setSettings({ ...settings, window_days: Number(e.target.value) })} disabled={!canManageAffiliateMoney} />
        </Field>
        <Field label="Hold days">
          <Input type="number" value={settings.hold_days} onChange={(e) => setSettings({ ...settings, hold_days: Number(e.target.value) })} disabled={!canManageAffiliateMoney} />
        </Field>
        <Field label="Minimum payout (cents)">
          <Input type="number" value={settings.min_payout_cents} onChange={(e) => setSettings({ ...settings, min_payout_cents: Number(e.target.value) })} disabled={!canManageAffiliateMoney} />
        </Field>
        {canManageAffiliateMoney ? <Button onClick={() => void save()}>Save settings</Button> : null}
        <Field label="Terms">
          <Textarea value={terms} onChange={(e) => setTerms(e.target.value)} disabled={!canManageAffiliateMoney} />
        </Field>
        {canManageAffiliateMoney ? <Button variant="outline" onClick={() => void publishTerms()}>Publish new terms version</Button> : null}
        <Field label="Asset title">
          <Input value={assetTitle} onChange={(e) => setAssetTitle(e.target.value)} />
        </Field>
        <Field label="Asset copy">
          <Textarea value={assetBody} onChange={(e) => setAssetBody(e.target.value)} />
        </Field>
        {canManageAffiliateMoney ? <Button variant="outline" onClick={() => void addAsset()}>Add asset</Button> : null}
      </div>
    </div>
  )
}
