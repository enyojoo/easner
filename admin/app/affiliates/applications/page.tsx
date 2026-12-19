"use client"

import { affiliateCountryLabel, resolveAffiliateCountry } from "@easner/shared/affiliate-country"
import { useMemo, useState } from "react"
import { Inbox } from "lucide-react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { isAffiliateCode, normalizeAffiliateCode } from "@easner/shared"
import { SimpleTableSkeleton } from "@/components/admin-skeletons"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { DetailList, DetailRow } from "@/components/ui/detail-list"
import { EmptyState } from "@/components/ui/empty-state"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { PageHeader } from "@/components/ui/page-header"
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { affiliateAdminPost } from "@/lib/affiliate"
import { suggestCode, type AffiliateAdminRow } from "@/lib/affiliate-book"
import { affiliateKeys, useAffiliates } from "@/lib/affiliate-queries"
import { useAuth } from "@/lib/auth-context"
import { formatListDate } from "@/lib/queries"
import { permissionsFor } from "@/lib/roles"

const COLUMNS = ["Applicant", "Country", "Website or social", "How they’ll promote", "Applied"]

export default function ApplicationsPage() {
  const queryClient = useQueryClient()
  const { role } = useAuth()
  const { canReviewAffiliates } = permissionsFor(role)
  const affiliates = useAffiliates()
  const pending = useMemo(() => (affiliates.data ?? []).filter((row) => row.status === "pending"), [affiliates.data])
  const takenCodes = useMemo(() => new Set((affiliates.data ?? []).map((row) => row.code?.toLowerCase()).filter(Boolean)), [affiliates.data])

  const [openId, setOpenId] = useState<string | null>(null)
  const open = pending.find((row) => row.id === openId) ?? null
  const [code, setCode] = useState("")
  const [confirm, setConfirm] = useState<"approve" | "reject" | null>(null)
  const [reason, setReason] = useState("")

  // Opening a row starts a fresh review: a suggested code, no reason, no confirm.
  const openRow = (row: AffiliateAdminRow) => {
    setOpenId(row.id)
    setCode(suggestCode(row.name))
    setReason("")
    setConfirm(null)
  }

  const normalized = normalizeAffiliateCode(code)
  const codeError = !code.trim()
    ? undefined
    : !isAffiliateCode(normalized)
      ? "Use 3–32 characters: lowercase letters, numbers and hyphens."
      : takenCodes.has(normalized)
        ? "Another affiliate already uses this code."
        : undefined

  const done = async (message: string) => {
    await queryClient.invalidateQueries({ queryKey: affiliateKeys.list() })
    toast.success(message)
    setConfirm(null)
    setOpenId(null)
  }

  const approve = useMutation({
    mutationFn: (row: AffiliateAdminRow) => affiliateAdminPost("/api/admin/approve-affiliate", { id: row.id, code: normalized }),
    onSuccess: (_, row) => done(`${row.name} is approved with the code ${normalized}`),
    onError: (error) => toast.error(error instanceof Error ? error.message : "Couldn’t approve the application. Try again."),
  })
  const reject = useMutation({
    mutationFn: (row: AffiliateAdminRow) => affiliateAdminPost("/api/admin/approve-affiliate", { id: row.id, reject: true, reason: reason.trim() }),
    onSuccess: (_, row) => done(`${row.name}’s application was rejected`),
    onError: (error) => toast.error(error instanceof Error ? error.message : "Couldn’t reject the application. Try again."),
  })

  return (
    <div className="space-y-6">
      <PageHeader
        title="Applications"
        description={
          canReviewAffiliates
            ? "Approve with a code, or reject with a reason. Applicants hear back within 48 hours."
            : "Applications waiting for an Editor or Owner. Writers can read them but can’t approve or reject."
        }
      />

      <Card padding="none" className="overflow-hidden">
        {!affiliates.data ? (
          affiliates.isError ? (
            <EmptyState title="Couldn’t load applications" message="Check your connection and reload the page." />
          ) : (
            <SimpleTableSkeleton columns={COLUMNS} rows={3} label="Loading applications" />
          )
        ) : pending.length === 0 ? (
          <EmptyState icon={Inbox} title="No applications waiting" message="New applications from affiliate.easner.com/apply show up here." />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                {COLUMNS.map((column) => (
                  <TableHead key={column}>{column}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {pending.map((row) => (
                <TableRow
                  key={row.id}
                  tabIndex={0}
                  className="h-14 cursor-pointer"
                  onClick={() => openRow(row)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault()
                      openRow(row)
                    }
                  }}
                >
                  <TableCell>
                    <p className="text-sm font-medium text-foreground">{row.name}</p>
                    <p className="text-xs text-muted-foreground">{row.email}</p>
                  </TableCell>
                  <TableCell>{affiliateCountryLabel(row.country)}</TableCell>
                  <TableCell className="max-w-[14rem] truncate">{row.website ?? "–"}</TableCell>
                  <TableCell className="max-w-xs truncate text-muted-foreground">{row.promotion ?? "–"}</TableCell>
                  <TableCell className="tabular-nums text-muted-foreground">{formatListDate(row.created_at)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>

      <Sheet open={open !== null} onOpenChange={(next) => (!next ? setOpenId(null) : undefined)}>
        <SheetContent className="gap-0 overflow-y-auto">
          {open ? (
            <>
              <SheetHeader>
                <SheetTitle>{open.name}</SheetTitle>
                <SheetDescription>{open.email}</SheetDescription>
              </SheetHeader>
              <div className="grid gap-6 px-6 pb-6">
                <DetailList>
                  <DetailRow label="Country">
                    {affiliateCountryLabel(open.country)}
                    {resolveAffiliateCountry(open.country) ? null : (
                      <span className="block text-xs text-destructive-text">Easner can&apos;t pay affiliates here, so this application can&apos;t be approved.</span>
                    )}
                  </DetailRow>
                  <DetailRow label="Website or social">{open.website}</DetailRow>
                  <DetailRow label="Audience">{open.audience_size}</DetailRow>
                  <DetailRow label="Applied">{formatListDate(open.created_at)}</DetailRow>
                </DetailList>
                <div className="grid gap-1.5">
                  <span className="text-sm font-medium text-foreground">How they’ll promote Easner</span>
                  <p className="whitespace-pre-line rounded-md bg-muted/55 px-3.5 py-3 text-[13px] leading-5 text-muted-foreground">{open.promotion || "–"}</p>
                </div>
                {canReviewAffiliates ? (
                  <Field label="Affiliate code" hint="Their links read easner.com/?ref=code. It can’t be changed after approval." error={codeError}>
                    <Input value={code} onChange={(event) => setCode(event.target.value)} className="font-mono" spellCheck={false} autoComplete="off" />
                  </Field>
                ) : null}
              </div>
              {canReviewAffiliates ? (
                <SheetFooter>
                  <Button type="button" variant="outline" onClick={() => setConfirm("reject")}>
                    Reject
                  </Button>
                  <Button type="button" variant="primary" disabled={!code.trim() || Boolean(codeError)} onClick={() => setConfirm("approve")}>
                    Approve
                  </Button>
                </SheetFooter>
              ) : null}
            </>
          ) : null}
        </SheetContent>
      </Sheet>

      <ConfirmDialog
        open={confirm === "approve"}
        onOpenChange={(next) => (!next && !approve.isPending ? setConfirm(null) : undefined)}
        title={`Approve ${open?.name ?? "this applicant"}?`}
        description={`They can sign in to the portal at once, and links with the code ${normalized || "–"} start earning. A payout profile is created for them.`}
        confirmLabel="Approve"
        pending={approve.isPending}
        onConfirm={() => (open ? approve.mutate(open) : undefined)}
      />
      <ConfirmDialog
        open={confirm === "reject"}
        onOpenChange={(next) => (!next && !reject.isPending ? setConfirm(null) : undefined)}
        title={`Reject ${open?.name ?? "this application"}?`}
        description="They see the reason when they sign in. They can’t apply again with this email."
        confirmLabel="Reject application"
        tone="destructive"
        pending={reject.isPending}
        confirmDisabled={!reason.trim()}
        onConfirm={() => (open ? reject.mutate(open) : undefined)}
      >
        <Field label="Reason" hint="Shown to the applicant. Keep it short and kind.">
          <Textarea value={reason} onChange={(event) => setReason(event.target.value)} rows={3} />
        </Field>
      </ConfirmDialog>
    </div>
  )
}
