/**
 * First- and last-touch cookie `easner_attr`. easnerbanking reads the same format at sign-up.
 * Compact JSON, URL-encoded: {"v":1,"ft":{...},"lt":{...}}. Empty keys are omitted.
 */

export const ATTR_COOKIE = "easner_attr"
export const ATTR_MAX_AGE_SECONDS = 60 * 60 * 24 * 90
export const ATTR_MAX_VALUE = 200
export const ATTR_MAX_BYTES = 1024

export type AttrTouch = {
  s?: string
  m?: string
  c?: string
  ct?: string
  t?: string
  ch?: string
  lp?: string
  rd?: string
  d?: string
}

export type AttrCookieValue = {
  v: 1
  ft?: AttrTouch
  lt?: AttrTouch
}

const TOUCH_KEYS = ["s", "m", "c", "ct", "t", "ch", "lp", "rd", "d"] as const

function clip(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined
  const trimmed = value.trim()
  if (!trimmed) return undefined
  return trimmed.slice(0, ATTR_MAX_VALUE)
}

export function cleanTouch(input: AttrTouch | null | undefined): AttrTouch {
  const touch: AttrTouch = {}
  if (!input || typeof input !== "object") return touch
  for (const key of TOUCH_KEYS) {
    const value = clip(input[key])
    if (value) touch[key] = value
  }
  return touch
}

function compact(value: AttrCookieValue): AttrCookieValue {
  const next: AttrCookieValue = { v: 1 }
  const ft = cleanTouch(value.ft)
  const lt = cleanTouch(value.lt)
  if (Object.keys(ft).length) next.ft = ft
  if (Object.keys(lt).length) next.lt = lt
  return next
}

function encodedSize(value: AttrCookieValue): number {
  return encodeURIComponent(JSON.stringify(value)).length
}

/** Drop term, then referring domain, until the cookie fits in 1 KB. */
export function fitAttrCookie(value: AttrCookieValue): AttrCookieValue {
  const next = compact(value)
  const drop = (key: "t" | "rd") => {
    if (next.ft) delete next.ft[key]
    if (next.lt) delete next.lt[key]
  }
  if (encodedSize(next) > ATTR_MAX_BYTES) drop("t")
  if (encodedSize(next) > ATTR_MAX_BYTES) drop("rd")
  const shrink = (touch: AttrTouch | undefined, max: number) => {
    if (!touch) return
    for (const key of TOUCH_KEYS) {
      const value = touch[key]
      if (value && value.length > max) touch[key] = value.slice(0, max)
    }
  }
  for (const max of [80, 40, 20]) {
    if (encodedSize(next) <= ATTR_MAX_BYTES) break
    shrink(next.ft, max)
    shrink(next.lt, max)
  }
  return compact(next)
}

export function encodeAttrCookie(value: AttrCookieValue): string {
  return encodeURIComponent(JSON.stringify(fitAttrCookie(value)))
}

export function decodeAttrCookie(raw: string | null | undefined): AttrCookieValue | null {
  if (!raw) return null
  try {
    const parsed = JSON.parse(decodeURIComponent(raw)) as unknown
    if (!parsed || typeof parsed !== "object") return null
    const record = parsed as { v?: unknown; ft?: unknown; lt?: unknown }
    if (record.v !== 1) return null
    const value: AttrCookieValue = { v: 1 }
    if (record.ft && typeof record.ft === "object") value.ft = cleanTouch(record.ft as AttrTouch)
    if (record.lt && typeof record.lt === "object") value.lt = cleanTouch(record.lt as AttrTouch)
    if (!value.ft && !value.lt) return null
    return value
  } catch {
    return null
  }
}

export function daysBetween(from: string, to: string): number {
  const a = Date.parse(`${from}T00:00:00Z`)
  const b = Date.parse(`${to}T00:00:00Z`)
  if (!Number.isFinite(a) || !Number.isFinite(b)) return Number.POSITIVE_INFINITY
  return Math.round((b - a) / 86_400_000)
}

/** First touch stays unless it is missing or older than 90 days. Last touch always becomes the new touch. */
export function applyTouch(stored: AttrCookieValue | null, touch: AttrTouch, today: string): AttrCookieValue {
  const nextTouch = cleanTouch({ ...touch, d: touch.d || today })
  const current = stored ? compact(stored) : { v: 1 as const }
  const ftExpired = !current.ft?.d || daysBetween(current.ft.d, today) > 90
  return fitAttrCookie({
    v: 1,
    ft: ftExpired ? nextTouch : current.ft,
    lt: nextTouch,
  })
}
