/**
 * Visitor IP for consent, PostHog, and rate limits.
 * The Google load balancer and Finland Caddy stamp `x-easner-client-ip`.
 * That header is trusted only when Vercel’s peer is the Finland VM or a Google frontend.
 * A visitor who reaches Vercel directly cannot choose this value.
 */

const FINLAND_PEER = "35.228.130.12"
const STAMP = "x-easner-client-ip"

function firstHop(raw: string | null): string | null {
  const first = String(raw ?? "").split(",")[0]?.trim()
  return first || null
}

function normalizeIp(raw: string): string {
  let ip = raw.trim()
  if (ip.startsWith("[") && ip.includes("]")) ip = ip.slice(1, ip.indexOf("]"))
  const zone = ip.indexOf("%")
  if (zone > 0) ip = ip.slice(0, zone)
  if (/^::ffff:\d+\.\d+\.\d+\.\d+$/i.test(ip)) ip = ip.slice(7)
  return ip.toLowerCase()
}

function isSingleIp(ip: string): boolean {
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(ip)) {
    return ip.split(".").every((part) => {
      const n = Number(part)
      return Number.isInteger(n) && n >= 0 && n <= 255 && String(n) === part
    })
  }
  return ip.includes(":") && /^[0-9a-f:]+$/.test(ip)
}

function peerIp(headers: Headers): string | null {
  const raw = firstHop(headers.get("x-vercel-forwarded-for")) || firstHop(headers.get("x-real-ip"))
  return raw ? normalizeIp(raw) : null
}

function isGoogleFrontend(ip: string): boolean {
  return ip.startsWith("34.") || ip.startsWith("35.")
}

function stampedVisitor(headers: Headers): string | null {
  const stamped = firstHop(headers.get(STAMP))
  if (!stamped) return null
  const ip = normalizeIp(stamped)
  return isSingleIp(ip) ? ip : null
}

/** True when this request arrived through Finland Caddy or the Google load balancer. */
export function viaEasnerEdge(headers: Headers): boolean {
  const peer = peerIp(headers)
  return Boolean(peer && (peer === FINLAND_PEER || isGoogleFrontend(peer)))
}

/** Proven visitor address, or the direct Vercel peer. Null when nothing usable is present. */
export function visitorIp(headers: Headers): string | null {
  const peer = peerIp(headers)
  if (!peer) return null
  if (peer === FINLAND_PEER || isGoogleFrontend(peer)) {
    return stampedVisitor(headers)
  }
  return isSingleIp(peer) ? peer : null
}
