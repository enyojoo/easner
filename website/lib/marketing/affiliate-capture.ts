"use client"

import { canPersistAnalytics } from "@/lib/analytics-consent"
import { posthog } from "@/lib/posthog"
import {
  REF_COOKIE,
  REF_MAX_AGE_SECONDS,
  decodeRefCookie,
  encodeRefCookie,
  readRefFromSearch,
  shouldSetRefCookie,
  stripRefFromUrl,
} from "./affiliate-ref"

let sessionRef: string | null = null

function readCookie(): string | null {
  const match = document.cookie.split("; ").find((part) => part.startsWith(`${REF_COOKIE}=`))
  return match ? decodeURIComponent(match.slice(REF_COOKIE.length + 1)) : null
}

function writeCookie(code: string, clickedAt: number) {
  const secure = window.location.protocol === "https:" ? "; Secure" : ""
  const domain = window.location.hostname.endsWith("easner.com") ? "; Domain=.easner.com" : ""
  document.cookie = `${REF_COOKIE}=${encodeURIComponent(encodeRefCookie(code, clickedAt))}; Path=/; Max-Age=${REF_MAX_AGE_SECONDS}; SameSite=Lax${secure}${domain}`
}

export function currentSessionRef(): string | null {
  if (sessionRef) return sessionRef
  if (canPersistAnalytics()) {
    const stored = decodeRefCookie(readCookie())
    if (stored) return stored.code
  }
  return null
}

export function captureAffiliateRef() {
  if (typeof window === "undefined") return
  const code = readRefFromSearch(window.location.search)
  if (!code) {
    sessionRef = currentSessionRef()
    return
  }
  const clickedAt = Date.now()
  sessionRef = code
  posthog.register({ affiliate_ref: code })
  posthog.capture("affiliate_link_landed", {
    code,
    landing_path: window.location.pathname,
    $set: { last_affiliate_ref: code },
    $set_once: { first_affiliate_ref: code },
  })

  const origin = process.env.NEXT_PUBLIC_AFFILIATE_ORIGIN || "https://affiliate.easner.com"
  void fetch(`${origin}/api/clicks`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      code,
      landing_path: window.location.pathname,
      distinct_id: posthog.get_distinct_id?.() ?? null,
    }),
  }).catch(() => undefined)

  if (shouldSetRefCookie(canPersistAnalytics())) writeCookie(code, clickedAt)

  const next = stripRefFromUrl(window.location.href)
  window.history.replaceState(window.history.state, "", next)
}

export function signupReferralCode(): string | null {
  if (canPersistAnalytics()) return null
  return sessionRef
}
