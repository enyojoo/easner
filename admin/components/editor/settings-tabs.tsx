"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { AlertTriangle, CircleCheck, CircleDashed, Lock, X } from "lucide-react"
import {
  PRODUCT_PAGES,
  headings,
  internalLinks,
  externalLinks,
  type DocNode,
  type ProductSlug,
} from "@easner/blog-content"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Checkbox } from "@/components/ui/checkbox"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { Input } from "@/components/ui/input"
import { EditorSelect } from "@/components/editor/editor-select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { CoverField, fileUrl } from "@/components/editor/cover-field"
import { PostedDateField } from "@/components/editor/posted-date-field"
import type { AuthorOption, CategoryOption, FocalPoint, OtherPost, PostFull, SettingsPatch, Viewer } from "@/components/editor/types"
import {
  EXCERPT_RECOMMENDED_MAX,
  META_DESCRIPTION_RANGE,
  META_TITLE_RANGE,
  finalTitle,
  lengthState,
  serpPreview,
} from "@/lib/blog/serp"
import { deriveFields } from "@/lib/blog/derive"
import { aeoChecks } from "@/lib/blog/aeo"
import { CopyField } from "@/components/ui/copy-field"
import { slugLocked, validateSlug } from "@/lib/blog/slug"
import { isShortCode } from "@easner/shared/utm-convention"
import { longUrl, shortUrl } from "@/lib/short-links"
import { usePostShortLinks } from "@/lib/queries-short-links"
import { bioToText } from "@/lib/queries-pages"
import { cn } from "@/lib/utils"

const NONE = "__none"

/** Stored in `blog_posts.focus_keyword`, which the database rejects past 120 characters. */
const KEYWORD_MAX = 120

function splitKeywords(value: string | null | undefined): string[] {
  return (value ?? "")
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean)
}

function joinKeywords(keywords: string[]): string | null {
  return keywords.length ? keywords.join(", ") : null
}

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="grid grid-cols-[minmax(0,1fr)] gap-3 border-b border-border px-5 py-5 last:border-b-0">
      <h3 className="text-sm font-medium text-foreground">{title}</h3>
      {children}
      {hint ? <p className="-mt-1 text-xs text-muted-foreground">{hint}</p> : null}
    </section>
  )
}

function Counter({ length, range, label }: { length: number; range: readonly [number, number]; label?: string }) {
  const state = lengthState("x".repeat(length), range)
  return (
    <span
      className={cn(
        "text-xs tabular-nums",
        state === "ok" ? "text-success-text" : state === "empty" ? "text-muted-foreground" : "text-warning-text",
      )}
    >
      {length} {label ?? "characters"} · {range[0]}–{range[1]}
    </span>
  )
}

function Toggle({
  label,
  hint,
  checked,
  onChange,
  disabled,
}: {
  label: string
  hint?: string
  checked: boolean
  onChange: (value: boolean) => void
  disabled?: boolean
}) {
  return (
    <label className="flex items-start justify-between gap-4">
      <span>
        <span className="block text-sm font-medium text-foreground">{label}</span>
        {hint ? <span className="block text-xs text-muted-foreground">{hint}</span> : null}
      </span>
      <Switch checked={checked} onCheckedChange={onChange} disabled={disabled} aria-label={label} />
    </label>
  )
}

export type TabCommon = {
  post: PostFull
  title: string
  excerpt: string
  doc: DocNode
  viewer: Viewer
  readOnly: boolean
  patch: (patch: SettingsPatch) => void
  patchSoon: (patch: SettingsPatch) => void
}

// ---------------------------------------------------------------------------------------------------------------
// Post
// ---------------------------------------------------------------------------------------------------------------

export function PostTab({
  post,
  title,
  excerpt,
  doc,
  viewer,
  readOnly,
  patch,
  patchSoon,
  categories,
  authors,
  onExcerptChange,
  onAuthorsChange,
  significant,
  onSignificantChange,
  onUploadCover,
  onPostedDate,
}: TabCommon & {
  categories: CategoryOption[]
  authors: AuthorOption[]
  onExcerptChange: (value: string) => void
  onAuthorsChange: (ids: string[]) => void
  significant: boolean
  onSignificantChange: (value: boolean) => void
  onUploadCover: (file: File) => Promise<void>
  onPostedDate: (day: string) => void
}) {
  const locked = slugLocked({ publishedAt: post.published_at, role: viewer.role, status: post.status })
  const codeLocked = Boolean(post.published_at) || !(viewer.role === "owner" || viewer.role === "editor") || readOnly
  const [codeDraft, setCodeDraft] = useState(post.post_code ?? "")
  const [syncedCode, setSyncedCode] = useState(post.post_code ?? "")
  if ((post.post_code ?? "") !== syncedCode) {
    setSyncedCode(post.post_code ?? "")
    setCodeDraft(post.post_code ?? "")
  }
  const shareLinks = usePostShortLinks(post.id)
  const codeOk = !codeDraft || isShortCode(codeDraft)
  const commitCode = () => {
    const next = codeDraft.trim().toLowerCase()
    if (!next || next === post.post_code || !isShortCode(next) || codeLocked) return
    patch({ post_code: next })
  }
  const [slugDraft, setSlugDraft] = useState(post.slug)
  const [pendingSlug, setPendingSlug] = useState<string | null>(null)
  const [syncedSlug, setSyncedSlug] = useState(post.slug)
  if (post.slug !== syncedSlug) {
    // The title can rewrite an automatic slug from outside; follow it.
    setSyncedSlug(post.slug)
    setSlugDraft(post.slug)
  }
  const slugCheck = validateSlug(slugDraft)
  const wasPublished = Boolean(post.published_at)

  const commitSlug = () => {
    if (slugDraft === post.slug || !slugCheck.ok) return
    if (wasPublished) setPendingSlug(slugDraft)
    else patch({ slug: slugDraft })
  }

  const stats = useMemo(
    () => ({
      words: deriveFields(doc).wordCount,
      outline: headings(doc),
      internal: internalLinks(doc).length,
      external: externalLinks(doc).length,
    }),
    [doc],
  )
  const isEditor = viewer.role === "owner" || viewer.role === "editor"
  const selectedAuthors = post.authorIds
  // The signed-in person's own author profile comes first. A writer's own profile is always on their post; owners
  // and editors may leave themselves off (a post for a guest author).
  const ownAuthor = authors.find((author) => author.member_id === viewer.id)
  const orderedAuthors = ownAuthor ? [ownAuthor, ...authors.filter((author) => author.id !== ownAuthor.id)] : authors
  useEffect(() => {
    if (viewer.role === "writer" && ownAuthor && !readOnly && post.created_by === viewer.id && !selectedAuthors.includes(ownAuthor.id)) {
      onAuthorsChange([ownAuthor.id, ...selectedAuthors])
    }
  }, [viewer.role, viewer.id, ownAuthor, readOnly, post.created_by, selectedAuthors, onAuthorsChange])
  const toggleAuthor = (id: string, on: boolean) =>
    onAuthorsChange(on ? [...selectedAuthors, id] : selectedAuthors.filter((existing) => existing !== id))

  return (
    <div>
      <Section title="URL" hint={locked ? "Locked after the first publish. Only an owner can change it." : "Locks after the first publish. A later change adds a redirect."}>
        <div className="grid gap-1.5">
          <div className="flex items-center gap-2">
            <span className="shrink-0 font-mono text-xs text-muted-foreground">/blog/</span>
            <Input
              aria-label="Post URL"
              className="font-mono text-xs"
              value={slugDraft}
              disabled={locked || readOnly}
              aria-invalid={!slugCheck.ok}
              onChange={(event) => setSlugDraft(event.target.value.toLowerCase())}
              onBlur={commitSlug}
              onKeyDown={(event) => event.key === "Enter" && commitSlug()}
            />
            {locked ? <Lock className="size-4 shrink-0 text-muted-foreground" aria-label="Locked" /> : null}
          </div>
          {!slugCheck.ok ? <p className="text-xs font-medium text-destructive-text">{slugCheck.reason}</p> : null}
        </div>
      </Section>

      <Section
        title="Post code"
        hint={
          post.published_at
            ? "Locked after the first publish, so posted links keep working."
            : viewer.role === "writer"
              ? "Editors and owners can change this before the first publish."
              : "Lowercase letters, digits and hyphens. Locks after the first publish."
        }
      >
        <Input
          aria-label="Post code"
          className="font-mono text-xs"
          value={codeDraft}
          disabled={codeLocked}
          aria-invalid={!codeOk}
          onChange={(event) => setCodeDraft(event.target.value.toLowerCase())}
          onBlur={commitCode}
          onKeyDown={(event) => event.key === "Enter" && commitCode()}
        />
        {!codeOk ? <p className="text-xs font-medium text-destructive-text">Use lowercase letters, digits and hyphens.</p> : null}
      </Section>

      <Section
        title="Share links"
        hint={post.published_at ? "These links open the live post with that channel’s tags." : "These links start working when the post goes live. Until then they open the blog."}
      >
        {shareLinks.isLoading ? <p className="text-sm text-muted-foreground">Loading links…</p> : null}
        {(shareLinks.data ?? []).map((link) => {
          const code = link.code
          const channel = link.channel
          const path = `/blog/${post.slug}`
          return (
            <div key={link.id} className="grid gap-2 rounded-md border border-border p-3">
              <p className="text-sm font-medium text-foreground">{channel ?? "No channel"}</p>
              <CopyField label={`${channel ?? "plain"} short link`} value={shortUrl(code, channel)} />
              <CopyField
                label={`${channel ?? "plain"} long link`}
                value={longUrl(path, channel ? { utm_source: link.utm_source ?? undefined, utm_medium: link.utm_medium ?? undefined, utm_campaign: link.utm_campaign ?? undefined, utm_content: link.utm_content ?? undefined } : null)}
              />
            </div>
          )
        })}
        {!shareLinks.isLoading && !(shareLinks.data ?? []).length ? (
          <p className="text-sm text-muted-foreground">Share links appear after the post is saved.</p>
        ) : null}
      </Section>

      <Section title="Category" hint="One category per post. There are no tags.">
        <EditorSelect
          ariaLabel="Category"
          placeholder="Choose a category"
          value={post.category_id ?? NONE}
          disabled={readOnly}
          onValueChange={(value) => patch({ category_id: value === NONE ? null : value })}
          options={[{ value: NONE, label: "No category" }, ...categories.map((category) => ({ value: category.id, label: category.name }))]}
        />
      </Section>

      <Section
        title="Authors"
        hint={
          viewer.role === "writer"
            ? "You are an author of your own posts. Add anyone who wrote it with you."
            : "Pick who wrote this post. A photo, a title and a bio complete the byline."
        }
      >
        <ul className="grid gap-1.5">
          {authors.length === 0 ? <li className="text-sm text-muted-foreground">No authors yet. Add one under Authors.</li> : null}
          {orderedAuthors.map((author) => {
            const gap = !author.avatar_path ? "Missing photo" : !author.title?.trim() ? "Missing title" : !bioToText(author.bio).trim() ? "Missing bio" : null
            const isYou = author.id === ownAuthor?.id
            const fixed = isYou && viewer.role === "writer"
            return (
              <li key={author.id}>
                <label className="flex items-center gap-3 rounded-md px-1 py-1 hover:bg-muted/50">
                  <Checkbox
                    checked={fixed || selectedAuthors.includes(author.id)}
                    disabled={readOnly || fixed}
                    onCheckedChange={(on) => toggleAuthor(author.id, on === true)}
                    aria-label={author.name}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm text-foreground">
                      {author.name}
                      {isYou ? <span className="font-normal text-muted-foreground"> (you)</span> : null}
                    </span>
                    {author.title ? <span className="block truncate text-xs text-muted-foreground">{author.title}</span> : null}
                  </span>
                  {gap ? <span className="shrink-0 rounded-full bg-warning-surface px-2 py-0.5 text-[11px] font-medium text-warning-text">{gap}</span> : null}
                </label>
              </li>
            )
          })}
        </ul>
      </Section>

      <Section title="Product page" hint="The page this post supports. It feeds “Related reading” on that page.">
        <EditorSelect
          ariaLabel="Product page"
          placeholder="None"
          value={post.product_page ?? NONE}
          disabled={readOnly}
          onValueChange={(value) => patch({ product_page: value === NONE ? null : value })}
          options={[
            { value: NONE, label: "None" },
            ...(Object.keys(PRODUCT_PAGES) as ProductSlug[]).map((slug) => ({ value: PRODUCT_PAGES[slug].path, label: PRODUCT_PAGES[slug].label })),
          ]}
        />
      </Section>

      {isEditor ? (
        <Section title="Featured">
          <Toggle label="Feature this post" hint="Shows in the featured block on the blog index." checked={post.featured} disabled={readOnly} onChange={(featured) => patch({ featured })} />
        </Section>
      ) : null}

      <Section title="Cover" hint="Required to publish. The uploaded cover is the share image, full-bleed.">
        <CoverField
          coverPath={post.cover_path}
          coverAlt={post.cover_alt}
          focal={post.cover_focal_point}
          disabled={readOnly}
          onUpload={onUploadCover}
          onAltChange={(cover_alt) => patchSoon({ cover_alt })}
          onFocalChange={(cover_focal_point: FocalPoint) => patchSoon({ cover_focal_point })}
        />
      </Section>

      <Section title="Excerpt" hint="The dek under the title. Used on cards and as the description fallback.">
        <Textarea
          aria-label="Excerpt"
          rows={3}
          value={excerpt}
          disabled={readOnly}
          onChange={(event) => onExcerptChange(event.target.value)}
        />
        <span className={cn("text-xs tabular-nums", excerpt.length > EXCERPT_RECOMMENDED_MAX ? "text-warning-text" : "text-muted-foreground")}>
          {excerpt.length} / {EXCERPT_RECOMMENDED_MAX}
        </span>
      </Section>

      {post.published_at && isEditor ? (
        <Section title="Posted date" hint="The date on the post, the blog and in search. Today or earlier. A later date moves the post up the list. If the post was updated on a later day, visitors still see that later date.">
          <PostedDateField value={post.published_at.slice(0, 10)} disabled={readOnly} onChange={onPostedDate} />
        </Section>
      ) : null}

      {post.published_at && isEditor ? (
        <Section title="Update">
          <Toggle
            label="This is a significant update"
            hint="Moves the “Updated” date and the sitemap date. Leave off for typo fixes."
            checked={significant}
            onChange={onSignificantChange}
          />
        </Section>
      ) : null}

      <Section title="About this post">
        <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
          <dt className="text-muted-foreground">Words</dt>
          <dd className="tabular-nums text-foreground">{stats.words.toLocaleString("en-US")}</dd>
          <dt className="text-muted-foreground">Headings</dt>
          <dd className="tabular-nums text-foreground">{stats.outline.length}</dd>
          <dt className="text-muted-foreground">Internal links</dt>
          <dd className="tabular-nums text-foreground">{stats.internal}</dd>
          <dt className="text-muted-foreground">External links</dt>
          <dd className="tabular-nums text-foreground">{stats.external}</dd>
        </dl>
        {stats.outline.length ? (
          <ol className="mt-1 grid gap-0.5 text-sm" aria-label="Outline">
            {stats.outline.map((heading) => (
              <li key={heading.id} className={cn("truncate text-muted-foreground", heading.level === 3 && "pl-3", heading.level === 4 && "pl-6")}>
                {heading.text || "Untitled heading"}
              </li>
            ))}
          </ol>
        ) : null}
      </Section>

      <ConfirmDialog
        open={pendingSlug !== null}
        onOpenChange={(open) => {
          if (!open) {
            setPendingSlug(null)
            setSlugDraft(post.slug)
          }
        }}
        title="Change this post’s URL?"
        description={`The live address /blog/${post.slug} will redirect (301) to /blog/${pendingSlug ?? ""}. Links people already have keep working.`}
        confirmLabel="Change URL"
        onConfirm={() => {
          if (pendingSlug) patch({ slug: pendingSlug })
          setPendingSlug(null)
        }}
      />
      <span className="sr-only">{title}</span>
    </div>
  )
}

/**
 * Keywords commit on comma, Enter, or leaving the field, and show as badges. The half-typed phrase stays in the box
 * and is not saved, so a too-long value never reaches the 120-character check.
 */
function FocusKeywords({
  value,
  disabled,
  onChange,
}: {
  value: string | null
  disabled?: boolean
  onChange: (value: string | null) => void
}) {
  const keywords = splitKeywords(value)
  const [draft, setDraft] = useState("")
  const [blocked, setBlocked] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const stored = joinKeywords(keywords) ?? ""

  const commit = (raw: string) => {
    const incoming = raw
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean)
    if (!incoming.length) {
      setDraft("")
      setBlocked(false)
      return
    }
    const merged = [...keywords]
    const left: string[] = []
    for (const word of incoming) {
      if (merged.some((have) => have.toLowerCase() === word.toLowerCase())) continue
      const candidate = joinKeywords([...merged, word]) ?? ""
      if (candidate.length > KEYWORD_MAX) {
        left.push(word)
        continue
      }
      merged.push(word)
    }
    setDraft(left.join(", "))
    setBlocked(left.length > 0)
    const next = joinKeywords(merged)
    if (next !== joinKeywords(keywords)) onChange(next)
  }

  return (
    <div>
      <div
        className={cn(
          "flex min-h-12 w-full flex-wrap items-center gap-1.5 rounded-md border border-input bg-background px-2 py-1.5",
          "shadow-[inset_0_1px_0_0_color-mix(in_srgb,var(--foreground)_2%,transparent)]",
          "focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/40",
          disabled && "border-border/60 bg-muted/60",
        )}
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) {
            event.preventDefault()
            inputRef.current?.focus()
          }
        }}
      >
        {keywords.map((keyword, index) => (
          <span key={`${keyword}-${index}`} className="inline-flex h-7 max-w-full items-center gap-1 rounded-full bg-muted pl-2.5 pr-1 text-xs font-medium text-foreground">
            <span className="truncate">{keyword}</span>
            {disabled ? null : (
              <button
                type="button"
                aria-label={`Remove ${keyword}`}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => {
                  const next = keywords.filter((_, at) => at !== index)
                  setBlocked(false)
                  onChange(joinKeywords(next))
                }}
                className="flex size-5 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-background hover:text-foreground"
              >
                <X className="size-3" aria-hidden />
              </button>
            )}
          </span>
        ))}
        {disabled ? null : (
          <input
            ref={inputRef}
            aria-label="Add a keyword"
            value={draft}
            disabled={disabled}
            placeholder={keywords.length ? "" : "Type a keyword, then comma"}
            onChange={(event) => {
              const next = event.target.value
              if (next.includes(",")) commit(next)
              else {
                setDraft(next)
                setBlocked(false)
              }
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault()
                commit(draft)
              } else if (event.key === "Backspace" && draft === "" && keywords.length) {
                event.preventDefault()
                onChange(joinKeywords(keywords.slice(0, -1)))
              }
            }}
            onBlur={() => commit(draft)}
            className="h-7 min-w-32 flex-1 bg-transparent px-1 text-sm text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed"
          />
        )}
      </div>
      <p className={cn("text-xs tabular-nums", blocked || stored.length > KEYWORD_MAX ? "font-medium text-warning-text" : "text-muted-foreground")}>
        {blocked ? `That doesn’t fit. Keywords share ${KEYWORD_MAX} characters.` : `${stored.length} / ${KEYWORD_MAX}`}
      </p>
    </div>
  )
}

// ---------------------------------------------------------------------------------------------------------------
// SEO
// ---------------------------------------------------------------------------------------------------------------

export function SeoTab({
  post,
  title,
  excerpt,
  readOnly,
  patch,
  patchSoon,
  otherPosts,
}: Pick<TabCommon, "post" | "title" | "excerpt" | "readOnly" | "patch" | "patchSoon"> & { otherPosts: OtherPost[] }) {
  const seoTitle = post.seo_title ?? ""
  const seoDescription = post.seo_description ?? ""
  const final = finalTitle(title, seoTitle)
  const serp = serpPreview({ title, seoTitle, seoDescription, excerpt, summary: post.summary, slug: post.slug })
  const others = otherPosts.filter((other) => other.id !== post.id)
  const norm = (value: string | null | undefined) => (value ?? "").trim().toLowerCase()
  const dupTitle = seoTitle.trim() ? others.find((o) => norm(o.seo_title || o.title) === norm(seoTitle)) : null
  const dupDescription = seoDescription.trim() ? others.find((o) => norm(o.seo_description) === norm(seoDescription)) : null
  const keywords = splitKeywords(post.focus_keyword)
  const clashes = keywords.flatMap((keyword) => {
    const taken = others.find((other) => splitKeywords(other.focus_keyword).some((theirs) => norm(theirs) === norm(keyword)))
    return taken ? [{ keyword, title: taken.title || taken.slug }] : []
  })
  const easnerCount = (final.text.match(/easner/gi) ?? []).length

  return (
    <div>
      <Section title="Search appearance" hint="What Google shows, with the title the website will render.">
        <div className="rounded-lg border border-border bg-card p-4">
          <p className="truncate text-xs text-muted-foreground">{serp.url}</p>
          <p className="mt-0.5 text-lg leading-6 text-info-text">{serp.title || "Untitled post"}</p>
          <p className="mt-1 text-sm leading-5 text-muted-foreground">{serp.description || "Add a description. Google will otherwise pick text from the post."}</p>
        </div>
        {easnerCount > 1 ? (
          <Alert variant="warning">
            <AlertTriangle aria-hidden />
            <AlertDescription>“Easner” appears {easnerCount} times in the title. Keep it to once.</AlertDescription>
          </Alert>
        ) : null}
      </Section>

      <Section title="Focus keywords" hint="Type a phrase, then comma or Enter. Click the × to remove one. They share 120 characters.">
        <FocusKeywords value={post.focus_keyword} disabled={readOnly} onChange={(focus_keyword) => patchSoon({ focus_keyword })} />
        {clashes.map((clash) => (
          <p key={clash.keyword} className="text-xs font-medium text-warning-text">
            “{clash.keyword}” is already targeted by “{clash.title}”. Posts that share a keyword compete.
          </p>
        ))}
      </Section>

      <Section title="Meta title" hint={`Leave blank to use the post title. The site adds “ – Easner”${final.absolute ? " (not added: your title already says Easner)" : ""}.`}>
        <Input aria-label="Meta title" value={seoTitle} disabled={readOnly} placeholder={title} onChange={(event) => patchSoon({ seo_title: event.target.value || null })} />
        <Counter length={seoTitle.length} range={META_TITLE_RANGE} />
        {dupTitle ? <p className="text-xs font-medium text-warning-text">“{dupTitle.title || dupTitle.slug}” has the same title.</p> : null}
      </Section>

      <Section title="Meta description" hint="Falls back to the Summary, then the excerpt.">
        <Textarea aria-label="Meta description" rows={3} value={seoDescription} disabled={readOnly} onChange={(event) => patchSoon({ seo_description: event.target.value || null })} />
        <Counter length={seoDescription.length} range={META_DESCRIPTION_RANGE} />
        {dupDescription ? <p className="text-xs font-medium text-warning-text">“{dupDescription.title || dupDescription.slug}” has the same description.</p> : null}
      </Section>

      <Section title="Canonical URL" hint="Only for a post first published somewhere else. Leave blank otherwise.">
        <Input aria-label="Canonical URL" value={post.canonical_url ?? ""} disabled={readOnly} placeholder="https://" onChange={(event) => patchSoon({ canonical_url: event.target.value.trim() || null })} />
        {post.canonical_url && !/^https:\/\//.test(post.canonical_url) ? <p className="text-xs font-medium text-destructive-text">Use a full https:// address.</p> : null}
      </Section>

      <Section title="Visibility">
        <Toggle label="Hide from search engines" hint="Adds noindex. The post stays reachable by its link." checked={post.noindex} disabled={readOnly} onChange={(noindex) => patch({ noindex })} />
      </Section>
    </div>
  )
}

// ---------------------------------------------------------------------------------------------------------------
// Share preview: shown at the end of the SEO tab (Phase 4 adds the platform previews)
// ---------------------------------------------------------------------------------------------------------------

/**
 * Answer engines (OffBlogEditor "AEO"): Summary, FAQ → FAQPage, Steps → HowTo, sources and author profile, with the
 * post's llms.txt line and its Markdown copy. Updates from the draft as you type; it never blocks publishing.
 */
export function AeoSection({
  doc, title, excerpt, slug, authors, live,
}: {
  doc: DocNode | null
  title: string
  excerpt: string | null
  slug: string
  authors: AuthorOption[]
  live: boolean
}) {
  const result = useMemo(() => aeoChecks({ doc, title, excerpt, slug, authors }), [doc, title, excerpt, slug, authors])
  const passed = result.checks.filter((c) => c.ok).length
  return (
    <>
      <Section title="Answer engines" hint={`${passed} of ${result.checks.length} in place. How search and AI answers read this post.`}>
        <ul className="grid gap-3">
          {result.checks.map((check) => (
            <li key={check.id} className="flex items-start gap-2.5 text-sm">
              {check.ok ? (
                <CircleCheck className="mt-0.5 size-4 shrink-0 text-success-text" aria-label="In place" />
              ) : (
                <CircleDashed className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-label="Not yet" />
              )}
              <span className="min-w-0">
                <span className="block font-medium text-foreground">{check.title}</span>
                <span className="block text-xs text-muted-foreground">{check.detail}</span>
              </span>
            </li>
          ))}
        </ul>
      </Section>
      <Section title="llms.txt line" hint="What answer engines read about this post in easner.com/llms.txt.">
        <p className="break-words rounded-md bg-muted px-3 py-2 font-mono text-xs text-foreground">{result.llmsLine}</p>
      </Section>
      <Section
        title="Markdown version"
        hint={live ? "A plain copy of the post for answer engines, linked from the page." : "Available once the post is published."}
      >
        <CopyField label="Markdown URL" value={result.markdownUrl} />
      </Section>
    </>
  )
}

export function SocialTab({ post, title }: { post: PostFull; title: string }) {
  const url = fileUrl(post.cover_path)
  const point = post.cover_focal_point ?? { x: 0.5, y: 0.5 }
  return (
    <div>
      <Section title="Share preview" hint="The cover is the share image, full-bleed. Nothing is added around it.">
        <div className="overflow-hidden rounded-lg border border-border bg-card">
          <div className="bg-muted" style={{ aspectRatio: "1200 / 630" }}>
            {url ? (
              // eslint-disable-next-line @next/next/no-img-element -- share crop preview
              <img src={url} alt="" className="size-full object-cover" style={{ objectPosition: `${point.x * 100}% ${point.y * 100}%` }} />
            ) : (
              <div className="flex size-full items-center justify-center text-sm text-muted-foreground">Add a cover in the Post tab</div>
            )}
          </div>
          <div className="p-3">
            <p className="text-xs text-muted-foreground">easner.com</p>
            <p className="text-sm font-medium text-foreground">{title || "Untitled post"}</p>
          </div>
        </div>
        <p className="text-xs text-muted-foreground">X, LinkedIn, WhatsApp and Slack previews, and a different share image (1200 × 630), arrive in the next release.</p>
      </Section>
    </div>
  )
}
