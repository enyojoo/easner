/** What the dashboard reads. The production source is Supabase (supabase-source.ts); the dev harness swaps in sample data. */
import type { FunnelCohortRow, FunnelDailyRow } from "./funnel.ts"
import type { BlogStatsRow, BreakdownRow, Dimension, SiteStatsRow, VitalMetric } from "./types.ts"

export interface DateRange {
  from: string
  to: string
}

export interface PageRow {
  path: string
  views: number
  visitors: number
  avg_time_s: number | null
  bounces: number
  exits: number
  entries: number
  conversions: number
}
export interface BreakdownValue {
  value: string
  visitors: number
  views: number
}
export interface SearchQueryRow {
  query: string
  impressions: number
  clicks: number
  avg_position: number | null
}
export interface TopPostRow {
  post_id: string
  slug: string
  title: string
  category_name: string | null
  published_at: string | null
  views: number
  readers: number
  depth_25: number
  depth_50: number
  depth_75: number
  depth_100: number
  cta_clicks: number
  signups: number
  share_clicks: number
  share_visits: number
}
export interface FeedbackRow {
  post_id: string
  helpful: boolean
  reason: string | null
  votes: number
}
export interface VitalAgg {
  path: string
  metric: VitalMetric
  p75: number
  samples: number
}

/** Who is on the site now (last 5 minutes), from PostHog. */
export interface LiveNow {
  visitors: number
  pages: string[]
  at: string
}

/** Today so far, from PostHog: the same shapes as the rollups, for one day. */
export interface TodayPayload {
  day: string
  siteStats: SiteStatsRow[]
  breakdowns: BreakdownRow[]
  topPosts: TopPostRow[]
}

export type AnalyticsStatus =
  | { state: "ready"; lastDay: string | null; gsc: boolean | null }
  | { state: "connect"; missing: string[] }
  | { state: "waiting" }

export interface AnalyticsSource {
  status(): Promise<AnalyticsStatus>
  /** One row per day for a scope path ('*' whole site, '/blog/*' the blog). */
  daily(path: string, range: DateRange): Promise<SiteStatsRow[]>
  /**
   * One row per day for one value of one dimension ('country' = 'NG', 'device' = 'mobile', 'source' = 'search'), for a
   * scope path. The rollups hold each dimension on its own, so only visitors and views are known: the other fields are
   * 0 or null. Filters on two dimensions at once cannot be answered.
   */
  dailyBy(path: string, range: DateRange, dimension: Dimension, value: string): Promise<SiteStatsRow[]>
  pages(range: DateRange): Promise<PageRow[]>
  breakdown(range: DateRange, path: string, dimension: Dimension): Promise<BreakdownValue[]>
  search(range: DateRange, scope: "site" | "blog", postId?: string): Promise<SearchQueryRow[]>
  topPosts(range: DateRange, limit: number): Promise<TopPostRow[]>
  postDaily(postId: string, range: DateRange): Promise<BlogStatsRow[]>
  /** Helpful votes for one post, or every post. */
  feedback(postId?: string): Promise<FeedbackRow[]>
  vitals(range: DateRange): Promise<VitalAgg[]>
  /** Google searches that landed on one page (Search Console, site_search_daily). */
  pageSearch(range: DateRange, path: string): Promise<SearchQueryRow[]>
  /** People on the site in the last 5 minutes; null when PostHog isn't connected. */
  live(): Promise<LiveNow | null>
  /** Today so far, straight from PostHog. */
  today(): Promise<TodayPayload>
  funnelDaily(range: DateRange): Promise<FunnelDailyRow[]>
  funnelCohorts(): Promise<FunnelCohortRow[]>
}
