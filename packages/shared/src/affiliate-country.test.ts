import { test } from "node:test"
import assert from "node:assert/strict"
import { AFFILIATE_COUNTRIES, affiliateCountryLabel, resolveAffiliateCountry } from "./affiliate-country.ts"

test("lists only countries where a person can open an Easner account", () => {
  const codes = new Set(AFFILIATE_COUNTRIES.map((country) => country.code))
  assert.equal(codes.has("US"), true)
  assert.equal(codes.has("NG"), true)
  // Signup follows Bridge onboarding in the banking repo.
  assert.equal(codes.has("GB"), true)
  assert.equal(codes.has("KE"), true)
  assert.equal(codes.has("KR"), false)
  assert.equal(codes.has("IR"), false)
  assert.equal(codes.has("KP"), false)
})

test("resolves codes, names from old applications and common aliases", () => {
  assert.equal(resolveAffiliateCountry("ng")?.code, "NG")
  assert.equal(resolveAffiliateCountry("Nigeria")?.code, "NG")
  assert.equal(resolveAffiliateCountry("USA")?.code, "US")
  assert.equal(resolveAffiliateCountry("United Kingdom")?.code, "GB")
  assert.equal(resolveAffiliateCountry("South Korea"), null)
  assert.equal(resolveAffiliateCountry("Atlantis"), null)
})

test("labels codes by name and keeps old free text", () => {
  assert.equal(affiliateCountryLabel("NG"), "Nigeria")
  assert.equal(affiliateCountryLabel("Lagos, Nigeria"), "Lagos, Nigeria")
  assert.equal(affiliateCountryLabel(null), "—")
})
