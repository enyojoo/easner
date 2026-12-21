"use client"

/** The live analytics source: rollup tables and aggregate functions in Supabase, read as the signed-in member (RLS decides). */
import { supabase } from "@/lib/supabase"
import type { FunnelCohortRow, FunnelDailyRow } from "./funnel"
import type { AnalyticsSource, AnalyticsStatus, BreakdownValue, DateRange, FeedbackRow, LiveNow, PageRow, SearchQueryRow, TodayPayload, TopPostRow, VitalAgg } from "./source"
import type { BlogStatsRow, SiteStatsRow } from "./types"

const n = (value: unknown) => (value === null || value === undefined ? 0 : Number(value))
const nn = (value: unknown) => (value === null || value === undefined ? null : Number(value))

async function rpc<T>(name: string, args: Record<string, unknown>): Promise<T[]> {
  const { data, error } = await supabase.rpc(name, args)
  if (error) throw new Error(error.message)
  return (data ?? []) as T[]
}

/** GET an admin route as the signed-in member. */
async function memberFetch(path: string): Promise<Response> {
  const { data } = await supabase.auth.getSession()
  const token = data.session?.access_token
  if (!token) throw new Error("Sign in again to continue.")
  return fetch(path, { headers: { authorization: `Bearer ${token}` } })
}

async function fetchStatus(): Promise<AnalyticsStatus> {
  let connection: { posthog?: { connected: boolean; missing?: string[] }; gsc?: { connected: boolean } } | null = null
  try {
    const { data } = await supabase.auth.getSession()
    const token = data.session?.access_token
    if (token) {
      const response = await fetch("/api/analytics/status", { headers: { authorization: `Bearer ${token}` } })
      if (response.ok) connection = await response.json()
    }
  } catch {
    connection = null
  }
  if (connection?.posthog && !connection.posthog.connected) return { state: "connect", missing: connection.posthog.missing ?? [] }

  const { data, error } = await supabase.from("analytics_sync_log").select("day").eq("source", "posthog").eq("status", "ok").order("day", { ascending: false }).limit(1)
  if (error) throw new Error(error.message)
  const lastDay = (data?.[0] as { day: string } | undefined)?.day ?? null
  if (!lastDay) return connection ? { state: "waiting" } : { state: "connect", missing: [] }
  return { state: "ready", lastDay, gsc: connection?.gsc ? connection.gsc.connected : null }
}

export function createSupabaseSource(): AnalyticsSource {
  return {
    status: fetchStatus,
    async daily(path, range) {
      const { data, error } = await supabase
        .from("site_stats_daily")
        .select("date, path, visitors, views, avg_time_s, bounces, exits, entries, conversions")
        .eq("path", path)
        .gte("date", range.from)
        .lte("date", range.to)
        .order("date")
      if (error) throw new Error(error.message)
      return (data ?? []).map((r): SiteStatsRow => ({ date: r.date, path: r.path, visitors: n(r.visitors), views: n(r.views), avg_time_s: nn(r.avg_time_s), bounces: n(r.bounces), exits: n(r.exits), entries: n(r.entries), conversions: n(r.conversions) }))
    },
    async dailyBy(path, range, dimension, value) {
      const { data, error } = await supabase
        .from("site_breakdown_daily")
        .select("date, visitors, views")
        .eq("path", path)
        .eq("dimension", dimension)
        .eq("value", value)
        .gte("date", range.from)
        .lte("date", range.to)
        .order("date")
      if (error) throw new Error(error.message)
      return (data ?? []).map((r): SiteStatsRow => ({ date: r.date, path, visitors: n(r.visitors), views: n(r.views), avg_time_s: null, bounces: 0, exits: 0, entries: 0, conversions: 0 }))
    },
    async pages(range) {
      const rows = await rpc<Record<string, unknown>>("analytics_pages", { p_from: range.from, p_to: range.to })
      return rows.map((r): PageRow => ({ path: String(r.path), views: n(r.views), visitors: n(r.visitors), avg_time_s: nn(r.avg_time_s), bounces: n(r.bounces), exits: n(r.exits), entries: n(r.entries), conversions: n(r.conversions) }))
    },
    async breakdown(range, path, dimension) {
      const rows = await rpc<Record<string, unknown>>("analytics_breakdown", { p_from: range.from, p_to: range.to, p_path: path, p_dimension: dimension })
      return rows.map((r): BreakdownValue => ({ value: String(r.value), visitors: n(r.visitors), views: n(r.views) }))
    },
    async search(range, scope, postId) {
      const rows = await rpc<Record<string, unknown>>("analytics_search", { p_from: range.from, p_to: range.to, p_scope: scope, p_post: postId ?? null })
      return rows.map((r): SearchQueryRow => ({ query: String(r.query), impressions: n(r.impressions), clicks: n(r.clicks), avg_position: nn(r.avg_position) }))
    },
    async topPosts(range, limit) {
      const rows = await rpc<Record<string, unknown>>("analytics_top_posts", { p_from: range.from, p_to: range.to, p_limit: limit })
      return rows.map((r): TopPostRow => ({
        post_id: String(r.post_id), slug: String(r.slug), title: String(r.title ?? ""), category_name: (r.category_name as string | null) ?? null, published_at: (r.published_at as string | null) ?? null,
        views: n(r.views), readers: n(r.readers), depth_25: n(r.depth_25), depth_50: n(r.depth_50), depth_75: n(r.depth_75), depth_100: n(r.depth_100), cta_clicks: n(r.cta_clicks), signups: n(r.signups), share_clicks: n(r.share_clicks), share_visits: n(r.share_visits),
      }))
    },
    async postDaily(postId: string, range: DateRange) {
      const { data, error } = await supabase.from("blog_stats_daily").select("*").eq("post_id", postId).gte("date", range.from).lte("date", range.to).order("date")
      if (error) throw new Error(error.message)
      return (data ?? []).map((r): BlogStatsRow => ({
        post_id: r.post_id, date: r.date, views: n(r.views), readers: n(r.readers), depth_25: n(r.depth_25), depth_50: n(r.depth_50), depth_75: n(r.depth_75), depth_100: n(r.depth_100),
        cta_clicks: n(r.cta_clicks), signups: n(r.signups), share_clicks: n(r.share_clicks), share_visits: n(r.share_visits), avg_time_s: nn(r.avg_time_s),
        sources: (r.sources ?? {}) as Record<string, number>, shares: (r.shares ?? {}) as Record<string, number>,
      }))
    },
    async feedback(postId) {
      const rows = await rpc<Record<string, unknown>>("analytics_feedback", { p_post: postId ?? null })
      return rows.map((r): FeedbackRow => ({ post_id: String(r.post_id), helpful: Boolean(r.helpful), reason: (r.reason as string | null) ?? null, votes: n(r.votes) }))
    },
    async pageSearch(range, path) {
      const { data, error } = await supabase
        .from("site_search_daily")
        .select("query, impressions, clicks, position")
        .eq("path", path)
        .gte("date", range.from)
        .lte("date", range.to)
        .limit(5000)
      if (error) throw new Error(error.message)
      const map = new Map<string, { impressions: number; clicks: number; weighted: number }>()
      for (const r of data ?? []) {
        const cur = map.get(r.query) ?? { impressions: 0, clicks: 0, weighted: 0 }
        cur.impressions += n(r.impressions)
        cur.clicks += n(r.clicks)
        cur.weighted += n(r.position) * n(r.impressions)
        map.set(r.query, cur)
      }
      return [...map.entries()]
        .map(([query, q]): SearchQueryRow => ({ query, impressions: q.impressions, clicks: q.clicks, avg_position: q.impressions ? Math.round((q.weighted / q.impressions) * 10) / 10 : null }))
        .sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions)
    },
    async live(): Promise<LiveNow | null> {
      const response = await memberFetch("/api/analytics/live")
      if (!response.ok) throw new Error("Live visitors didn’t load.")
      const body = (await response.json()) as { connected: boolean } & Partial<LiveNow>
      if (!body.connected) return null
      return { visitors: n(body.visitors), pages: Array.isArray(body.pages) ? body.pages : [], at: String(body.at ?? "") }
    },
    async today(): Promise<TodayPayload> {
      const response = await memberFetch("/api/analytics/today")
      const body = (await response.json().catch(() => ({}))) as Partial<TodayPayload> & { error?: string }
      if (!response.ok) throw new Error(body.error ?? "Today’s numbers didn’t load.")
      return { day: String(body.day), siteStats: body.siteStats ?? [], breakdowns: body.breakdowns ?? [], topPosts: body.topPosts ?? [] }
    },
    async vitals(range) {
      const rows = await rpc<Record<string, unknown>>("analytics_vitals", { p_from: range.from, p_to: range.to })
      return rows.map((r): VitalAgg => ({ path: String(r.path), metric: r.metric as VitalAgg["metric"], p75: n(r.p75), samples: n(r.samples) }))
    },
    async funnelDaily(range) {
      const { data, error } = await supabase
        .from("analytics_funnel_daily")
        .select("day, model, channel, source, medium, campaign, content, attribution_status, visitors, signup_clicks, signups, verified, moved_money")
        .gte("day", range.from)
        .lte("day", range.to)
        .limit(20000)
      if (error) throw new Error(error.message)
      return (data ?? []).map((r): FunnelDailyRow => ({
        day: r.day, model: r.model, channel: r.channel, source: r.source, medium: r.medium, campaign: r.campaign, content: r.content,
        attribution_status: r.attribution_status, visitors: n(r.visitors), signup_clicks: n(r.signup_clicks), signups: n(r.signups), verified: n(r.verified), moved_money: n(r.moved_money),
      }))
    },
    async funnelCohorts() {
      const { data, error } = await supabase
        .from("analytics_funnel_cohorts")
        .select("signup_week, channel, accounts, verified_14d, moved_14d, moved_30d")
        .order("signup_week", { ascending: false })
        .limit(200)
      if (error) throw new Error(error.message)
      return (data ?? []).map((r): FunnelCohortRow => ({
        signup_week: r.signup_week, channel: r.channel, accounts: n(r.accounts), verified_14d: n(r.verified_14d), moved_14d: n(r.moved_14d), moved_30d: n(r.moved_30d),
      }))
    },
  }
}
