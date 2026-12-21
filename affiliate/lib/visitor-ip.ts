const FINLAND_PEER = "35.228.130.12"
const STAMP = "x-easner-client-ip"

function firstHop(raw: string | null): string | null {
  const first = String(raw ?? "").split(",")[0]?.trim()
  return first || null
}

function normalizeIp(raw: string): string {
  let ip = raw.trim()
  if (ip.startsWith("[") && ip.includes("]")) ip = ip.slice(1, ip.indexOf("]"))
  if (/^::ffff:\d+\.\d+\.\d+\.\d+$/i.test(ip)) ip = ip.slice(7)
  return ip.toLowerCase()
}

function peerIp(headers: Headers): string | null {
  const raw = firstHop(headers.get("x-vercel-forwarded-for")) || firstHop(headers.get("x-real-ip"))
  return raw ? normalizeIp(raw) : null
}

/** Proven visitor address. The load-balancer stamp is used only when Vercel’s peer is Google or Finland. */
export function visitorIp(headers: Headers): string | null {
  const peer = peerIp(headers)
  if (!peer) return null
  if (peer === FINLAND_PEER || peer.startsWith("34.") || peer.startsWith("35.")) {
    const stamped = firstHop(headers.get(STAMP))
    return stamped ? normalizeIp(stamped) : null
  }
  return peer
}
