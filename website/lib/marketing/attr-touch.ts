import {
  ATTR_COOKIE,
  ATTR_MAX_AGE_SECONDS,
  applyTouch,
  decodeAttrCookie,
  encodeAttrCookie,
  type AttrCookieValue,
  type AttrTouch,
} from "@easner/shared/attr-cookie"
import { campaignFromSearch, CLICK_ID_KEYS, isSameSiteHost, type SessionAttribution } from "./attribution.ts"
import { readRefFromSearch } from "./affiliate-ref.ts"

export type TouchVisit = {
  search: string
  referrer: string
  pathname: string
  previous: SessionAttribution | null
  session: SessionAttribution
  today: string
}

function hostOf(referrer: string): string {
  if (!referrer) return ""
  try {
    return new URL(referrer).hostname.replace(/^www\./, "")
  } catch {
    return referrer.slice(0, 200)
  }
}

function referringDomain(referrer: string): string | undefined {
  const host = hostOf(referrer)
  if (!host || isSameSiteHost(host)) return undefined
  return host
}

/** A new touch: this page load arrived with UTMs, a click id, an affiliate ref, or an outside referrer. */
export function isNewTouch(visit: Pick<TouchVisit, "search" | "referrer" | "previous">): boolean {
  const campaign = campaignFromSearch(visit.search)
  if (Object.keys(campaign).length > 0) return true
  if (readRefFromSearch(visit.search)) return true
  const external = Boolean(referringDomain(visit.referrer))
  if (!external) return false
  // Same-session internal views keep the original referrer in session storage; only a fresh landing counts.
  return visit.previous === null
}

export function touchFromVisit(visit: TouchVisit): AttrTouch {
  const campaign = campaignFromSearch(visit.search)
  const hasCampaign = Object.keys(campaign).length > 0
  const ref = readRefFromSearch(visit.search)
  const source = campaign.utm_source || (ref ? "affiliate" : visit.session.utm_source)
  const medium = campaign.utm_medium || (ref && !campaign.utm_medium ? "referral" : visit.session.utm_medium)
  const landingPath = (visit.previous ? visit.session.session_landing_path : visit.pathname) || "/"
  const domain = referringDomain(visit.referrer) || (visit.session.session_referring_domain !== "$direct" ? visit.session.session_referring_domain : undefined)
  return {
    s: source,
    m: medium,
    c: campaign.utm_campaign || (hasCampaign ? undefined : visit.session.utm_campaign),
    ct: campaign.utm_content || (hasCampaign ? undefined : visit.session.utm_content),
    t: campaign.utm_term || (hasCampaign ? undefined : visit.session.utm_term),
    ch: visit.session.acquisition_channel,
    lp: landingPath.split("?")[0],
    rd: domain,
    d: visit.today,
  }
}

/** Consent accept mid-visit: write from the current session even if this page load is not a new touch. */
export function touchFromSession(session: SessionAttribution, today: string): AttrTouch | null {
  const hasCampaign = Boolean(session.utm_source || session.utm_medium || session.utm_campaign || CLICK_ID_KEYS.some((key) => session[key]))
  const external = session.session_referring_domain && session.session_referring_domain !== "$direct"
  if (!hasCampaign && !external && session.acquisition_channel !== "affiliate") return null
  return {
    s: session.utm_source,
    m: session.utm_medium,
    c: session.utm_campaign,
    ct: session.utm_content,
    t: session.utm_term,
    ch: session.acquisition_channel,
    lp: session.session_landing_path.split("?")[0],
    rd: external ? session.session_referring_domain : undefined,
    d: today,
  }
}

export function nextAttrCookie(options: {
  storedRaw: string | null
  visit: TouchVisit
  persist: boolean
  fromSession?: boolean
}): { write: string | null; value: AttrCookieValue | null } {
  if (!options.persist) return { write: null, value: decodeAttrCookie(options.storedRaw) }
  const stored = decodeAttrCookie(options.storedRaw)
  const malformed = Boolean(options.storedRaw) && !stored
  let touch: AttrTouch | null = null
  if (isNewTouch(options.visit)) touch = touchFromVisit(options.visit)
  else if (options.fromSession || malformed || !stored) touch = touchFromSession(options.visit.session, options.visit.today)
  if (!touch) return { write: null, value: stored }
  const value = applyTouch(malformed ? null : stored, touch, options.visit.today)
  return { write: encodeAttrCookie(value), value }
}

export function attrCookieHeader(encoded: string, hostname: string, secure: boolean): string {
  const domain = hostname.endsWith("easner.com") ? "; Domain=.easner.com" : ""
  return `${ATTR_COOKIE}=${encoded}; Path=/; Max-Age=${ATTR_MAX_AGE_SECONDS}; SameSite=Lax${secure ? "; Secure" : ""}${domain}`
}

export function readNamedCookie(cookie: string, name: string): string | null {
  const match = cookie.split("; ").find((part) => part.startsWith(`${name}=`))
  return match ? match.slice(name.length + 1) : null
}
