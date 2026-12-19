/**
 * SEO problems on published posts, for Overview's Needs you and the Posts quick view (OffBlogOverview, OffBlog):
 * missing Summary, a meta description another live post also uses, and internal links to pages that don't exist.
 * Pure, so node's test runner reads it.
 */
import { internalLinks, type AnyNode } from "@easner/blog-content"
import { KNOWN_SITE_PATHS, isKnownPath } from "./site-routes.ts"

export interface SeoHealthPost {
  id: string
  slug: string
  title: string
  status: string
  summary: string | null
  seo_description: string | null
  excerpt: string | null
  content: unknown
}

export type SeoProblem = "summary" | "duplicate-description" | "broken-link"

export const SEO_PROBLEM_LABEL: Record<SeoProblem, string> = {
  summary: "No Summary",
  "duplicate-description": "Duplicate description",
  "broken-link": "Broken internal link",
}

const norm = (s: string | null | undefined) => (s ?? "").trim().toLowerCase().replace(/\s+/g, " ")

/** The description the website uses: the SEO field, else the Summary, else the excerpt. */
export const effectiveDescription = (p: Pick<SeoHealthPost, "seo_description" | "summary" | "excerpt">): string =>
  norm(p.seo_description) || norm(p.summary) || norm(p.excerpt)

/** Problems per published post id. Posts with none are left out. */
export function seoProblems(posts: SeoHealthPost[]): Map<string, SeoProblem[]> {
  const live = posts.filter((p) => p.status === "published")
  const slugs = live.map((p) => p.slug)
  const known = new Set(KNOWN_SITE_PATHS)
  const byDescription = new Map<string, number>()
  for (const p of live) {
    const d = effectiveDescription(p)
    if (d) byDescription.set(d, (byDescription.get(d) ?? 0) + 1)
  }
  const out = new Map<string, SeoProblem[]>()
  for (const p of live) {
    const problems: SeoProblem[] = []
    if (!p.summary?.trim()) problems.push("summary")
    const d = effectiveDescription(p)
    if (d && (byDescription.get(d) ?? 0) > 1) problems.push("duplicate-description")
    if (p.content && typeof p.content === "object") {
      const broken = internalLinks(p.content as AnyNode).filter((path) => !known.has(path) && !isKnownPath(path, slugs))
      if (broken.length) problems.push("broken-link")
    }
    if (problems.length) out.set(p.id, problems)
  }
  return out
}

/** Helpful votes per post: the all-time share, and the last 30 days against the 30 before. */
export interface HelpfulVote {
  post_id: string
  helpful: boolean
  reason: string | null
  created_at: string
}

export interface HelpfulTrend {
  post_id: string
  recentShare: number
  recentVotes: number
  earlierShare: number
  earlierVotes: number
  topReason: string | null
}

export const HELPFUL_REASON_LABEL: Record<string, string> = {
  out_of_date: "out of date",
  not_what_i_was_looking_for: "not what they were looking for",
  too_technical: "too technical",
  missing_my_country: "missing their country",
}

/**
 * Posts whose helpful score fell by 15 points or more (last 30 days against the 30 before), with at least 10 votes in
 * each window so a few votes can't raise it.
 */
export function helpfulDrops(votes: HelpfulVote[], now: number, opts = { minVotes: 10, drop: 0.15 }): HelpfulTrend[] {
  const DAY = 86_400_000
  const windows = new Map<string, { r: [number, number]; e: [number, number]; reasons: Map<string, number> }>()
  for (const v of votes) {
    const age = now - Date.parse(v.created_at)
    if (!(age >= 0) || age > 60 * DAY) continue
    const w = windows.get(v.post_id) ?? { r: [0, 0], e: [0, 0], reasons: new Map() }
    const slot = age <= 30 * DAY ? w.r : w.e
    slot[1] += 1
    if (v.helpful) slot[0] += 1
    if (age <= 30 * DAY && !v.helpful && v.reason) w.reasons.set(v.reason, (w.reasons.get(v.reason) ?? 0) + 1)
    windows.set(v.post_id, w)
  }
  const out: HelpfulTrend[] = []
  for (const [post_id, w] of windows) {
    if (w.r[1] < opts.minVotes || w.e[1] < opts.minVotes) continue
    const recentShare = w.r[0] / w.r[1]
    const earlierShare = w.e[0] / w.e[1]
    if (earlierShare - recentShare < opts.drop) continue
    const topReason = [...w.reasons.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null
    out.push({ post_id, recentShare, recentVotes: w.r[1], earlierShare, earlierVotes: w.e[1], topReason })
  }
  return out.sort((a, b) => b.earlierShare - b.recentShare - (a.earlierShare - a.recentShare))
}
