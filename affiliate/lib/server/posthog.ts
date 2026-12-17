import "server-only"
import { PostHog } from "posthog-node"

let client: PostHog | null = null

function posthog(): PostHog | null {
  const key = process.env.POSTHOG_API_KEY?.trim()
  if (!key) return null
  client ??= new PostHog(key, { host: process.env.POSTHOG_HOST?.trim() || "https://us.i.posthog.com" })
  return client
}

export async function captureAffiliateEvent(
  event: string,
  distinctId: string,
  properties: Record<string, unknown> = {},
) {
  const ph = posthog()
  if (!ph) return
  ph.capture({ distinctId, event, properties })
  await ph.flush()
}
