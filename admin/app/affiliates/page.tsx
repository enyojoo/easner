"use client"

import { affiliateCountryLabel } from "@easner/shared/affiliate-country"
import { Suspense, useMemo } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { Handshake, Search } from "lucide-react"
import { formatUsdCents } from "@easner/shared"
import { SimpleTableSkeleton } from "@/components/admin-skeletons"
import { AffiliateQuickView } from "@/components/affiliates/affiliate-quick-view"
import { AffiliateStatusBadge } from "@/components/affiliates/affiliate-status-badge"
import { AffiliatesOverview } from "@/components/affiliates/affiliates-overview"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { EmptyState } from "@/components/ui/empty-state"
import { FilterTabs } from "@/components/ui/filter-tabs"
import { PageHeader } from "@/components/ui/page-header"
import { SearchField } from "@/components/ui/search-field"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { affiliateSchemaMissing, countByStatus, filterAffiliates, fraudFlags, summarizeAffiliate, type AffiliateFilter } from "@/lib/affiliate-book"
import { useAffiliateActivity, useAffiliates } from "@/lib/affiliate-queries"
import { formatListDate } from "@/lib/queries"

const COLUMNS = ["Affiliate", "Code", "Status", "Country", "Sign-ups", "Earned", "Tax form", "Joined"]
const FILTERS: { value: AffiliateFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "approved", label: "Approved" },
  { value: "pending", label: "In review" },
  { value: "suspended", label: "Suspended" },
  { value: "rejected", label: "Rejected" },
  { value: "closed", label: "Closed" },
]

function AffiliatesList() {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  const status = (FILTERS.find((filter) => filter.value === params.get("status"))?.value ?? "all") as AffiliateFilter
  const query = params.get("q") ?? ""
  const openId = params.get("id")

  const affiliates = useAffiliates()
  const activity = useAffiliateActivity()
  const all = affiliates.data
  const rows = useMemo(() => (all ? filterAffiliates(all, status, query) : []), [all, status, query])
  const counts = useMemo(() => countByStatus(all ?? []), [all])
  const flags = useMemo(() => (all && activity.data ? fraudFlags(all, activity.data) : []), [all, activity.data])
  const open = all?.find((row) => row.id === openId) ?? null

  const setParams = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params.toString())
    for (const [key, value] of Object.entries(patch)) {
      if (value === null || value === "" || (key === "status" && value === "all")) next.delete(key)
      else next.set(key, value)
    }
    const search = next.toString()
    router.replace(search ? `${pathname}?${search}` : pathname, { scroll: false })
  }

  const filtered = status !== "all" || query.trim() !== ""

  return (
    <div className="space-y-6">
      <PageHeader title="Affiliates" description="Everyone on the affiliate program: codes, standing, earnings and tax forms." />

      <AffiliatesOverview />

      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <SearchField value={query} onChange={(value) => setParams({ q: value })} placeholder="Search name, email or code" className="w-72" />
          <FilterTabs
            variant="pills"
            ariaLabel="Filter by status"
            value={status}
            onChange={(value) => setParams({ status: value })}
            tabs={FILTERS.map((filter) => ({ ...filter, count: all ? counts[filter.value] ?? 0 : undefined }))}
          />
        </div>
        {all ? (
          <p className="text-[13px] text-muted-foreground" aria-live="polite">
            {rows.length === 1 ? "1 affiliate" : `${rows.length.toLocaleString("en-US")} affiliates`}
          </p>
        ) : null}

        <Card padding="none" className="overflow-hidden">
          {!all ? (
            affiliates.isError ? (
              <EmptyState
                title="Couldn’t load affiliates"
                message={
                  affiliateSchemaMissing(affiliates.error)
                    ? "The affiliate schema is not exposed in Supabase yet. Run the affiliate SQL, then add affiliate to the API exposed schemas."
                    : "Check your connection and reload the page."
                }
              />
            ) : (
              <SimpleTableSkeleton columns={COLUMNS} label="Loading affiliates" />
            )
          ) : rows.length === 0 ? (
            filtered ? (
              <EmptyState
                icon={Search}
                title="No affiliates match"
                message="Try a different name, email or code, or clear the filters."
                actions={
                  <Button type="button" size="sm" variant="outline" onClick={() => setParams({ status: null, q: null })}>
                    Clear filters
                  </Button>
                }
              />
            ) : (
              <EmptyState icon={Handshake} title="No affiliates yet" message="People who apply at affiliate.easner.com/apply show up in Applications first." />
            )
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  {COLUMNS.map((column) => (
                    <TableHead key={column} className={column === "Sign-ups" || column === "Earned" ? "text-right" : undefined}>
                      {column}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row) => {
                  const summary = activity.data ? summarizeAffiliate(row.id, activity.data) : null
                  const flagged = flags.some((flag) => flag.affiliateId === row.id)
                  return (
                    <TableRow
                      key={row.id}
                      tabIndex={0}
                      className="h-14 cursor-pointer"
                      data-state={row.id === openId ? "selected" : undefined}
                      onClick={() => setParams({ id: row.id })}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault()
                          setParams({ id: row.id })
                        }
                      }}
                    >
                      <TableCell>
                        <p className="text-sm font-medium text-foreground">
                          {row.name}
                          {flagged ? <span className="ml-2 text-xs font-medium text-destructive-text">Flagged</span> : null}
                        </p>
                        <p className="text-xs text-muted-foreground">{row.email}</p>
                      </TableCell>
                      <TableCell className="font-mono text-[13px]">{row.code ?? "–"}</TableCell>
                      <TableCell>
                        <AffiliateStatusBadge kind="affiliate" status={row.status} />
                      </TableCell>
                      <TableCell>{affiliateCountryLabel(row.country)}</TableCell>
                      <TableCell className="text-right tabular-nums">{summary ? summary.signups.toLocaleString("en-US") : "–"}</TableCell>
                      <TableCell className="text-right tabular-nums">{summary ? formatUsdCents(summary.earned) : "–"}</TableCell>
                      <TableCell>
                        <AffiliateStatusBadge kind="tax" status={row.tax_form_status} showIcon={false} />
                      </TableCell>
                      <TableCell className="tabular-nums text-muted-foreground">{formatListDate(row.created_at)}</TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </Card>
      </div>

      <AffiliateQuickView affiliate={open} activity={activity.data} flags={flags} onClose={() => setParams({ id: null })} />
    </div>
  )
}

export default function AffiliatesPage() {
  return (
    <Suspense fallback={null}>
      <AffiliatesList />
    </Suspense>
  )
}
