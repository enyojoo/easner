"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { HandCoins } from "lucide-react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { formatUsdCents, parseUsdToCents } from "@easner/shared"
import { SimpleTableSkeleton } from "@/components/admin-skeletons"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { EmptyState } from "@/components/ui/empty-state"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { PageHeader } from "@/components/ui/page-header"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { affiliateAdminPost, affiliateDb } from "@/lib/affiliate"
import { affiliateKeys, useAffiliateNames, useAffiliates, useFinderFees } from "@/lib/affiliate-queries"
import { useAuth } from "@/lib/auth-context"
import { errorMessage, formatListDate } from "@/lib/queries"
import { permissionsFor } from "@/lib/roles"

const COLUMNS = ["Affiliate", "Note", "Added", "Credit", "Amount"]

export default function FinderFeesPage() {
  const queryClient = useQueryClient()
  const { role, user } = useAuth()
  const { canManageAffiliateMoney } = permissionsFor(role)
  const affiliates = useAffiliates()
  const fees = useFinderFees()
  const names = useAffiliateNames()
  const approved = useMemo(() => (affiliates.data ?? []).filter((row) => row.status === "approved").sort((a, b) => a.name.localeCompare(b.name)), [affiliates.data])

  const [affiliateId, setAffiliateId] = useState("")
  const [amount, setAmount] = useState("")
  const [note, setNote] = useState("")
  const [touched, setTouched] = useState(false)
  const [confirming, setConfirming] = useState(false)

  const cents = parseUsdToCents(amount)
  const amountError = touched && (cents === null || cents <= 0) ? "Enter an amount in US dollars, such as 250 or 250.00." : undefined
  const affiliateError = touched && !affiliateId ? "Choose who earned the fee." : undefined
  const noteError = touched && !note.trim() ? "Say which deal this is for." : undefined
  const chosen = names.get(affiliateId)

  const add = useMutation({
    mutationFn: async () => {
      const { data, error } = await affiliateDb()
        .from("finder_fees")
        .insert({ affiliate_id: affiliateId, amount_cents: cents, note: note.trim(), created_by: user?.id })
        .select("id")
        .single()
      if (error) throw error
      try {
        await affiliateAdminPost("/api/admin/finder-fee", { id: data.id })
        return { credited: true }
      } catch {
        return { credited: false }
      }
    },
    onSuccess: async ({ credited }) => {
      await queryClient.invalidateQueries({ queryKey: affiliateKeys.all })
      if (credited) toast.success(`${formatUsdCents(cents)} credited to ${chosen?.name ?? "the affiliate"}`)
      else toast.warning("Finder’s fee saved, but not credited yet", { description: "It’s credited with the next monthly run. Check Payouts and alerts if it doesn’t show." })
      setConfirming(false)
      setAffiliateId("")
      setAmount("")
      setNote("")
      setTouched(false)
    },
    onError: (error) => toast.error(errorMessage(error, "Couldn’t add the finder’s fee. Try again.")),
  })

  const review = () => {
    setTouched(true)
    if (!affiliateId || cents === null || cents <= 0 || !note.trim()) return
    setConfirming(true)
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Finder’s fees" description="One-off credits for Gold, API or Agency deals an affiliate brought in. There’s no default amount." />

      {canManageAffiliateMoney ? (
        <Card className="max-w-xl">
          <CardHeader>
            <CardTitle className="text-base">Add a finder’s fee</CardTitle>
            <CardDescription>It’s credited to the affiliate at once and paid with their next payout.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid gap-1.5">
              <span className="text-sm font-medium text-foreground">Affiliate</span>
              <Select value={affiliateId} onValueChange={setAffiliateId}>
                <SelectTrigger aria-label="Affiliate" aria-invalid={affiliateError ? true : undefined}>
                  <SelectValue placeholder="Choose an approved affiliate" />
                </SelectTrigger>
                <SelectContent>
                  {approved.map((row) => (
                    <SelectItem key={row.id} value={row.id}>
                      {row.name} · {row.code}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {affiliateError ? <p className="text-xs font-medium text-destructive-text">{affiliateError}</p> : null}
            </div>
            <Field label="Amount" hint="In US dollars." error={amountError}>
              <Input value={amount} onChange={(event) => setAmount(event.target.value)} inputMode="decimal" placeholder="250.00" />
            </Field>
            <Field label="Deal" hint="Shown to Owners only, such as “Acme Gold plan, signed Dec 12”." error={noteError}>
              <Input value={note} onChange={(event) => setNote(event.target.value)} />
            </Field>
          </CardContent>
          <CardFooter className="justify-end border-t border-border/60 pt-5">
            <Button type="button" variant="primary" onClick={review}>
              Review fee
            </Button>
          </CardFooter>
        </Card>
      ) : (
        <p className="text-sm text-muted-foreground">Only Owners add finder’s fees.</p>
      )}

      <Card padding="none" className="overflow-hidden">
        {!fees.data ? (
          fees.isError ? (
            <EmptyState title="Couldn’t load finder’s fees" message="Check your connection and reload the page." />
          ) : (
            <SimpleTableSkeleton columns={COLUMNS} rows={3} label="Loading finder’s fees" />
          )
        ) : fees.data.length === 0 ? (
          <EmptyState icon={HandCoins} title="No finder’s fees yet" message="Fees you add show here with who earned them and when." />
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
              {fees.data.map((row) => (
                <TableRow key={row.id} className="h-14">
                  <TableCell>
                    <Link href={`/affiliates?id=${row.affiliate_id}`} className="font-medium text-foreground underline-offset-4 hover:underline">
                      {names.get(row.affiliate_id)?.name ?? "Unknown affiliate"}
                    </Link>
                  </TableCell>
                  <TableCell className="max-w-sm truncate">{row.note}</TableCell>
                  <TableCell className="tabular-nums text-muted-foreground">{formatListDate(row.created_at)}</TableCell>
                  <TableCell className="text-muted-foreground">{row.credit_reference ? "Credited" : "Waiting"}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatUsdCents(row.amount_cents)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>

      <ConfirmDialog
        open={confirming}
        onOpenChange={(next) => (!next && !add.isPending ? setConfirming(false) : undefined)}
        title={`Credit ${formatUsdCents(cents)} to ${chosen?.name ?? "this affiliate"}?`}
        description="It’s added to their available earnings and paid with their next payout. A finder’s fee can’t be removed from here once credited."
        confirmLabel={`Credit ${formatUsdCents(cents)}`}
        pending={add.isPending}
        onConfirm={() => add.mutate()}
      />
    </div>
  )
}
