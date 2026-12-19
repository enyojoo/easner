import assert from "node:assert/strict"
import test from "node:test"
import { helpfulDrops, seoProblems, type HelpfulVote, type SeoHealthPost } from "./seo-health.ts"

const doc = (href: string) => ({ type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "x", marks: [{ type: "link", attrs: { href } }] }] }] })
const post = (over: Partial<SeoHealthPost>): SeoHealthPost => ({
  id: "a", slug: "a", title: "A", status: "published", summary: "An answer.", seo_description: null, excerpt: null, content: doc("/pricing"), ...over,
})

test("a clean published post has no problems", () => {
  assert.equal(seoProblems([post({})]).size, 0)
})

test("missing summary, shared description and broken links are flagged on live posts only", () => {
  const result = seoProblems([
    post({ id: "a", slug: "a", summary: null, seo_description: "Same words" }),
    post({ id: "b", slug: "b", seo_description: "same   words", content: doc("/no-such-page") }),
    post({ id: "c", slug: "c", status: "draft", summary: null }),
  ])
  assert.deepEqual(result.get("a"), ["summary", "duplicate-description"])
  assert.deepEqual(result.get("b"), ["duplicate-description", "broken-link"])
  assert.equal(result.has("c"), false)
})

test("a link to another live post is not broken", () => {
  const result = seoProblems([post({ id: "a", slug: "a", content: doc("/blog/b") }), post({ id: "b", slug: "b", summary: "Other." })])
  assert.equal(result.has("a"), false)
})

test("helpful drops need enough votes and a real fall", () => {
  const now = Date.parse("2026-12-18T00:00:00Z")
  const vote = (post_id: string, helpful: boolean, daysAgo: number, reason: string | null = null): HelpfulVote => ({ post_id, helpful, reason, created_at: new Date(now - daysAgo * 86_400_000).toISOString() })
  const votes: HelpfulVote[] = []
  for (let i = 0; i < 12; i++) votes.push(vote("p", i < 11, 40)) // earlier: 11/12
  for (let i = 0; i < 12; i++) votes.push(vote("p", i < 6, 5, i >= 6 ? "out_of_date" : null)) // recent: 6/12
  for (let i = 0; i < 5; i++) votes.push(vote("q", false, 5)) // too few votes
  const drops = helpfulDrops(votes, now)
  assert.equal(drops.length, 1)
  assert.equal(drops[0].post_id, "p")
  assert.equal(drops[0].topReason, "out_of_date")
})
