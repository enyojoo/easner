import assert from "node:assert/strict"
import test from "node:test"
import { aeoChecks } from "./aeo.ts"

const author = { name: "Ada", title: "Editor", avatar_path: "a.png", bio: "Writes about money." }

test("an empty draft fails the summary and has no llms blurb", () => {
  const result = aeoChecks({ doc: null, title: "Send money", excerpt: null, slug: "send-money", authors: [] })
  assert.equal(result.checks.find((c) => c.id === "summary")?.ok, false)
  assert.equal(result.checks.find((c) => c.id === "author")?.ok, false)
  assert.equal(result.llmsLine, "- [Send money](https://www.easner.com/blog/send-money)")
  assert.equal(result.markdownUrl, "https://www.easner.com/blog/send-money.md")
})

test("the excerpt fills the llms line when there's no summary, and a complete author passes", () => {
  const result = aeoChecks({ doc: { type: "doc", content: [] }, title: "T", excerpt: "Short  answer.", slug: "t", authors: [author] })
  assert.equal(result.llmsLine, "- [T](https://www.easner.com/blog/t): Short answer.")
  assert.equal(result.checks.find((c) => c.id === "author")?.ok, true)
})
