/**
 * The Today period (OffSiteAnalytics): answers for today's date come from PostHog's live numbers; every other range
 * (the previous period when comparing) still comes from the rollups. Searches and vitals arrive with the nightly
 * rollup, so today has none.
 */
import type { AnalyticsSource, BreakdownValue, DateRange, PageRow, TodayPayload } from "./source.ts"
import { BLOG_PATH, SITE_PATH, type SiteStatsRow } from "./types.ts"

const isToday = (range: DateRange, day: string) => range.from === day && range.to === day

export function createTodaySource(base: AnalyticsSource, payload: TodayPayload): AnalyticsSource {
  const { day } = payload
  return {
    ...base,
    async daily(path, range) {
      if (!isToday(range, day)) return base.daily(path, range)
      return payload.siteStats.filter((r) => r.path === path)
    },
    async dailyBy(path, range, dimension, value) {
      if (!isToday(range, day)) return base.dailyBy(path, range, dimension, value)
      return payload.breakdowns
        .filter((b) => b.path === path && b.dimension === dimension && b.value === value)
        .map((b): SiteStatsRow => ({ date: day, path, visitors: b.visitors, views: b.views, avg_time_s: null, bounces: 0, exits: 0, entries: 0, conversions: 0 }))
    },
    async pages(range) {
      if (!isToday(range, day)) return base.pages(range)
      return payload.siteStats
        .filter((r) => r.path !== SITE_PATH && r.path !== BLOG_PATH)
        .map((r): PageRow => ({ path: r.path, views: r.views, visitors: r.visitors, avg_time_s: r.avg_time_s, bounces: r.bounces, exits: r.exits, entries: r.entries, conversions: r.conversions }))
        .sort((a, b) => b.views - a.views)
    },
    async breakdown(range, path, dimension) {
      if (!isToday(range, day)) return base.breakdown(range, path, dimension)
      return payload.breakdowns
        .filter((b) => b.path === path && b.dimension === dimension)
        .map((b): BreakdownValue => ({ value: b.value, visitors: b.visitors, views: b.views }))
        .sort((a, b) => b.visitors - a.visitors)
    },
    async search(range, scope, postId) {
      return isToday(range, day) ? [] : base.search(range, scope, postId)
    },
    async pageSearch(range, path) {
      return isToday(range, day) ? [] : base.pageSearch(range, path)
    },
    async topPosts(range, limit) {
      if (!isToday(range, day)) return base.topPosts(range, limit)
      return payload.topPosts.slice(0, limit)
    },
    async vitals(range) {
      return isToday(range, day) ? [] : base.vitals(range)
    },
  }
}
