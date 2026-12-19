import { analyticsEnv } from "@/lib/analytics/env"
import { createTtlCache, liveQuery, parseLive, type LiveNow } from "@/lib/analytics/live"
import { createHogQLRunner } from "@/lib/analytics/posthog"
import { memberClient } from "@/lib/server/analytics-member"

/**
 * Who is on easner.com now (OffSiteAnalytics Live pill and section): one PostHog query over the last 5 minutes,
 * shared by every open tab for 60 seconds. Members only.
 */
export const dynamic = "force-dynamic"

const cache = createTtlCache<LiveNow>(60_000)

export async function GET(request: Request) {
  const auth = await memberClient(request)
  if (auth instanceof Response) return auth
  const env = analyticsEnv(process.env)
  if (!env.posthog.ok) return Response.json({ connected: false }, { status: 200 })
  const posthog = env.posthog
  try {
    const now = Date.now()
    const live = await cache("live", now, async () => {
      const run = createHogQLRunner({ host: posthog.host, projectId: posthog.projectId, apiKey: posthog.apiKey })
      const result = await run("live", liveQuery())
      return parseLive(result.results, new Date(now))
    })
    return Response.json({ connected: true, ...live }, { headers: { "cache-control": "no-store" } })
  } catch {
    return Response.json({ error: "PostHog didn’t answer. Try again in a minute." }, { status: 502 })
  }
}
