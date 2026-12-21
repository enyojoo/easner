/**
 * Fire-and-forget PostHog capture from proxy (Edge-compatible).
 * Posts to the PostHog host directly. The browser uses `/ingest`; that path is not a valid server URL.
 * Never include PII (email addresses).
 */
export async function captureDownloadRedirect(properties: {
  platform: string
  destination: string
  src?: string | null
  entry_host: string
  entry_path: string
  ip?: string | null
}): Promise<void> {
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY
  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST
  if (!key || !host) return

  const apiHost = host.replace(/\/$/, "")
  const ip = properties.ip?.trim() || null

  try {
    await fetch(`${apiHost}/capture/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(ip ? { "X-Forwarded-For": ip, "X-Real-IP": ip } : {}),
      },
      body: JSON.stringify({
        api_key: key,
        event: "download_redirect",
        properties: {
          ...properties,
          distinct_id: `anon_${properties.entry_host}`,
          $lib: "easner-website-proxy",
          ...(ip ? { $ip: ip } : {}),
        },
        timestamp: new Date().toISOString(),
      }),
      // Don't block redirects if PostHog is slow
      signal: AbortSignal.timeout(2000),
    })
  } catch {
    // Ignore analytics failures
  }
}
