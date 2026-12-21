"use client"

import { createContext, useContext, useMemo } from "react"
import { useQuery } from "@tanstack/react-query"
import { useAuth } from "@/lib/auth-context"
import { createSupabaseSource } from "./supabase-source"
import type { AnalyticsSource, DateRange } from "./source"
import type { Dimension } from "./types.ts"

/** The dashboard reads through a source: live Supabase by default, sample data in the dev harness (/dev/analytics). */
export type SourceId = "live" | "sample" | "today-live" | "today-sample"

interface Ctx {
  id: SourceId
  source: AnalyticsSource
  /** Sample data needs no sign-in. */
  alwaysEnabled: boolean
}

const liveSource = createSupabaseSource()
const AnalyticsContext = createContext<Ctx>({ id: "live", source: liveSource, alwaysEnabled: false })

export function AnalyticsSourceProvider({ id, source, children }: { id: SourceId; source: AnalyticsSource; children: React.ReactNode }) {
  const value = useMemo(() => ({ id, source, alwaysEnabled: id === "sample" || id === "today-sample" }), [id, source])
  return <AnalyticsContext.Provider value={value}>{children}</AnalyticsContext.Provider>
}

export function useAnalyticsMode(): "live" | "sample" {
  const { id } = useContext(AnalyticsContext)
  return id === "sample" || id === "today-sample" ? "sample" : "live"
}

/** The current source, for wrapping it (the Today period). */
export function useAnalyticsContext(): Ctx {
  return useContext(AnalyticsContext)
}

const FIVE_MIN = 5 * 60_000

function useRollup<T>(key: unknown[], run: (source: AnalyticsSource) => Promise<T>, enabled = true) {
  const ctx = useContext(AnalyticsContext)
  const { adminQueriesEnabled } = useAuth()
  return useQuery({
    queryKey: ["admin", "analytics", ctx.id, ...key],
    queryFn: () => run(ctx.source),
    enabled: enabled && (ctx.alwaysEnabled || adminQueriesEnabled),
    staleTime: FIVE_MIN,
    meta: ctx.id === "live" || ctx.id === "today-live" ? { webPersist: "reduced" } : undefined,
  })
}

const r = (range: DateRange) => `${range.from}:${range.to}`

export const useAnalyticsStatus = () => useRollup(["status"], (s) => s.status())
export const useDaily = (path: string, range: DateRange, enabled = true) => useRollup(["daily", path, r(range)], (s) => s.daily(path, range), enabled)
export const useDailyBy = (path: string, range: DateRange, dimension: Dimension, value: string, enabled = true) =>
  useRollup(["daily-by", path, dimension, value, r(range)], (s) => s.dailyBy(path, range, dimension, value), enabled && value !== "")
export const usePages = (range: DateRange) => useRollup(["pages", r(range)], (s) => s.pages(range))
export const useBreakdown = (range: DateRange, path: string, dimension: Parameters<AnalyticsSource["breakdown"]>[2], enabled = true) =>
  useRollup(["breakdown", path, dimension, r(range)], (s) => s.breakdown(range, path, dimension), enabled)
export const useSearch = (range: DateRange, scope: "site" | "blog", postId?: string) => useRollup(["search", scope, postId ?? "", r(range)], (s) => s.search(range, scope, postId))
export const useTopPosts = (range: DateRange, limit: number, enabled = true) => useRollup(["top-posts", limit, r(range)], (s) => s.topPosts(range, limit), enabled)
export const usePostDaily = (postId: string, range: DateRange) => useRollup(["post-daily", postId, r(range)], (s) => s.postDaily(postId, range))
export const useFeedback = (postId?: string) => useRollup(["feedback", postId ?? "all"], (s) => s.feedback(postId))
export const useVitals = (range: DateRange) => useRollup(["vitals", r(range)], (s) => s.vitals(range))
export const usePageSearch = (range: DateRange, path: string, enabled = true) =>
  useRollup(["page-search", path, r(range)], (s) => s.pageSearch(range, path), enabled && path !== "")
export const useFunnelDaily = (range: DateRange) => useRollup(["funnel-daily", r(range)], (s) => s.funnelDaily(range))
export const useFunnelCohorts = () => useRollup(["funnel-cohorts"], (s) => s.funnelCohorts())

/** Today so far, from PostHog (refreshed every 10 minutes on the server; kept in the cache between visits). */
export function useToday(enabled: boolean) {
  const ctx = useContext(AnalyticsContext)
  const { adminQueriesEnabled } = useAuth()
  return useQuery({
    queryKey: ["admin", "analytics", ctx.id, "today-payload"],
    queryFn: () => ctx.source.today(),
    enabled: enabled && (ctx.alwaysEnabled || adminQueriesEnabled),
    staleTime: 5 * 60_000,
    refetchInterval: enabled ? 10 * 60_000 : false,
  })
}

/** People on the site now. Every 30 seconds while the tab is visible; the server shares one PostHog query a minute. */
export function useLive() {
  const ctx = useContext(AnalyticsContext)
  const { adminQueriesEnabled } = useAuth()
  return useQuery({
    queryKey: ["admin", "analytics", ctx.id === "today-sample" ? "sample" : ctx.id === "today-live" ? "live" : ctx.id, "live-now"],
    queryFn: () => ctx.source.live(),
    enabled: ctx.alwaysEnabled || adminQueriesEnabled,
    refetchInterval: 30_000,
    refetchIntervalInBackground: false,
    staleTime: 25_000,
  })
}
