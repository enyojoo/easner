"use client"

import { Fragment, useMemo, useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { FilterTabs } from "@/components/ui/filter-tabs"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Section } from "@/components/analytics/parts"
import { copyText } from "@/components/ui/copy-field"
import { formatCount } from "@/lib/analytics/aggregate"
import {
  appEventsPresent,
  funnelCsv,
  funnelText,
  groupByChannel,
  groupByPost,
  lastUtcWeek,
  type FunnelGroupRow,
  type FunnelModel,
} from "@/lib/analytics/funnel"
import { useFunnelCohorts, useFunnelDaily } from "@/lib/analytics/hooks"
import { isoDay } from "@/lib/analytics/paths"
import type { DateRange } from "@/lib/analytics/source"

function download(name: string, csv: string) {
  const blob = new Blob([csv], { type: "text/csv" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = name
  a.click()
  URL.revokeObjectURL(url)
}

function FunnelTable({ rows, appEvents, expand }: { rows: FunnelGroupRow[]; appEvents: boolean; expand?: boolean }) {
  const [open, setOpen] = useState<string | null>(null)
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead className="text-right">Visitors</TableHead>
          <TableHead className="text-right">Sign-up clicks</TableHead>
          <TableHead className="text-right">Sign-ups</TableHead>
          <TableHead className="text-right">Verified</TableHead>
          <TableHead className="text-right">Moved money</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <Fragment key={row.key}>
            <TableRow>
              <TableCell>
                {expand && row.children?.length ? (
                  <button type="button" className="font-medium text-foreground hover:underline" onClick={() => setOpen(open === row.key ? null : row.key)}>
                    {row.label}
                  </button>
                ) : (
                  row.label
                )}
              </TableCell>
              <TableCell className="text-right tabular-nums">{formatCount(row.visitors)}</TableCell>
              <TableCell className="text-right tabular-nums">{formatCount(row.signup_clicks)}</TableCell>
              <TableCell className="text-right tabular-nums">{appEvents ? formatCount(row.signups) : "—"}</TableCell>
              <TableCell className="text-right tabular-nums">{appEvents ? formatCount(row.verified) : "—"}</TableCell>
              <TableCell className="text-right tabular-nums">{appEvents ? formatCount(row.moved_money) : "—"}</TableCell>
            </TableRow>
            {open === row.key
              ? row.children?.map((child) => (
                  <TableRow key={child.key}>
                    <TableCell className="pl-8 text-muted-foreground">{child.label}</TableCell>
                    <TableCell className="text-right tabular-nums">{formatCount(child.visitors)}</TableCell>
                    <TableCell className="text-right tabular-nums">{formatCount(child.signup_clicks)}</TableCell>
                    <TableCell className="text-right tabular-nums">{appEvents ? formatCount(child.signups) : "—"}</TableCell>
                    <TableCell className="text-right tabular-nums">{appEvents ? formatCount(child.verified) : "—"}</TableCell>
                    <TableCell className="text-right tabular-nums">{appEvents ? formatCount(child.moved_money) : "—"}</TableCell>
                  </TableRow>
                ))
              : null}
          </Fragment>
        ))}
      </TableBody>
    </Table>
  )
}

export function FunnelTab({ range }: { range?: DateRange }) {
  const today = isoDay(new Date())
  const week = range ?? lastUtcWeek(today)
  const daily = useFunnelDaily(week)
  const cohorts = useFunnelCohorts()
  const [model, setModel] = useState<FunnelModel>("last")
  const rows = daily.data ?? []
  const appEvents = appEventsPresent(rows)
  const posts = useMemo(() => groupByPost(rows), [rows])
  const channels = useMemo(() => groupByChannel(rows, model), [rows, model])
  const weeks = useMemo(() => {
    const list = [...new Set((cohorts.data ?? []).map((row) => row.signup_week))].sort().slice(-6)
    return (cohorts.data ?? []).filter((row) => list.includes(row.signup_week))
  }, [cohorts.data])

  const copy = async (title: string, table: FunnelGroupRow[]) => {
    if (await copyText(funnelText(title, table, appEvents))) toast.success("Copied")
    else toast.error("Couldn’t copy. Try again.")
  }

  if (daily.isLoading) return <Skeleton className="h-72 w-full rounded-xl" />

  return (
    <div className="space-y-6">
      {!appEvents ? (
        <p className="rounded-lg bg-muted px-4 py-2 text-sm text-muted-foreground">
          Visitors and sign-up clicks are in. Sign-ups, verified and moved money start when the app sends those events.
        </p>
      ) : null}

      <Section
        title="By post"
        description="Last touch. Dated post codes add up under the code."
        flush
        actions={
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => download("funnel-posts.csv", funnelCsv(posts, "post"))}>CSV</Button>
            <Button type="button" variant="outline" size="sm" onClick={() => void copy("By post", posts)}>Copy as text</Button>
          </div>
        }
      >
        {posts.length ? <FunnelTable rows={posts} appEvents={appEvents} expand /> : <p className="px-6 pb-6 text-sm text-muted-foreground">No funnel rows in this week yet.</p>}
      </Section>

      <Section
        title="By channel, source and campaign"
        description="Direct and no_cookie stay as their own rows."
        flush
        actions={
          <div className="flex flex-wrap gap-2">
            <FilterTabs<FunnelModel> variant="pills" ariaLabel="Touch model" tabs={[{ value: "last", label: "Last touch" }, { value: "first", label: "First touch" }]} value={model} onChange={setModel} />
            <Button type="button" variant="outline" size="sm" onClick={() => download("funnel-channels.csv", funnelCsv(channels, "channel"))}>CSV</Button>
            <Button type="button" variant="outline" size="sm" onClick={() => void copy("By channel", channels)}>Copy as text</Button>
          </div>
        }
      >
        {channels.length ? <FunnelTable rows={channels} appEvents={appEvents} /> : <p className="px-6 pb-6 text-sm text-muted-foreground">No funnel rows in this week yet.</p>}
      </Section>

      <Section title="Cohorts" description="Last 6 sign-up weeks by last-touch channel." flush>
        {weeks.length ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Week</TableHead>
                <TableHead>Channel</TableHead>
                <TableHead className="text-right">Accounts</TableHead>
                <TableHead className="text-right">Verified in 14 days</TableHead>
                <TableHead className="text-right">Moved in 14 days</TableHead>
                <TableHead className="text-right">Moved in 30 days</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {weeks.map((row) => (
                <TableRow key={`${row.signup_week}-${row.channel}`}>
                  <TableCell>{row.signup_week}</TableCell>
                  <TableCell>{row.channel}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatCount(row.accounts)}</TableCell>
                  <TableCell className="text-right tabular-nums">{appEvents && row.accounts ? `${Math.round((row.verified_14d / row.accounts) * 100)}%` : "—"}</TableCell>
                  <TableCell className="text-right tabular-nums">{appEvents && row.accounts ? `${Math.round((row.moved_14d / row.accounts) * 100)}%` : "—"}</TableCell>
                  <TableCell className="text-right tabular-nums">{appEvents && row.accounts ? `${Math.round((row.moved_30d / row.accounts) * 100)}%` : "—"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <p className="px-6 pb-6 text-sm text-muted-foreground">Cohorts start when the app sends account_created.</p>
        )}
      </Section>
    </div>
  )
}
