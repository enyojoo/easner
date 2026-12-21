import assert from "node:assert/strict"
import test from "node:test"
import { decodeAttrCookie } from "@easner/shared/attr-cookie"
import { attributionFromVisit } from "./attribution.ts"
import { isNewTouch, nextAttrCookie, touchFromVisit } from "./attr-touch.ts"

const today = "2026-12-22"

function session(search: string, referrer: string, pathname = "/", previous = null as ReturnType<typeof attributionFromVisit> | null) {
  return attributionFromVisit({
    search,
    referrer,
    href: `https://www.easner.com${pathname}${search}`,
    pathname,
    previous,
    hasAffiliateRef: search.includes("ref="),
  })
}

test("first visit with UTMs sets first and last touch", () => {
  const visitSession = session("?utm_source=x&utm_medium=social&utm_campaign=blog&utm_content=b16", "https://t.co/")
  const result = nextAttrCookie({
    storedRaw: null,
    persist: true,
    visit: {
      search: "?utm_source=x&utm_medium=social&utm_campaign=blog&utm_content=b16",
      referrer: "https://t.co/",
      pathname: "/blog/what-is-mobile-money",
      previous: null,
      session: visitSession,
      today,
    },
  })
  const decoded = decodeAttrCookie(result.write)
  assert.equal(decoded?.ft?.ct, "b16")
  assert.equal(decoded?.lt?.ct, "b16")
  assert.equal(decoded?.ft?.s, "x")
})

test("a later direct visit changes nothing", () => {
  const first = session("?utm_source=x&utm_medium=social&utm_campaign=blog&utm_content=b16", "https://t.co/")
  const written = nextAttrCookie({
    storedRaw: null,
    persist: true,
    visit: { search: "?utm_source=x&utm_medium=social&utm_campaign=blog&utm_content=b16", referrer: "https://t.co/", pathname: "/", previous: null, session: first, today },
  })
  const later = nextAttrCookie({
    storedRaw: written.write,
    persist: true,
    visit: { search: "", referrer: "", pathname: "/pricing", previous: first, session: first, today: "2026-12-23" },
  })
  assert.equal(later.write, null)
  assert.equal(decodeAttrCookie(written.write)?.lt?.ct, "b16")
})

test("a later visit from another post changes last touch only", () => {
  const first = session("?utm_source=x&utm_medium=social&utm_campaign=blog&utm_content=b16", "https://t.co/")
  const written = nextAttrCookie({
    storedRaw: null,
    persist: true,
    visit: { search: "?utm_source=x&utm_medium=social&utm_campaign=blog&utm_content=b16", referrer: "https://t.co/", pathname: "/", previous: null, session: first, today },
  })
  const second = session("?utm_source=linkedin&utm_medium=social&utm_campaign=blog&utm_content=b17", "https://www.linkedin.com/", "/", first)
  const next = nextAttrCookie({
    storedRaw: written.write,
    persist: true,
    visit: {
      search: "?utm_source=linkedin&utm_medium=social&utm_campaign=blog&utm_content=b17",
      referrer: "https://www.linkedin.com/",
      pathname: "/",
      previous: first,
      session: second,
      today: "2026-12-24",
    },
  })
  const decoded = decodeAttrCookie(next.write)
  assert.equal(decoded?.ft?.ct, "b16")
  assert.equal(decoded?.lt?.ct, "b17")
})

test("first touch older than 90 days is replaced", () => {
  const first = session("?utm_source=x&utm_medium=social&utm_content=b16", "https://t.co/")
  const written = nextAttrCookie({
    storedRaw: null,
    persist: true,
    visit: { search: "?utm_source=x&utm_medium=social&utm_content=b16", referrer: "https://t.co/", pathname: "/", previous: null, session: first, today: "2026-08-01" },
  })
  const second = session("?utm_source=reddit&utm_medium=community&utm_content=b20", "https://www.reddit.com/")
  const next = nextAttrCookie({
    storedRaw: written.write,
    persist: true,
    visit: { search: "?utm_source=reddit&utm_medium=community&utm_content=b20", referrer: "https://www.reddit.com/", pathname: "/", previous: null, session: second, today: "2026-12-01" },
  })
  assert.equal(decodeAttrCookie(next.write)?.ft?.ct, "b20")
})

test("no cookie without consent", () => {
  const visitSession = session("?utm_source=x&utm_medium=social&utm_content=b16", "https://t.co/")
  const result = nextAttrCookie({
    storedRaw: null,
    persist: false,
    visit: { search: "?utm_source=x&utm_medium=social&utm_content=b16", referrer: "https://t.co/", pathname: "/", previous: null, session: visitSession, today },
  })
  assert.equal(result.write, null)
})

test("malformed cookie is ignored and rewritten", () => {
  const visitSession = session("?utm_source=x&utm_medium=social&utm_content=b16", "https://t.co/")
  const result = nextAttrCookie({
    storedRaw: "%%%",
    persist: true,
    visit: { search: "?utm_source=x&utm_medium=social&utm_content=b16", referrer: "https://t.co/", pathname: "/", previous: null, session: visitSession, today },
  })
  assert.equal(decodeAttrCookie(result.write)?.ft?.ct, "b16")
})

test("oversize values are clipped", () => {
  const long = "z".repeat(250)
  const visitSession = session(`?utm_source=x&utm_medium=social&utm_campaign=${long}&utm_content=b16`, "https://t.co/")
  const touch = touchFromVisit({
    search: `?utm_source=x&utm_medium=social&utm_campaign=${long}&utm_content=b16`,
    referrer: "https://t.co/",
    pathname: "/",
    previous: null,
    session: visitSession,
    today,
  })
  assert.equal(touch.c?.length, 200)
})

test("an affiliate ref is a touch", () => {
  assert.equal(isNewTouch({ search: "?ref=ada-lee", referrer: "", previous: null }), true)
})
