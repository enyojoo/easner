import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { test } from "node:test"
import { fileURLToPath } from "node:url"

const root = join(dirname(fileURLToPath(import.meta.url)), "../..")

test("affiliates page uses the product page shell and is public", () => {
  const page = readFileSync(join(root, "components/marketing/affiliates-page.tsx"), "utf8")
  const route = readFileSync(join(root, "app/(marketing)/affiliates/page.tsx"), "utf8")
  const nav = readFileSync(join(root, "lib/nav-config.ts"), "utf8")
  const sitemap = readFileSync(join(root, "app/sitemap.ts"), "utf8")

  assert.match(page, /ProductPageSections/)
  assert.match(page, /PartnerKit/)
  assert.doesNotMatch(route, /noindex/)
  assert.match(nav, /href: "\/affiliates"/)
  assert.match(sitemap, /\/affiliates/)
  assert.doesNotMatch(sitemap, /affiliatesPageEnabled/)
})

test("affiliates copy pays 20% of net revenue, not what the customer pays", () => {
  const copy = readFileSync(join(root, "lib/marketing/content/affiliates.ts"), "utf8")
  const terms = readFileSync(join(root, "components/legal/terms-content.tsx"), "utf8")
  assert.match(copy, /20% of the net revenue Easner makes from that account/)
  assert.match(copy, /If Easner makes \$100 in net revenue/)
  assert.match(copy, /What is net revenue\?/)
  assert.doesNotMatch(copy, /what they pay Easner/)
  assert.doesNotMatch(copy, /\$149/)
  assert.doesNotMatch(copy, /\$29\.80/)
  assert.match(terms, /partner costs, provider costs, refunds and chargebacks/)
})

test("affiliate apply links from the website open in a new tab", () => {
  const copy = readFileSync(join(root, "lib/marketing/content/affiliates.ts"), "utf8")
  assert.match(copy, /href: AFFILIATE_APPLY_URL, external: true, analyticsLocation: "affiliates_hero"/)
  assert.match(copy, /href: AFFILIATE_APPLY_URL, external: true, analyticsLocation: "affiliates_footer"/)
})
