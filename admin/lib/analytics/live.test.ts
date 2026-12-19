import assert from "node:assert/strict"
import test from "node:test"
import { TODAY_QUERY_NAMES, createTtlCache, liveQuery, parseLive, todayQueries } from "./live.ts"

test("today runs only the light queries", () => {
  const names = todayQueries("2026-12-18").map((q) => q.name)
  assert.deepEqual([...names].sort(), [...TODAY_QUERY_NAMES].sort())
  assert.ok(todayQueries("2026-12-18").every((q) => q.query.includes("2026-12-18")))
})

test("live counts the marketing site for the last 5 minutes", () => {
  const q = liveQuery()
  assert.match(q, /interval 5 minute/)
  assert.match(q, /easner\.com/)
})

test("live parses visitors and pages", () => {
  const at = new Date("2026-12-18T10:00:00Z")
  assert.deepEqual(parseLive([[12, ["/pricing", "/blog/x", null]]], at), { visitors: 12, pages: ["/pricing", "/blog/x"], at: at.toISOString() })
  assert.deepEqual(parseLive([], at), { visitors: 0, pages: [], at: at.toISOString() })
})

test("the cache reuses an answer inside its time limit and drops failures", async () => {
  const cache = createTtlCache<number>(1000)
  let calls = 0
  const load = async () => ++calls
  assert.equal(await cache("a", 0, load), 1)
  assert.equal(await cache("a", 500, load), 1)
  assert.equal(await cache("a", 1500, load), 2)
  assert.equal(await cache("b", 1500, load), 3)
  await assert.rejects(cache("c", 0, async () => { throw new Error("down") }))
  assert.equal(await cache("c", 1, load), 4)
})
