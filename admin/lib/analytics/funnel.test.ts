import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { buildFunnelDay, funnelHogqlQueries, groupByPost, lastUtcWeek, postCodeFromContent } from "./funnel.ts"

const fixture = JSON.parse(readFileSync(new URL("./fixtures/funnel-day.json", import.meta.url), "utf8")) as Record<string, unknown[][]>
const DAY = "2026-11-14"

test("dated post codes group under the code without the suffix", () => {
  assert.equal(postCodeFromContent("en05-1222"), "en05")
  assert.equal(postCodeFromContent("en05-0105"), "en05")
  assert.equal(postCodeFromContent("b16"), "b16")
})

test("the by-post table adds dated contents together", () => {
  const rows = buildFunnelDay(DAY, fixture)
  const posts = groupByPost(rows)
  const en05 = posts.find((row) => row.key === "en05")
  assert.ok(en05)
  assert.equal(en05.visitors, 50)
  assert.equal(en05.signup_clicks, 5)
  assert.equal(en05.signups, 4)
  assert.equal(en05.children?.length, 2)
})

test("website funnel queries stay on easner.com; app queries do not", () => {
  const queries = funnelHogqlQueries(DAY)
  const visitors = queries.find((q) => q.name === "funnel_visitors")!
  const app = queries.find((q) => q.name === "funnel_app_last")!
  assert.ok(visitors.query.includes("properties.$host = 'www.easner.com'"))
  assert.ok(!app.query.includes("properties.$host"))
  assert.ok(app.query.includes("is_internal"))
})

test("last UTC week is the previous Monday to Sunday", () => {
  assert.deepEqual(lastUtcWeek("2026-12-21"), { from: "2026-12-14", to: "2026-12-20" })
})
