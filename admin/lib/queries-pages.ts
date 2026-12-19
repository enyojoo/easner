"use client"

import { useQuery } from "@tanstack/react-query"
import { useAuth } from "@/lib/auth-context"
import type { AdminRole } from "@/lib/roles"
import { supabase } from "@/lib/supabase"
import { helpfulDrops, seoProblems, type HelpfulTrend, type SeoHealthPost, type SeoProblem } from "@/lib/blog/seo-health"

/** Queries for Authors, Media, Overview and the Posts nav count. Cache-first, same persisted cache as lib/queries.ts. */

export const pageKeys = {
  authors: () => ["admin", "authors"] as const,
  myAuthor: () => ["admin", "my-author"] as const,
  members: () => ["admin", "members-lite"] as const,
  media: () => ["admin", "media"] as const,
  mediaUsage: () => ["admin", "media-usage"] as const,
  postFlags: () => ["admin", "post-flags"] as const,
  seoHealth: () => ["admin", "seo-health"] as const,
  helpful: () => ["admin", "helpful-votes"] as const,
}

// ---------------------------------------------------------------------------------------------------------------
// Bio (jsonb, a one-paragraph doc) ⇄ plain text
// ---------------------------------------------------------------------------------------------------------------

export const BIO_MAX = 280

export function bioToText(bio: unknown): string {
  if (typeof bio === "string") return bio
  if (!bio || typeof bio !== "object") return ""
  const out: string[] = []
  const visit = (node: unknown) => {
    if (!node || typeof node !== "object") return
    const n = node as { type?: string; text?: string; content?: unknown[] }
    if (n.type === "text" && typeof n.text === "string") out.push(n.text)
    for (const child of n.content ?? []) visit(child)
    if (n.type === "paragraph") out.push("\n")
  }
  visit(bio)
  return out.join("").trim()
}

export function textToBio(text: string): unknown {
  const value = text.trim()
  if (!value) return null
  return { type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: value }] }] }
}

/** Plain paragraphs (a blank line between them) → a doc, for the category intro. */
export function textToParagraphs(text: string): unknown {
  const paragraphs = text
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s*\n\s*/g, " ").trim())
    .filter(Boolean)
  if (paragraphs.length === 0) return null
  return { type: "doc", content: paragraphs.map((p) => ({ type: "paragraph", content: [{ type: "text", text: p }] })) }
}

/** A doc → plain paragraphs separated by a blank line. */
export function paragraphsToText(doc: unknown): string {
  if (typeof doc === "string") return doc
  if (!doc || typeof doc !== "object") return ""
  const blocks = ((doc as { content?: unknown[] }).content ?? []).map((block) => bioToText({ type: "doc", content: [block] }))
  return blocks.filter(Boolean).join("\n\n")
}

// ---------------------------------------------------------------------------------------------------------------
// Authors
// ---------------------------------------------------------------------------------------------------------------

export type AuthorRow = {
  id: string
  slug: string
  name: string
  title: string | null
  location: string | null
  avatar_path: string | null
  bio: unknown
  x_url: string | null
  linkedin_url: string | null
  github_url: string | null
  website_url: string | null
  member_id: string | null
  /** A byline for someone outside the team (20261218130000). Undefined before that migration is applied. */
  is_guest?: boolean
  post_count: number
  member_role: AdminRole | null
}

type RawAuthor = Omit<AuthorRow, "post_count" | "member_role"> & {
  blog_post_authors: Array<{ count: number }> | null
  admin_members: { role: AdminRole } | { role: AdminRole }[] | null
}

const AUTHOR_COLUMNS =
  "id, slug, name, title, location, avatar_path, bio, x_url, linkedin_url, github_url, website_url, member_id, blog_post_authors(count), admin_members(role)"

function mapAuthor({ blog_post_authors, admin_members, ...author }: RawAuthor): AuthorRow {
  const member = Array.isArray(admin_members) ? admin_members[0] : admin_members
  return { ...author, post_count: blog_post_authors?.[0]?.count ?? 0, member_role: member?.role ?? null }
}

/** Postgres "column does not exist" (or PostgREST's schema-cache miss): a migration isn't applied yet. */
export function isMissingColumn(error: { code?: string; message?: string } | null): boolean {
  return Boolean(error && (error.code === "42703" || error.code === "PGRST204" || /column .* does not exist/i.test(error.message ?? "")))
}

async function fetchAuthors(): Promise<AuthorRow[]> {
  const first = await supabase.from("blog_authors").select(`${AUTHOR_COLUMNS}, is_guest`).order("name")
  if (!first.error) return ((first.data ?? []) as unknown as RawAuthor[]).map(mapAuthor)
  if (!isMissingColumn(first.error)) throw first.error
  const { data, error } = await supabase.from("blog_authors").select(AUTHOR_COLUMNS).order("name")
  if (error) throw error
  return ((data ?? []) as unknown as RawAuthor[]).map(mapAuthor)
}

/** The signed-in member's own author profile, created on first use by ensure_my_author(). */
export async function fetchMyAuthor(): Promise<AuthorRow> {
  const ensured = await supabase.rpc("ensure_my_author")
  if (ensured.error) throw ensured.error
  const id = (ensured.data as { id?: string } | null)?.id
  if (!id) throw new Error("Couldn’t load your profile.")
  const { data, error } = await supabase.from("blog_authors").select(AUTHOR_COLUMNS).eq("id", id).single()
  if (error) throw error
  return mapAuthor(data as unknown as RawAuthor)
}

export type AuthorProfileGap = "photo" | "bio" | null
export function profileGap(author: Pick<AuthorRow, "avatar_path" | "bio">): AuthorProfileGap {
  if (!author.avatar_path) return "photo"
  if (!bioToText(author.bio)) return "bio"
  return null
}

export function useAuthors() {
  const { adminQueriesEnabled } = useAuth()
  return useQuery({
    queryKey: pageKeys.authors(),
    queryFn: fetchAuthors,
    enabled: adminQueriesEnabled,
    meta: { webPersist: "reduced" },
  })
}

export function useMyAuthor() {
  const { adminQueriesEnabled } = useAuth()
  return useQuery({
    queryKey: pageKeys.myAuthor(),
    queryFn: fetchMyAuthor,
    enabled: adminQueriesEnabled,
    staleTime: 60_000,
  })
}

export type MemberLite = { user_id: string; name: string; email: string; role: AdminRole }

export function useMembersLite() {
  const { adminQueriesEnabled } = useAuth()
  return useQuery({
    queryKey: pageKeys.members(),
    queryFn: async (): Promise<MemberLite[]> => {
      const { data, error } = await supabase.from("admin_members").select("user_id, name, email, role").order("name")
      if (error) throw error
      return (data ?? []) as MemberLite[]
    },
    enabled: adminQueriesEnabled,
    meta: { webPersist: "reduced" },
  })
}

// ---------------------------------------------------------------------------------------------------------------
// Media
// ---------------------------------------------------------------------------------------------------------------

export type MediaRow = {
  id: string
  path: string
  width: number | null
  height: number | null
  mime: string
  size: number | null
  alt: string | null
  caption: string | null
  /** Saved focal point (20261218130000); undefined before that migration is applied. */
  focal_point?: { x: number; y: number } | null
  created_at: string
}

export type MediaUsageRow = { media_id: string; post_id: string; in_cover: boolean; in_content: boolean }

export function useMedia() {
  const { adminQueriesEnabled } = useAuth()
  return useQuery({
    queryKey: pageKeys.media(),
    queryFn: async (): Promise<MediaRow[]> => {
      const columns = "id, path, width, height, mime, size, alt, caption, created_at"
      const read = (select: string) => supabase.from("blog_media").select(select).order("created_at", { ascending: false }).limit(2000)
      let { data, error } = await read(`${columns}, focal_point`)
      if (isMissingColumn(error)) ({ data, error } = await read(columns))
      if (error) throw error
      return (data ?? []) as unknown as MediaRow[]
    },
    enabled: adminQueriesEnabled,
    meta: { webPersist: "reduced" },
  })
}

export function useMediaUsage() {
  const { adminQueriesEnabled } = useAuth()
  return useQuery({
    queryKey: pageKeys.mediaUsage(),
    queryFn: async (): Promise<MediaUsageRow[]> => {
      const { data, error } = await supabase.rpc("blog_media_usage")
      if (error) throw error
      return (data ?? []) as MediaUsageRow[]
    },
    enabled: adminQueriesEnabled,
    meta: { webPersist: "reduced" },
  })
}

// ---------------------------------------------------------------------------------------------------------------
// Review flags (Overview, Posts nav count)
// ---------------------------------------------------------------------------------------------------------------

export type PostFlagRow = {
  id: string
  title: string
  slug: string
  status: "draft" | "in_review" | "changes_requested" | "scheduled" | "published" | "archived"
  created_by: string
  updated_at: string
  published_at: string | null
  scheduled_for: string | null
  claims_flagged: boolean
  has_unpublished_changes: boolean
}

export function usePostFlags() {
  const { adminQueriesEnabled } = useAuth()
  return useQuery({
    queryKey: pageKeys.postFlags(),
    queryFn: async (): Promise<PostFlagRow[]> => {
      const { data, error } = await supabase
        .from("blog_posts")
        .select("id, title, slug, status, created_by, updated_at, published_at, scheduled_for, claims_flagged, has_unpublished_changes")
        .order("updated_at", { ascending: false })
        .limit(1000)
      if (error) throw error
      return (data ?? []) as PostFlagRow[]
    },
    enabled: adminQueriesEnabled,
    meta: { webPersist: "reduced" },
  })
}

/** Amber count on the Posts nav item: reviews waiting (Editors, Owners) or changes requested on your drafts (Writers). */
export function usePostsAttentionCount(): number {
  const { role, user } = useAuth()
  const { data } = usePostFlags()
  if (!data || !role) return 0
  if (role === "writer") return data.filter((p) => p.status === "changes_requested" && p.created_by === user?.id).length
  return data.filter((p) => p.status === "in_review").length
}

// ---------------------------------------------------------------------------------------------------------------
// SEO health and helpful votes (Overview Needs you, Posts quick view)
// ---------------------------------------------------------------------------------------------------------------

/** SEO problems per published post (missing Summary, shared description, broken internal links). */
export function useSeoHealth() {
  const { adminQueriesEnabled } = useAuth()
  return useQuery({
    queryKey: pageKeys.seoHealth(),
    queryFn: async (): Promise<Array<[string, SeoProblem[]]>> => {
      const { data, error } = await supabase
        .from("blog_posts")
        .select("id, slug, title, status, summary, seo_description, excerpt, content")
        .eq("status", "published")
        .limit(1000)
      if (error) throw error
      return [...seoProblems((data ?? []) as SeoHealthPost[]).entries()]
    },
    enabled: adminQueriesEnabled,
    staleTime: 5 * 60_000,
    meta: { webPersist: "reduced" },
  })
}

/** Helpful votes from the last 60 days, reduced to the posts whose score fell (the raw votes never leave the hook). */
export function useHelpfulDrops() {
  const { adminQueriesEnabled } = useAuth()
  return useQuery({
    queryKey: pageKeys.helpful(),
    queryFn: async (): Promise<HelpfulTrend[]> => {
      const since = new Date(Date.now() - 60 * 86_400_000).toISOString()
      const { data, error } = await supabase
        .from("blog_feedback")
        .select("post_id, helpful, reason, created_at")
        .gte("created_at", since)
        .limit(20000)
      if (error) throw error
      return helpfulDrops((data ?? []) as Array<{ post_id: string; helpful: boolean; reason: string | null; created_at: string }>, Date.now())
    },
    enabled: adminQueriesEnabled,
    staleTime: 10 * 60_000,
    meta: { webPersist: "reduced" },
  })
}
