/**
 * Answer-engine checks for the editor's SEO tab (OffBlogEditor "AEO"): what search and AI answers can lift from the
 * post. Pure, from the draft doc, so it updates as you type. Never blocks publishing; the pre-publish checklist owns that.
 */
import { SITE_ORIGIN, extractFaq, extractSources, extractSteps, extractSummary, type AnyNode } from "@easner/blog-content"

export interface AeoAuthor {
  name: string
  title?: string | null
  avatar_path?: string | null
  bio?: unknown
}

export interface AeoCheck {
  id: "summary" | "faq" | "steps" | "sources" | "author"
  ok: boolean
  title: string
  detail: string
}

export interface AeoResult {
  checks: AeoCheck[]
  /** The line the post gets in llms.txt: title, then the Summary (or the excerpt). */
  llmsLine: string
  /** The Markdown copy the website serves for answer engines. */
  markdownUrl: string
}

const bioText = (bio: unknown): string => {
  if (!bio) return ""
  if (typeof bio === "string") return bio
  const out: string[] = []
  const visit = (node: unknown) => {
    if (!node || typeof node !== "object") return
    const n = node as { text?: string; content?: unknown[] }
    if (typeof n.text === "string") out.push(n.text)
    for (const child of n.content ?? []) visit(child)
  }
  visit(bio)
  return out.join(" ").trim()
}

export function aeoChecks(input: { doc: AnyNode | null; title: string; excerpt: string | null; slug: string; authors: AeoAuthor[] }): AeoResult {
  const doc = input.doc ?? { type: "doc", content: [] }
  const summary = extractSummary(doc)
  const faq = extractFaq(doc)
  const steps = extractSteps(doc)
  const sources = extractSources(doc)
  const incomplete = input.authors.filter((a) => !a.avatar_path || !bioText(a.bio) || !a.title?.trim())

  const checks: AeoCheck[] = [
    summary
      ? { id: "summary", ok: true, title: "Summary", detail: "The direct answer is marked as speakable and used for llms.txt." }
      : { id: "summary", ok: false, title: "Summary", detail: "Add a Summary block at the top: two or three sentences that answer the question." },
    faq.length
      ? { id: "faq", ok: true, title: "FAQ → FAQPage", detail: `${faq.length} ${faq.length === 1 ? "question" : "questions"} added to the page’s structured data.` }
      : { id: "faq", ok: false, title: "FAQ → FAQPage", detail: "Optional. An FAQ block adds FAQPage structured data." },
    steps.length
      ? { id: "steps", ok: true, title: "Steps → HowTo", detail: `${steps.length} ${steps.length === 1 ? "step" : "steps"} added as HowTo structured data.` }
      : { id: "steps", ok: false, title: "Steps → HowTo", detail: "Optional. A Steps block adds HowTo structured data for how-to posts." },
    sources.length
      ? { id: "sources", ok: true, title: "Sources", detail: `${sources.length} ${sources.length === 1 ? "source" : "sources"} cited in the structured data.` }
      : { id: "sources", ok: false, title: "Sources", detail: "Add a Sources block when the post states facts, rates or rules." },
    input.authors.length === 0
      ? { id: "author", ok: false, title: "Author profile", detail: "Add an author. Answer engines weigh who wrote it." }
      : incomplete.length
        ? { id: "author", ok: false, title: "Author profile", detail: `${incomplete.map((a) => a.name).join(", ")} ${incomplete.length === 1 ? "needs" : "need"} a photo, role and bio.` }
        : { id: "author", ok: true, title: "Author profile", detail: "Every author has a photo, role and bio." },
  ]

  const blurb = (summary ?? input.excerpt ?? "").replace(/\s+/g, " ").trim()
  const llmsLine = `- [${input.title.trim() || "Untitled"}](${SITE_ORIGIN}/blog/${input.slug})${blurb ? `: ${blurb}` : ""}`
  return { checks, llmsLine, markdownUrl: `${SITE_ORIGIN}/blog/${input.slug}.md` }
}
