import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { REGION_COOKIE, regionForCountry, type AnalyticsRegion } from "@/lib/analytics-consent"
import { getCategoryRedirects, getRedirects } from "@/lib/blog/redirects"
import { resolveGoDestination } from "@/lib/go-links"
import { getPublicShortLinks } from "@/lib/go-links-fetch"
import { resolveAppPathResponse } from "@/lib/short-link-redirect"
import { visitorCountry } from "@/lib/visitor-country"

/**
 * Analytics region from the visitor country. Locally there is no header, so dev defaults to "open";
 * pass `?geo=DE` (or any ISO country) in development to emulate a visitor from that country.
 * Behind the Google load balancer, Vercel's country header is the proxy, so `visitorCountry`
 * reads the stamped visitor country instead.
 */
function resolveAnalyticsRegion(request: NextRequest): AnalyticsRegion {
  if (process.env.NODE_ENV !== "production") {
    const override = request.nextUrl.searchParams.get("geo")
    if (override) return regionForCountry(override)
    const existing = request.cookies.get(REGION_COOKIE)?.value
    if (existing === "consent" || existing === "open") return existing
    return "open"
  }
  return regionForCountry(visitorCountry(request.headers))
}

function withAnalyticsRegion(request: NextRequest, response: NextResponse): NextResponse {
  const region = resolveAnalyticsRegion(request)
  if (request.cookies.get(REGION_COOKIE)?.value !== region) {
    // Session cookie, readable by the client, no identifier: strictly necessary to apply consent rules.
    response.cookies.set(REGION_COOKIE, region, {
      path: "/",
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      httpOnly: false,
    })
  }
  return response
}

/**
 * Blog routing that needs the request: crawlable pagination, and 301s for renamed posts.
 *
 * Pagination: `/blog?page=N`, `/blog/categories/<slug>?page=N` and `/blog/authors/<slug>?page=N` are real, indexable,
 * self-canonical URLs. They are served by static ISR routes (`.../page/N`) through an internal rewrite, so the page
 * never reads `searchParams` and stays static HTML. A direct request to `.../page/N` redirects back to `?page=N`.
 */
const PAGED = /^\/blog(?:\/(?:categories|authors)\/[^/]+)?$/
const PAGE_ROUTE = /^(\/blog(?:\/(?:categories|authors)\/[^/]+)?)\/page\/(\d+)\/?$/
const POST_SLUG = /^\/blog\/([^/]+)\/?$/
const SECTIONS = new Set(["categories", "authors", "page", "search", "preview", "feed.xml", "opengraph-image"])

/** Old post slugs, from `blog_redirects`. Small table, so one read per minute per instance. */
let redirects: { at: number; map: Map<string, string> } | null = null
async function redirectFor(slug: string): Promise<string | undefined> {
  if (!redirects || Date.now() - redirects.at > 60_000) {
    try {
      redirects = { at: Date.now(), map: await getRedirects() }
    } catch (error) {
      console.error("[blog] redirects lookup failed", error)
      redirects = { at: Date.now() - 50_000, map: redirects?.map ?? new Map() }
    }
  }
  return redirects.map.get(slug)
}

/** Archived categories whose posts moved, from `blog_category_redirects`. Same one-minute copy as the post redirects. */
const CATEGORY_PATH = /^\/blog\/categories\/([^/]+)(\/.*)?$/
let categoryRedirects: { at: number; map: Map<string, string> } | null = null
async function categoryRedirectFor(slug: string): Promise<string | undefined> {
  if (!categoryRedirects || Date.now() - categoryRedirects.at > 60_000) {
    try {
      categoryRedirects = { at: Date.now(), map: await getCategoryRedirects() }
    } catch (error) {
      console.error("[blog] category redirects lookup failed", error)
      categoryRedirects = { at: Date.now() - 50_000, map: categoryRedirects?.map ?? new Map() }
    }
  }
  return categoryRedirects.map.get(slug)
}

/** Short links, from `short_links_public`. Same one-minute copy as the blog redirects. */
let shortLinks: { at: number; rows: Awaited<ReturnType<typeof getPublicShortLinks>> } | null = null
async function goResponse(request: NextRequest): Promise<NextResponse | null> {
  const { pathname } = request.nextUrl
  if (pathname !== "/go" && !pathname.startsWith("/go/")) return null
  if (!shortLinks || Date.now() - shortLinks.at > 60_000) {
    try {
      shortLinks = { at: Date.now(), rows: await getPublicShortLinks() }
    } catch (error) {
      console.error("[go] short links lookup failed", error)
      shortLinks = { at: Date.now() - 50_000, rows: shortLinks?.rows ?? [] }
    }
  }
  const target = resolveGoDestination(pathname, shortLinks.rows)
  const url = request.nextUrl.clone()
  const [path, query] = target.split("?")
  url.pathname = path || "/"
  url.search = query ? `?${query}` : ""
  return NextResponse.redirect(url, 302)
}

async function blogResponse(request: NextRequest): Promise<NextResponse | null> {
  const { pathname, searchParams } = request.nextUrl

  const category = CATEGORY_PATH.exec(pathname)
  if (category) {
    const to = await categoryRedirectFor(decodeURIComponent(category[1]))
    if (to) {
      const url = request.nextUrl.clone()
      url.pathname = `/blog/categories/${to}${category[2] ?? ""}`
      return NextResponse.redirect(url, 301)
    }
  }

  const direct = PAGE_ROUTE.exec(pathname)
  if (direct) {
    const url = request.nextUrl.clone()
    url.pathname = direct[1]
    url.search = Number(direct[2]) > 1 ? `?page=${direct[2]}` : ""
    return NextResponse.redirect(url, 301)
  }

  const pageParam = searchParams.get("page")
  if (PAGED.test(pathname) && pageParam !== null) {
    const page = Number(pageParam)
    if (Number.isInteger(page) && page >= 2 && String(page) === pageParam) {
      const url = request.nextUrl.clone()
      url.pathname = `${pathname}/page/${page}`
      url.searchParams.delete("page")
      return NextResponse.rewrite(url)
    }
    const url = request.nextUrl.clone()
    url.searchParams.delete("page")
    return NextResponse.redirect(url, 301)
  }

  const post = POST_SLUG.exec(pathname)
  if (post && !SECTIONS.has(post[1]) && !post[1].endsWith(".md")) {
    const to = await redirectFor(decodeURIComponent(post[1]))
    if (to) {
      const url = request.nextUrl.clone()
      url.pathname = `/blog/${to}`
      return NextResponse.redirect(url, 301)
    }
  }
  return null
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  if (
    pathname.length > 1 &&
    pathname.endsWith("/") &&
    !pathname.startsWith("/ingest") &&
    (request.method === "GET" || request.method === "HEAD")
  ) {
    const url = request.nextUrl.clone()
    url.pathname = pathname.replace(/\/+$/, "") || "/"
    return withAnalyticsRegion(request, NextResponse.redirect(url, 308))
  }

  const appPathResponse = resolveAppPathResponse(request)
  if (appPathResponse) return appPathResponse

  const go = await goResponse(request)
  if (go) return withAnalyticsRegion(request, go)

  if (request.nextUrl.pathname === "/blog" || request.nextUrl.pathname.startsWith("/blog/")) {
    const response = await blogResponse(request)
    if (response) return withAnalyticsRegion(request, response)
  }

  return withAnalyticsRegion(request, NextResponse.next())
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|ingest(?:/|$)|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
}
