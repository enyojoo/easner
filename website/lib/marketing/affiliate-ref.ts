export const REF_COOKIE = "easner_ref"
export const REF_MAX_AGE_SECONDS = 60 * 60 * 24 * 90

const CODE = /^[a-z0-9-]{3,32}$/

function normalizeAffiliateCode(value: string): string {
  return value.trim().toLowerCase()
}

function isAffiliateCode(value: string): boolean {
  return CODE.test(normalizeAffiliateCode(value))
}

export type StoredRef = { code: string; clickedAt: number }

export function readRefFromSearch(search: string): string | null {
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search)
  const raw = params.get("ref")
  if (!raw || !isAffiliateCode(raw)) return null
  return normalizeAffiliateCode(raw)
}

export function stripRefFromUrl(href: string): string {
  const url = new URL(href)
  url.searchParams.delete("ref")
  const search = url.searchParams.toString()
  return `${url.pathname}${search ? `?${search}` : ""}${url.hash}`
}

export function encodeRefCookie(code: string, clickedAt: number): string {
  return `${normalizeAffiliateCode(code)}.${clickedAt}`
}

export function decodeRefCookie(value: string | null | undefined): StoredRef | null {
  if (!value) return null
  const [code, clicked] = value.split(".")
  const clickedAt = Number(clicked)
  if (!code || !isAffiliateCode(code) || !Number.isFinite(clickedAt)) return null
  return { code: normalizeAffiliateCode(code), clickedAt }
}

/** Last click wins: a newer click replaces the stored one. */
export function lastClickWins(previous: StoredRef | null, next: StoredRef): StoredRef {
  if (!previous) return next
  return next.clickedAt >= previous.clickedAt ? next : previous
}

export function shouldSetRefCookie(canPersist: boolean): boolean {
  return canPersist
}

export function signupRefQuery(sessionRef: string | null, canPersist: boolean): string | null {
  if (canPersist) return null
  return sessionRef && isAffiliateCode(sessionRef) ? normalizeAffiliateCode(sessionRef) : null
}

export function withSignupRef(url: string, ref: string | null): string {
  if (!ref) return url
  const next = new URL(url)
  next.searchParams.set("ref", ref)
  return next.toString()
}
