import { destinationPathError, taggedPath } from "@easner/shared/utm-convention"

export type PublicShortLink = {
  code: string
  channel: string | null
  kind: string
  destination_path: string | null
  utm_source: string | null
  utm_medium: string | null
  utm_campaign: string | null
  utm_content: string | null
}

const GO_PATH = /^\/go\/([a-z0-9-]{1,40})(?:\/([a-z0-9-]{1,40}))?$/

export function parseGoPath(pathname: string): { code: string; channel: string | null } | null {
  const match = GO_PATH.exec(pathname)
  if (!match) return null
  return { code: match[1], channel: match[2] ?? null }
}

function safePath(path: string | null | undefined, fallback: string): string {
  if (!path || destinationPathError(path)) return fallback
  return path
}

/** 302 target for a /go request. Unknown codes go home; unpublished blog codes go to /blog. */
export function resolveGoDestination(pathname: string, rows: PublicShortLink[]): string {
  if (!pathname.startsWith("/go/") && pathname !== "/go") return "/"
  const parsed = parseGoPath(pathname)
  if (!parsed) return "/"
  const matches = rows.filter((row) => row.code === parsed.code)
  if (!matches.length) return "/"
  const row = parsed.channel
    ? matches.find((item) => item.channel === parsed.channel)
    : matches.find((item) => item.channel === null) ?? matches[0]
  if (!row) {
    return matches.some((item) => item.kind === "blog") ? "/blog" : "/"
  }
  const fallback = row.kind === "blog" ? "/blog" : "/"
  const unsafe = Boolean(row.destination_path && destinationPathError(row.destination_path))
  const path = safePath(row.destination_path, fallback)
  if (!parsed.channel || unsafe) return path
  return taggedPath(path, {
    utm_source: row.utm_source ?? undefined,
    utm_medium: row.utm_medium ?? undefined,
    utm_campaign: row.utm_campaign ?? undefined,
    utm_content: row.utm_content ?? undefined,
  })
}
