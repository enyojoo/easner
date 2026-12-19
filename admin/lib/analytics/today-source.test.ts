import assert from "node:assert/strict"
import test from "node:test"
import { createSampleSource } from "./sample.ts"
import { createTodaySource } from "./today-source.ts"

const TODAY = "2026-12-18"

test("today's range reads the live payload; other ranges read the rollups", async () => {
  const base = createSampleSource(TODAY)
  const payload = await base.today()
  const source = createTodaySource(base, payload)
  const site = await source.daily("*", { from: TODAY, to: TODAY })
  assert.equal(site.length, 1)
  assert.equal(site[0].date, TODAY)
  const yesterday = await source.daily("*", { from: "2026-12-17", to: "2026-12-17" })
  assert.equal(yesterday.length, 1)
  const pages = await source.pages({ from: TODAY, to: TODAY })
  assert.ok(pages.length > 0)
  assert.ok(pages.every((p) => p.path !== "*" && p.path !== "/blog/*"))
  assert.deepEqual(await source.search({ from: TODAY, to: TODAY }, "site"), [])
})
