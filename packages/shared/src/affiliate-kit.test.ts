import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import test from "node:test"
import { buildAffiliateUrl, isAffiliateCode, parseAffiliateCodeInput } from "./affiliate-code.ts"

const here = dirname(fileURLToPath(import.meta.url))
const kitSource = readFileSync(join(here, "affiliate-kit.ts"), "utf8")

test("affiliate codes are 3–32 chars of a-z, 0-9 and hyphen", () => {
  assert.equal(isAffiliateCode("ada"), true)
  assert.equal(isAffiliateCode("Ada-Lee"), true)
  assert.equal(isAffiliateCode("ab"), false)
  assert.equal(isAffiliateCode("has space"), false)
  assert.equal(isAffiliateCode("a".repeat(33)), false)
})

test("parseAffiliateCodeInput accepts a bare code or a full link", () => {
  assert.equal(parseAffiliateCodeInput("Ada"), "ada")
  assert.equal(parseAffiliateCodeInput("https://www.easner.com/business?ref=Ada"), "ada")
  assert.equal(parseAffiliateCodeInput("not a code"), null)
})

test("buildAffiliateUrl always sets ref", () => {
  assert.equal(buildAffiliateUrl("/", "ada"), "https://www.easner.com/?ref=ada&utm_source=affiliate&utm_medium=referral")
  assert.equal(
    buildAffiliateUrl("/business", "ada", "spring"),
    "https://www.easner.com/business?ref=ada&utm_source=affiliate&utm_medium=referral&utm_campaign=spring",
  )
})

test("kit text never mentions stablecoin, crypto, USDC, USDT or GENIUS", () => {
  const strings = [...kitSource.matchAll(/`([^`]*)`|"([^"]*)"|'([^']*)'/g)].map((match) => match[1] || match[2] || match[3] || "")
  const hits = strings.filter((value) => /stablecoin|crypto|USDC|USDT|GENIUS/i.test(value) && !value.includes("KIT_FORBIDDEN"))
  assert.deepEqual(hits, [])
})

test("plans table is built from the fee helpers, not typed prices", () => {
  assert.match(kitSource, /displayedSelfServePlans/)
  assert.match(kitSource, /GOLD_PUBLIC/)
  assert.match(kitSource, /formatRate/)
  assert.equal(kitSource.includes("$39 a month billed yearly"), false)
})

test("kit pages leave out stablecoin, white-label and legal", () => {
  assert.equal(kitSource.includes('path: "/stablecoin"'), false)
  assert.equal(kitSource.includes('path: "/white-label"'), false)
  assert.equal(kitSource.includes('path: "/terms"'), false)
  assert.match(kitSource, /path: "\/business"/)
})

test("rewriteKitText fills {link} and ?ref=yourcode", () => {
  assert.match(kitSource, /split\("\{link\}"\)/)
  assert.match(kitSource, /\?ref=\$\{KIT_PLACEHOLDER_CODE\}/)
})
