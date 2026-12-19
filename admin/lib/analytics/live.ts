/**
 * Today and Live, straight from PostHog (OffSiteAnalytics). The nightly rollups end yesterday; these two answer for
 * now. Both are a handful of HogQL queries, cached on the server so many open tabs cost PostHog the same as one.
 * Pure parts only (node's test runner reads this file).
 */
import { hogqlQueries } from "./posthog.ts"

/** The subset of the nightly queries that Today needs: totals, pages, sessions, time, conversions and the site's sources, countries and devices. */
export const TODAY_QUERY_NAMES = [
  "pages",
  "totals_site",
  "totals_blog",
  "time",
  "sessions",
  "ctas",
  "referrers_site",
  "dim_country_site",
  "dim_device_site",
] as const

export function todayQueries(day: string): Array<{ name: string; query: string }> {
  const wanted = new Set<string>(TODAY_QUERY_NAMES)
  return hogqlQueries(day).filter((q) => wanted.has(q.name))
}

/** People on the marketing site in the last 5 minutes, and the pages they're reading. One query. */
export const LIVE_WINDOW_MINUTES = 5
export function liveQuery(): string {
  return [
    "select count(distinct distinct_id) as visitors, topK(8)(properties.$pathname) as pages",
    "from events",
    "where event = '$pageview'",
    "and (properties.$host = 'www.easner.com' or properties.$host = 'easner.com')",
    `and timestamp > now() - interval ${LIVE_WINDOW_MINUTES} minute`,
  ].join(" ")
}

export interface LiveNow {
  visitors: number
  pages: string[]
  at: string
}

export function parseLive(results: unknown[][], at: Date): LiveNow {
  const [visitors, pages] = results[0] ?? []
  const n = Number(visitors)
  return {
    visitors: Number.isFinite(n) ? n : 0,
    pages: Array.isArray(pages) ? pages.map((p) => String(p ?? "")).filter(Boolean) : [],
    at: at.toISOString(),
  }
}

/** A tiny in-memory cache with a time limit, per server instance. */
export function createTtlCache<T>(ttlMs: number) {
  let entry: { key: string; at: number; value: Promise<T> } | null = null
  return (key: string, now: number, load: () => Promise<T>): Promise<T> => {
    if (entry && entry.key === key && now - entry.at < ttlMs) return entry.value
    const value = load()
    entry = { key, at: now, value }
    // A failure is not cached: the next request tries again.
    value.catch(() => {
      if (entry?.value === value) entry = null
    })
    return value
  }
}
