"use client"

import { ExternalLink, Filter } from "lucide-react"
import { SITE_ORIGIN } from "@easner/blog-content"
import { Button } from "@/components/ui/button"
import { DetailList, DetailRow } from "@/components/ui/detail-list"
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { BarList, TrafficChart } from "@/components/analytics/parts"
import { CHANNEL_LABELS } from "@/lib/analytics/classify"
import { countryName, fillDays, formatCount, formatDuration, formatPercent, formatRange, formatVital, vitalStatus } from "@/lib/analytics/aggregate"
import { hasBreakdowns } from "@/lib/analytics/filters"
import { useBreakdown, useDaily, usePageSearch, useVitals } from "@/lib/analytics/hooks"
import type { DateRange, PageRow } from "@/lib/analytics/source"
import type { Channel, VitalMetric } from "@/lib/analytics/types"

const capital = (value: string) => value.charAt(0).toUpperCase() + value.slice(1)
const METRICS: VitalMetric[] = ["LCP", "INP", "CLS"]

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3">
      <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      {children}
    </section>
  )
}

/**
 * The page drill-down (OffSiteAnalytics): one page's numbers for the period. Sources, countries and devices exist for
 * the whole site, the blog and each post only (that's what the nightly job rolls up), so other pages say so.
 */
export function PageSheet({
  page, range, onClose, onFilter,
}: {
  page: PageRow | null
  range: DateRange
  onClose: () => void
  onFilter: (path: string) => void
}) {
  const path = page?.path ?? ""
  const open = Boolean(page)
  const lists = open && hasBreakdowns(path)
  const daily = useDaily(path || "/", range, open)
  const sources = useBreakdown(range, path, "source", lists)
  const countries = useBreakdown(range, path, "country", lists)
  const devices = useBreakdown(range, path, "device", lists)
  const search = usePageSearch(range, path, open)
  const vitals = useVitals(range)
  const pageVitals = (vitals.data ?? []).filter((v) => v.path === path && METRICS.includes(v.metric))
  const topQuery = search.data?.[0]

  return (
    <Sheet open={open} onOpenChange={(next) => !next && onClose()}>
      <SheetContent className="sm:max-w-[560px]">
        {page ? (
          <>
            <SheetHeader>
              <SheetTitle className="break-all">{page.path}</SheetTitle>
              <SheetDescription>{formatRange(range)}</SheetDescription>
            </SheetHeader>
            <div className="flex-1 space-y-6 overflow-y-auto px-6 pb-6">
              <DetailList>
                <DetailRow label="Page views">{formatCount(page.views)}</DetailRow>
                <DetailRow label="Visitors">{formatCount(page.visitors)}</DetailRow>
                <DetailRow label="Avg. time">{formatDuration(page.avg_time_s)}</DetailRow>
                <DetailRow label="Bounce">{page.entries > 0 ? formatPercent(page.bounces / page.entries) : "n/a"}</DetailRow>
                <DetailRow label="Entries · exits">{`${formatCount(page.entries)} · ${formatCount(page.exits)}`}</DetailRow>
                <DetailRow label="Conversions">{formatCount(page.conversions)}</DetailRow>
                <DetailRow label="Top Google query">
                  {topQuery ? `${topQuery.query} (${formatCount(topQuery.clicks)} clicks)` : search.isLoading ? "Loading" : "None in this period"}
                </DetailRow>
              </DetailList>

              <Block title="Per day">
                {daily.data && daily.data.length > 0 ? (
                  <TrafficChart compact points={fillDays(daily.data, range)} />
                ) : (
                  <p className="text-sm text-muted-foreground">{daily.isLoading ? "Loading." : "No views in this period."}</p>
                )}
              </Block>

              {lists ? (
                <>
                  <Block title="Sources">
                    <BarList rows={sources.data} loading={sources.isLoading} label={(v) => CHANNEL_LABELS[v as Channel] ?? capital(v)} limit={6} />
                  </Block>
                  <Block title="Countries">
                    <BarList rows={countries.data} loading={countries.isLoading} label={countryName} limit={6} />
                  </Block>
                  <Block title="Devices">
                    <BarList rows={devices.data} loading={devices.isLoading} label={capital} limit={4} />
                  </Block>
                </>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Sources, countries and devices are rolled up for the whole site, the blog and each post, not for this page.
                </p>
              )}

              <Block title="Site health">
                {pageVitals.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Not enough measured visits for web vitals.</p>
                ) : (
                  <DetailList>
                    {METRICS.map((metric) => {
                      const v = pageVitals.find((x) => x.metric === metric)
                      return (
                        <DetailRow key={metric} label={metric}>
                          {v ? `${formatVital(metric, v.p75)} · ${vitalStatus(metric, v.p75)}` : "n/a"}
                        </DetailRow>
                      )
                    })}
                  </DetailList>
                )}
              </Block>
            </div>
            <SheetFooter>
              <Button type="button" variant="outline" onClick={() => onFilter(page.path)}>
                <Filter aria-hidden />
                Filter Analytics to this page
              </Button>
              <Button asChild variant="primary">
                <a href={`${SITE_ORIGIN}${page.path}`} target="_blank" rel="noopener noreferrer">
                  <ExternalLink aria-hidden />
                  Open page
                </a>
              </Button>
            </SheetFooter>
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  )
}
