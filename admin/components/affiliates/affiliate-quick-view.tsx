"use client"

import { affiliateCountryLabel } from "@easner/shared/affiliate-country"
import { useMemo, useState } from "react"
import Link from "next/link"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { defaultAffiliateLink, formatUsdCents } from "@easner/shared"
import { AffiliateStatusBadge } from "@/components/affiliates/affiliate-status-badge"
import { Button } from "@/components/ui/button"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { CopyField } from "@/components/ui/copy-field"
import { DetailList, DetailRow } from "@/components/ui/detail-list"
import { Field } from "@/components/ui/field"
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Textarea } from "@/components/ui/textarea"
import { affiliateDb } from "@/lib/affiliate"
import {
  FRAUD_KIND_LABEL,
  appendNote,
  formatMonth,
  summarizeAffiliate,
  type AffiliateActivity,
  type AffiliateAdminRow,
  type AffiliateStatus,
  type FraudFlag,
} from "@/lib/affiliate-book"
import { affiliateKeys } from "@/lib/affiliate-queries"
import { useAuth } from "@/lib/auth-context"
import { errorMessage, formatListDate } from "@/lib/queries"
import { permissionsFor } from "@/lib/roles"

type Action = { to: AffiliateStatus; title: string; description: string; confirm: string; tone: "default" | "destructive"; reasonRequired: boolean }

const ACTIONS: Record<"suspend" | "close" | "reinstate", Action> = {
  suspend: {
    to: "suspended",
    title: "Suspend this affiliate?",
    description: "Their links stop earning and payouts wait until you reinstate them. They see that the account is paused.",
    confirm: "Suspend affiliate",
    tone: "destructive",
    reasonRequired: true,
  },
  close: {
    to: "closed",
    title: "Close this affiliate account?",
    description: "Their links stop earning for good. Credits already approved are still paid. This can’t be undone from here.",
    confirm: "Close account",
    tone: "destructive",
    reasonRequired: true,
  },
  reinstate: {
    to: "approved",
    title: "Reinstate this affiliate?",
    description: "Their links earn again from now on, and waiting payouts go out on the next run.",
    confirm: "Reinstate affiliate",
    tone: "default",
    reasonRequired: false,
  },
}

const SECTION = "text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground"

function nowLabel() {
  return new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
}

/** The affiliate quick view (OffAffiliates): profile, link, referrals, payouts, fraud flags, tax, notes and actions. */
export function AffiliateQuickView({
  affiliate,
  activity,
  flags,
  onClose,
}: {
  affiliate: AffiliateAdminRow | null
  activity: AffiliateActivity | undefined
  flags: FraudFlag[]
  onClose: () => void
}) {
  return (
    <Sheet open={affiliate !== null} onOpenChange={(open) => (!open ? onClose() : undefined)}>
      <SheetContent className="gap-0 overflow-y-auto">
        {affiliate ? <QuickViewBody key={`${affiliate.id}:${affiliate.notes ?? ""}`} affiliate={affiliate} activity={activity} flags={flags} /> : null}
      </SheetContent>
    </Sheet>
  )
}

/** Keyed by affiliate and saved notes, so the notes field and any open confirm reset when either changes. */
function QuickViewBody({ affiliate, activity, flags }: { affiliate: AffiliateAdminRow; activity: AffiliateActivity | undefined; flags: FraudFlag[] }) {
  const queryClient = useQueryClient()
  const { role, user } = useAuth()
  const { canReviewAffiliates } = permissionsFor(role)
  const [action, setAction] = useState<keyof typeof ACTIONS | null>(null)
  const [reason, setReason] = useState("")
  const [notes, setNotes] = useState(affiliate.notes ?? "")

  const summary = useMemo(() => (affiliate && activity ? summarizeAffiliate(affiliate.id, activity) : null), [affiliate, activity])
  const referrals = useMemo(() => (affiliate && activity ? activity.referrals.filter((row) => row.affiliate_id === affiliate.id) : []), [affiliate, activity])
  const payouts = useMemo(() => (affiliate && activity ? activity.payouts.filter((row) => row.affiliate_id === affiliate.id) : []), [affiliate, activity])
  const myFlags = affiliate ? flags.filter((flag) => flag.affiliateId === affiliate.id) : []

  const setStatus = useMutation({
    mutationFn: async ({ next, why }: { next: Action; why: string }) => {
      if (!affiliate) return
      const verb = next.to === "approved" ? "Reinstated" : next.to === "suspended" ? "Suspended" : "Closed"
      const line = `${nowLabel()} · ${verb} by ${user?.email ?? "an admin"}${why ? `: ${why}` : ""}`
      const { error } = await affiliateDb()
        .from("affiliates")
        .update({ status: next.to, notes: appendNote(affiliate.notes, line), updated_at: new Date().toISOString() })
        .eq("id", affiliate.id)
      if (error) throw error
    },
    onSuccess: async (_, { next }) => {
      await queryClient.invalidateQueries({ queryKey: affiliateKeys.list() })
      toast.success(next.to === "approved" ? "Affiliate reinstated" : next.to === "suspended" ? "Affiliate suspended" : "Affiliate account closed")
      setAction(null)
      setReason("")
    },
    onError: (error) => toast.error(errorMessage(error, "Couldn’t change the status. Try again.")),
  })

  const saveNotes = useMutation({
    mutationFn: async () => {
      if (!affiliate) return
      const { error } = await affiliateDb()
        .from("affiliates")
        .update({ notes: notes.trim() || null, updated_at: new Date().toISOString() })
        .eq("id", affiliate.id)
      if (error) throw error
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: affiliateKeys.list() })
      toast.success("Notes saved")
    },
    onError: (error) => toast.error(errorMessage(error, "Couldn’t save the notes. Try again.")),
  })

  const current = action ? ACTIONS[action] : null
  const link = affiliate?.code ? defaultAffiliateLink(affiliate.code) : null

  return (
    <>
      <SheetHeader>
        <SheetTitle>{affiliate.name}</SheetTitle>
        <SheetDescription>{affiliate.email}</SheetDescription>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <AffiliateStatusBadge kind="affiliate" status={affiliate.status} />
          <AffiliateStatusBadge kind="tax" status={affiliate.tax_form_status} showIcon={false} />
          {myFlags.length > 0 ? (
            <span className="inline-flex items-center rounded-full bg-destructive-surface px-3 py-1 text-xs font-medium text-destructive-text">
              {myFlags.length === 1 ? "1 fraud flag" : `${myFlags.length} fraud flags`}
            </span>
          ) : null}
        </div>
      </SheetHeader>

      <div className="grid gap-6 px-6 pb-6">
        <div className="grid grid-cols-3 gap-3">
          {[
            ["Clicks", summary ? summary.clicks.toLocaleString("en-US") : "–"],
            ["Sign-ups", summary ? summary.signups.toLocaleString("en-US") : "–"],
            ["Earned", summary ? formatUsdCents(summary.earned) : "–"],
          ].map(([label, value]) => (
            <div key={label} className="grid gap-0.5 rounded-md border border-border/70 px-3 py-2.5">
              <span className="text-xs text-muted-foreground">{label}</span>
              <span className="text-lg font-semibold tabular-nums text-foreground">{value}</span>
            </div>
          ))}
        </div>

        {link ? (
          <section className="grid gap-2">
            <h3 className={SECTION}>Link</h3>
            <CopyField label="Affiliate link" value={link} />
          </section>
        ) : null}

        <section className="grid gap-1">
          <h3 className={SECTION}>Money</h3>
          <DetailList>
            <DetailRow label="On hold">{summary ? formatUsdCents(summary.onHold) : null}</DetailRow>
            <DetailRow label="Available">{summary ? formatUsdCents(summary.available) : null}</DetailRow>
            <DetailRow label="Paid" strong>
              {summary ? formatUsdCents(summary.paid) : null}
            </DetailRow>
            {affiliate.negative_balance_cents > 0 ? <DetailRow label="Clawback owed">{formatUsdCents(-affiliate.negative_balance_cents)}</DetailRow> : null}
          </DetailList>
        </section>

        <section className="grid gap-1">
          <h3 className={SECTION}>Profile</h3>
          <DetailList>
            <DetailRow label="Code" mono copyValue={affiliate.code}>
              {affiliate.code}
            </DetailRow>
            <DetailRow label="Country">{affiliateCountryLabel(affiliate.country)}</DetailRow>
            <DetailRow label="Website or social">{affiliate.website}</DetailRow>
            <DetailRow label="Audience">{affiliate.audience_size}</DetailRow>
            <DetailRow label="Applied">{formatListDate(affiliate.created_at)}</DetailRow>
            <DetailRow label="Terms accepted">{formatListDate(affiliate.terms_accepted_at)}</DetailRow>
          </DetailList>
          {affiliate.promotion ? <p className="rounded-md bg-muted/55 px-3.5 py-3 text-[13px] leading-5 text-muted-foreground">{affiliate.promotion}</p> : null}
        </section>

        <section className="grid gap-1">
          <h3 className={SECTION}>Payout account and tax</h3>
          <DetailList>
            <DetailRow label="Easner account" mono copyValue={affiliate.linked_account_id}>
              {affiliate.linked_account_id ?? "Not linked"}
            </DetailRow>
            <DetailRow label="Tax form">
              <AffiliateStatusBadge kind="tax" status={affiliate.tax_form_status} />
            </DetailRow>
            <DetailRow label="Form">{affiliate.tax_form_type ? affiliate.tax_form_type.toUpperCase() : null}</DetailRow>
            <DetailRow label="Tax ID" mono>
              {affiliate.tax_form_last4 ? `•••• ${affiliate.tax_form_last4}` : null}
            </DetailRow>
          </DetailList>
        </section>

        <section className="grid gap-2">
          <h3 className={SECTION}>Referrals · {referrals.length.toLocaleString("en-US")}</h3>
          {referrals.length === 0 ? (
            <p className="text-sm text-muted-foreground">No referrals yet.</p>
          ) : (
            <ul className="grid">
              {referrals.slice(0, 5).map((row) => (
                <li key={row.id} className="flex min-h-11 items-center justify-between gap-3 border-b border-border/60 py-2 text-sm last:border-b-0">
                  <span className="min-w-0 truncate">
                    {row.account_type === "business" ? "Business" : "Personal"}
                    {row.country ? ` · ${row.country}` : ""}
                    <span className="text-muted-foreground"> · {formatMonth(row.signed_up_at)}</span>
                  </span>
                  <AffiliateStatusBadge kind="referral" status={row.status} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="grid gap-2">
          <h3 className={SECTION}>Payouts · {payouts.length.toLocaleString("en-US")}</h3>
          {payouts.length === 0 ? (
            <p className="text-sm text-muted-foreground">No payouts yet.</p>
          ) : (
            <ul className="grid">
              {payouts.slice(0, 5).map((row) => (
                <li key={row.id} className="flex min-h-11 items-center justify-between gap-3 border-b border-border/60 py-2 text-sm last:border-b-0">
                  <span className="tabular-nums">
                    {formatUsdCents(row.amount_cents)}
                    <span className="text-muted-foreground"> · {formatListDate(row.created_at)}</span>
                  </span>
                  <AffiliateStatusBadge kind="payout" status={row.status} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="grid gap-2">
          <h3 className={SECTION}>Fraud flags</h3>
          {myFlags.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nothing flagged.</p>
          ) : (
            <ul className="grid gap-2">
              {myFlags.map((flag) => (
                <li key={flag.key} className="rounded-md bg-destructive-surface px-3.5 py-2.5 text-[13px] leading-5 text-destructive-text">
                  <span className="font-semibold">{FRAUD_KIND_LABEL[flag.kind]}.</span> {flag.detail}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="grid gap-2">
          <h3 className={SECTION}>Notes</h3>
          <Textarea
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            readOnly={!canReviewAffiliates}
            rows={4}
            aria-label="Notes"
            placeholder={canReviewAffiliates ? "Only the admin team sees these." : undefined}
          />
          {canReviewAffiliates ? (
            <div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                loading={saveNotes.isPending}
                disabled={(notes.trim() || null) === (affiliate.notes?.trim() || null)}
                onClick={() => saveNotes.mutate()}
              >
                Save notes
              </Button>
            </div>
          ) : null}
        </section>
      </div>

      {canReviewAffiliates ? (
        <SheetFooter className="justify-between">
          {affiliate.status === "pending" ? (
            <Button asChild variant="primary">
              <Link href="/affiliates/applications">Review application</Link>
            </Button>
          ) : null}
          {affiliate.status === "approved" ? (
            <>
              <Button type="button" variant="ghost" onClick={() => setAction("close")}>
                Close account
              </Button>
              <Button type="button" variant="outline" onClick={() => setAction("suspend")}>
                Suspend
              </Button>
            </>
          ) : null}
          {affiliate.status === "suspended" ? (
            <>
              <Button type="button" variant="ghost" onClick={() => setAction("close")}>
                Close account
              </Button>
              <Button type="button" variant="primary" onClick={() => setAction("reinstate")}>
                Reinstate
              </Button>
            </>
          ) : null}
        </SheetFooter>
      ) : null}

      <ConfirmDialog
        open={current !== null}
        onOpenChange={(open) => {
          if (!open && !setStatus.isPending) {
            setAction(null)
            setReason("")
          }
        }}
        title={current?.title ?? ""}
        description={current?.description}
        confirmLabel={current?.confirm ?? "Confirm"}
        tone={current?.tone ?? "default"}
        pending={setStatus.isPending}
        confirmDisabled={Boolean(current?.reasonRequired) && !reason.trim()}
        onConfirm={() => (current ? setStatus.mutate({ next: current, why: reason.trim() }) : undefined)}
      >
        <Field label="Reason" optional={!current?.reasonRequired} hint="Saved to the affiliate’s notes with your email and the date.">
          <Textarea value={reason} onChange={(event) => setReason(event.target.value)} rows={3} />
        </Field>
      </ConfirmDialog>
    </>
  )
}
