import { analyticsEnv } from "@/lib/analytics/env"
import { createTtlCache, todayQueries } from "@/lib/analytics/live"
import { isoDay } from "@/lib/analytics/paths"
import { buildPostHogDay, createHogQLRunner } from "@/lib/analytics/posthog"
import type { PostHogDay } from "@/lib/analytics/types"
import { memberClient } from "@/lib/server/analytics-member"

/**
 * Today so far (OffSiteAnalytics period "Today"): the nightly rollups end yesterday, so today's totals, pages,
 * sessions, conversions and the site's sources, countries and devices come straight from PostHog. Nine light queries,
 * shared by every open tab for 10 minutes. Members only. Posts are matched to ids with the member's own access.
 */
export const dynamic = "force-dynamic"
export const maxDuration = 60

const cache = createTtlCache<PostHogDay>(10 * 60_000)

export async function GET(request: Request) {
  const auth = await memberClient(request)
  if (auth instanceof Response) return auth
  const env = analyticsEnv(process.env)
  if (!env.posthog.ok) return Response.json({ error: "PostHog isn’t connected." }, { status: 503 })
  const posthog = env.posthog
  const day = isoDay(new Date())
  try {
    const result = await cache(day, Date.now(), async () => {
      const run = createHogQLRunner({ host: posthog.host, projectId: posthog.projectId, apiKey: posthog.apiKey })
      const raw: Record<string, unknown[][]> = {}
      const queries = todayQueries(day)
      let next = 0
      const worker = async () => {
        while (next < queries.length) {
          const q = queries[next++]
          raw[q.name] = (await run(`today ${q.name}`, q.query)).results
        }
      }
      await Promise.all(Array.from({ length: 3 }, worker))
      return buildPostHogDay(day, raw)
    })

    const slugs = result.blogStats.map((b) => b.slug)
    const { data: posts } = slugs.length
      ? await auth.client.from("blog_posts").select("id, slug, title, published_at, blog_categories(name)").in("slug", slugs)
      : { data: [] as never[] }
    type PostMeta = { id: string; slug: string; title: string; published_at: string | null; blog_categories: { name: string } | { name: string }[] | null }
    const bySlug = new Map(((posts ?? []) as PostMeta[]).map((p) => [p.slug, p]))
    const topPosts = result.blogStats
      .map((b) => {
        const post = bySlug.get(b.slug)
        if (!post) return null
        const category = Array.isArray(post.blog_categories) ? post.blog_categories[0] : post.blog_categories
        return {
          post_id: post.id, slug: post.slug, title: post.title, category_name: category?.name ?? null, published_at: post.published_at,
          views: b.views, readers: b.readers, depth_25: b.depth_25, depth_50: b.depth_50, depth_75: b.depth_75, depth_100: b.depth_100,
          cta_clicks: b.cta_clicks, signups: b.signups, share_clicks: b.share_clicks, share_visits: b.share_visits,
        }
      })
      .filter((row) => row !== null)
      .sort((a, b) => b.views - a.views)

    return Response.json(
      { day, siteStats: result.siteStats, breakdowns: result.breakdowns, topPosts },
      { headers: { "cache-control": "no-store" } },
    )
  } catch {
    return Response.json({ error: "PostHog didn’t answer. Try again in a minute." }, { status: 502 })
  }
}
