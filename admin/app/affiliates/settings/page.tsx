"use client"

import { useMemo, useState } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { formatUsdCents, parseUsdToCents } from "@easner/shared"
import { Button } from "@/components/ui/button"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { PageHeader } from "@/components/ui/page-header"
import { SettingsSection } from "@/components/ui/settings-section"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { affiliateAdminPost, affiliateDb } from "@/lib/affiliate"
import { affiliateKeys, useAffiliateSettings, type SettingsRow } from "@/lib/affiliate-queries"
import { useAuth } from "@/lib/auth-context"
import { errorMessage, formatListDate } from "@/lib/queries"
import { permissionsFor } from "@/lib/roles"

type Draft = { rate: string; commissionMonths: string; windowDays: string; holdDays: string; minPayout: string; noticeDays: string }

function toDraft(settings: SettingsRow): Draft {
  return {
    rate: String(settings.rate_bps / 100),
    commissionMonths: String(settings.commission_months),
    windowDays: String(settings.window_days),
    holdDays: String(settings.hold_days),
    minPayout: (settings.min_payout_cents / 100).toFixed(2),
    noticeDays: String(settings.notice_days),
  }
}

function wholeNumber(value: string, min: number): number | null {
  if (!/^\d+$/.test(value.trim())) return null
  const number = Number(value.trim())
  return number >= min ? number : null
}

/** Parses the draft; returns the update or the first error per field. */
function parseDraft(draft: Draft) {
  const rateNumber = Number(draft.rate.trim())
  const rateBps = /^\d+(\.\d{1,2})?$/.test(draft.rate.trim()) && rateNumber <= 100 ? Math.round(rateNumber * 100) : null
  const minPayout = parseUsdToCents(draft.minPayout)
  const values = {
    rate_bps: rateBps,
    commission_months: wholeNumber(draft.commissionMonths, 1),
    window_days: wholeNumber(draft.windowDays, 1),
    hold_days: wholeNumber(draft.holdDays, 0),
    min_payout_cents: minPayout,
    notice_days: wholeNumber(draft.noticeDays, 0),
  }
  const errors: Partial<Record<keyof typeof values, string>> = {}
  if (values.rate_bps === null) errors.rate_bps = "Enter a percent from 0 to 100, such as 20."
  if (values.commission_months === null) errors.commission_months = "Enter whole months, 1 or more."
  if (values.window_days === null) errors.window_days = "Enter whole days, 1 or more."
  if (values.hold_days === null) errors.hold_days = "Enter whole days, 0 or more."
  if (values.min_payout_cents === null) errors.min_payout_cents = "Enter an amount in US dollars, such as 20.00."
  if (values.notice_days === null) errors.notice_days = "Enter whole days, 0 or more."
  return { values, errors }
}

export default function AffiliateSettingsPage() {
  const queryClient = useQueryClient()
  const { role } = useAuth()
  const { canManageAffiliateMoney, canReviewAffiliates } = permissionsFor(role)
  const bundle = useAffiliateSettings()
  const settings = bundle.data?.settings ?? null
  const currentTerms = bundle.data?.terms ?? null

  const [draftEdit, setDraft] = useState<Draft | null>(null)
  const [termsEdit, setTerms] = useState<string | null>(null)
  const [assetTitle, setAssetTitle] = useState("")
  const [assetBody, setAssetBody] = useState("")
  const [confirm, setConfirm] = useState<"settings" | "terms" | null>(null)
  const [touched, setTouched] = useState(false)

  // Edits sit over the saved values; until something is typed, the fields show what is saved.
  const draft = draftEdit ?? (settings ? toDraft(settings) : null)
  const terms = termsEdit ?? currentTerms?.body ?? ""

  const parsed = draft ? parseDraft(draft) : null
  const changes = useMemo(() => {
    if (!settings || !parsed) return []
    const v = parsed.values
    const list: string[] = []
    if (v.rate_bps !== null && v.rate_bps !== settings.rate_bps) list.push(`Commission rate ${settings.rate_bps / 100}% → ${v.rate_bps / 100}%`)
    if (v.commission_months !== null && v.commission_months !== settings.commission_months) list.push(`Paid for ${settings.commission_months} → ${v.commission_months} months`)
    if (v.window_days !== null && v.window_days !== settings.window_days) list.push(`Attribution window ${settings.window_days} → ${v.window_days} days`)
    if (v.hold_days !== null && v.hold_days !== settings.hold_days) list.push(`Hold ${settings.hold_days} → ${v.hold_days} days`)
    if (v.min_payout_cents !== null && v.min_payout_cents !== settings.min_payout_cents)
      list.push(`Minimum payout ${formatUsdCents(settings.min_payout_cents)} → ${formatUsdCents(v.min_payout_cents)}`)
    if (v.notice_days !== null && v.notice_days !== settings.notice_days) list.push(`Notice ${settings.notice_days} → ${v.notice_days} days`)
    return list
  }, [settings, parsed])

  const saveSettings = useMutation({
    mutationFn: async () => {
      if (!parsed) return
      const { error } = await affiliateDb()
        .from("settings")
        .update({ ...parsed.values, updated_at: new Date().toISOString() })
        .eq("id", 1)
      if (error) throw error
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: affiliateKeys.settings() })
      setDraft(null)
      setConfirm(null)
      setTouched(false)
      toast.success("Program settings saved")
    },
    onError: (error) => toast.error(errorMessage(error, "Couldn’t save the settings. Try again.")),
  })

  const publishTerms = useMutation({
    mutationFn: async () => {
      const db = affiliateDb()
      const { data: latest, error: latestError } = await db.from("terms_versions").select("version").order("version", { ascending: false }).limit(1).maybeSingle()
      if (latestError) throw latestError
      const version = (latest?.version ?? 0) + 1
      const { data, error } = await db.from("terms_versions").insert({ version, body: terms.trim() }).select("id, version").single()
      if (error) throw error
      const { error: settingsError } = await db.from("settings").update({ current_terms_id: data.id, updated_at: new Date().toISOString() }).eq("id", 1)
      if (settingsError) throw settingsError
      return data.version as number
    },
    onSuccess: async (version) => {
      await queryClient.invalidateQueries({ queryKey: affiliateKeys.settings() })
      setTerms(null)
      setConfirm(null)
      toast.success(`Terms version ${version} published`)
    },
    onError: (error) => toast.error(errorMessage(error, "Couldn’t publish the terms. Try again.")),
  })

  const sendClarification = useMutation({
    mutationFn: async () => affiliateAdminPost("/api/admin/clarification-email", {}),
    onSuccess: (result: { sent?: number }) => {
      toast.success(result.sent ? `Sent the clarification email to ${result.sent} affiliate${result.sent === 1 ? "" : "s"}.` : "Every approved affiliate already has this email.")
    },
    onError: (error) => toast.error(errorMessage(error, "Couldn’t send the clarification email.")),
  })

  const addAsset = useMutation({
    mutationFn: async () => {
      const { error } = await affiliateDb().from("assets").insert({ kind: "copy", title: assetTitle.trim(), body: assetBody.trim(), published: true })
      if (error) throw error
    },
    onSuccess: () => {
      setAssetTitle("")
      setAssetBody("")
      toast.success("Asset added", { description: "Affiliates see it on Assets in the portal." })
    },
    onError: (error) => toast.error(errorMessage(error, "Couldn’t add the asset. Try again.")),
  })

  const field = (key: keyof Draft) => ({
    value: draft?.[key] ?? "",
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
      if (draft) setDraft({ ...draft, [key]: event.target.value })
    },
    disabled: !canManageAffiliateMoney,
    inputMode: "decimal" as const,
  })
  const errors = touched ? parsed?.errors ?? {} : {}

  return (
    <div className="space-y-6">
      <PageHeader title="Program settings" description="Commission, payouts, terms and the copy affiliates can post." />

      <SettingsSection
        title="Net revenue clarification"
        description="Sends the existing net-revenue note to approved affiliates who have not been sent it. Each affiliate is emailed once."
        action={
          canManageAffiliateMoney ? (
            <Button type="button" size="sm" disabled={sendClarification.isPending} onClick={() => sendClarification.mutate()}>
              Send clarification email
            </Button>
          ) : (
            <span className="text-xs text-muted-foreground">Only Owners send this.</span>
          )
        }
      >
        <p className="text-sm text-muted-foreground">If SES is not configured, nothing is sent.</p>
      </SettingsSection>

      <SettingsSection
        title="Commission and payouts"
        description="Changes apply to referrals that qualify after you save. Public copy keeps saying 20% until notice is given and the website is updated."
        lastChange={settings ? { at: settings.updated_at } : null}
        action={
          canManageAffiliateMoney ? (
            <Button
              type="button"
              variant="primary"
              size="sm"
              disabled={!draft || changes.length === 0}
              onClick={() => {
                setTouched(true)
                if (parsed && Object.keys(parsed.errors).length === 0) setConfirm("settings")
              }}
            >
              Save changes
            </Button>
          ) : (
            <span className="text-xs text-muted-foreground">Only Owners change these.</span>
          )
        }
      >
        {!draft ? (
          <div className="grid gap-4 sm:grid-cols-2" aria-busy="true" aria-label="Loading settings">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className="h-[72px] w-full" />
            ))}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Commission rate" hint="Percent of net revenue from a referred account." error={errors.rate_bps}>
              <Input {...field("rate")} />
            </Field>
            <Field label="Paid for" hint="Months of commission from a referral’s first fee." error={errors.commission_months}>
              <Input {...field("commissionMonths")} inputMode="numeric" />
            </Field>
            <Field label="Attribution window" hint="Days between a click and a sign-up that still counts." error={errors.window_days}>
              <Input {...field("windowDays")} inputMode="numeric" />
            </Field>
            <Field label="Hold" hint="Days a credit waits before it can be paid out." error={errors.hold_days}>
              <Input {...field("holdDays")} inputMode="numeric" />
            </Field>
            <Field label="Minimum payout" hint="In US dollars. Smaller balances roll over." error={errors.min_payout_cents}>
              <Input {...field("minPayout")} />
            </Field>
            <Field label="Notice" hint="Days of notice before a change reaches affiliates." error={errors.notice_days}>
              <Input {...field("noticeDays")} inputMode="numeric" />
            </Field>
          </div>
        )}
      </SettingsSection>

      <SettingsSection
        title="Program terms"
        description={
          currentTerms
            ? `Version ${currentTerms.version}, published ${formatListDate(currentTerms.published_at)}. New applicants accept the latest version.`
            : "No terms are published, so applications are closed."
        }
        action={
          canManageAffiliateMoney ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!terms.trim() || terms.trim() === currentTerms?.body.trim()}
              onClick={() => setConfirm("terms")}
            >
              Publish new version
            </Button>
          ) : null
        }
      >
        <Textarea value={terms} onChange={(event) => setTerms(event.target.value)} rows={10} disabled={!canManageAffiliateMoney} aria-label="Program terms" />
      </SettingsSection>

      <SettingsSection
        title="Assets"
        description="Approved copy affiliates can post. It shows on Assets in the portal at once."
        action={
          canReviewAffiliates ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              loading={addAsset.isPending}
              disabled={!assetTitle.trim() || !assetBody.trim()}
              onClick={() => addAsset.mutate()}
            >
              Add asset
            </Button>
          ) : null
        }
      >
        <Field label="Title">
          <Input value={assetTitle} onChange={(event) => setAssetTitle(event.target.value)} disabled={!canReviewAffiliates} placeholder="Short post for X" />
        </Field>
        <Field label="Copy">
          <Textarea value={assetBody} onChange={(event) => setAssetBody(event.target.value)} rows={4} disabled={!canReviewAffiliates} />
        </Field>
      </SettingsSection>

      <ConfirmDialog
        open={confirm === "settings"}
        onOpenChange={(next) => (!next && !saveSettings.isPending ? setConfirm(null) : undefined)}
        title="Change the program settings?"
        description={
          <span className="grid gap-1">
            {changes.map((line) => (
              <span key={line}>{line}</span>
            ))}
            <span className="mt-2">Referrals that already qualified keep the terms they qualified under.</span>
          </span>
        }
        confirmLabel="Save changes"
        pending={saveSettings.isPending}
        onConfirm={() => saveSettings.mutate()}
      />
      <ConfirmDialog
        open={confirm === "terms"}
        onOpenChange={(next) => (!next && !publishTerms.isPending ? setConfirm(null) : undefined)}
        title={`Publish terms version ${(currentTerms?.version ?? 0) + 1}?`}
        description="New applicants accept this version. Current affiliates keep the version they accepted until you give notice."
        confirmLabel="Publish terms"
        pending={publishTerms.isPending}
        onConfirm={() => publishTerms.mutate()}
      />
    </div>
  )
}
