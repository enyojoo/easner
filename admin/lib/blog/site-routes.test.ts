import { test } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import { register } from "node:module"
import { fileURLToPath, pathToFileURL } from "node:url"
import { KNOWN_SITE_PATHS, isKnownPath } from "./site-routes.ts"

const repo = fileURLToPath(new URL("../../../", import.meta.url))

test("known paths", () => {
  for (const p of ["/", "/personal", "/payroll", "/pricing", "/blog", "/personal/", "/personal?x=1", "/pricing#fees"]) assert.ok(isKnownPath(p), p)
  for (const p of ["/business/pay-contractors-in-nigeria", "/business/pay-contractors-in-brazil", "/business/pay-contractors-in-india", "/white-label", "/compare"]) {
    assert.ok(isKnownPath(p), p)
  }
  assert.ok(!isKnownPath("/nope"))
  assert.ok(!isKnownPath("/blog/missing"))
  assert.ok(isKnownPath("/blog/my-post", ["my-post"]))
  assert.ok(!isKnownPath("/blog/a/b", ["a"]))
})
test("every product page is known", async () => {
  const { PRODUCT_PAGES } = await import("@easner/blog-content")
  for (const { path } of Object.values(PRODUCT_PAGES)) assert.ok(KNOWN_SITE_PATHS.includes(path), path)
})
test("known paths match the pages the marketing site actually serves", async () => {
  register(new URL("./ts-ext-loader.mjs", import.meta.url), pathToFileURL(repo))
  const { corridorGuides } = await import(pathToFileURL(`${repo}website/lib/marketing/corridor-guides.ts`).href)
  const { comparePages } = await import(pathToFileURL(`${repo}website/lib/marketing/content/compare.ts`).href)
  const live = [
    ...corridorGuides.map((guide: { slug: string }) => `/business/${guide.slug}`),
    ...comparePages.map((page: { slug: string }) => `/compare/${page.slug}`),
  ]
  const useCases = fs.readFileSync(`${repo}website/lib/marketing/content/use-cases.ts`, "utf8")
  for (const match of useCases.matchAll(/parent: "(connect|business)",\s*slug: "([^"]+)"/g)) live.push(`/${match[1]}/${match[2]}`)
  const answers = fs.readFileSync(`${repo}website/lib/marketing/content/ai.ts`, "utf8")
  const sections = answers.slice(answers.indexOf("export const aiSections"), answers.indexOf("export const aiDetailByHref"))
  for (const match of sections.matchAll(/href: "(\/[^"]+)"/g)) if (match[1] !== "/") live.push(`/answers${match[1]}`)
  for (const path of live) assert.ok(isKnownPath(path), path)

  const root = `${repo}website/app/(marketing)`
  const walk = (dir: string, prefix: string): void => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name.startsWith("[")) continue
      const next = `${prefix}/${entry.name}`
      if (entry.isDirectory()) walk(`${dir}/${entry.name}`, next)
      else if (entry.name === "page.tsx") {
        const path = prefix || "/"
        if (!path.startsWith("/blog")) assert.ok(isKnownPath(path), path)
      }
    }
  }
  walk(root, "")
})
