import assert from "node:assert/strict"
import test from "node:test"
import { parseGoPath, resolveGoDestination, type PublicShortLink } from "./go-links.ts"

const live: PublicShortLink = {
  code: "b16",
  channel: "x",
  kind: "blog",
  destination_path: "/blog/what-is-mobile-money",
  utm_source: "x",
  utm_medium: "social",
  utm_campaign: "blog",
  utm_content: "b16",
}

const unpublished: PublicShortLink = {
  ...live,
  destination_path: "/blog",
  utm_source: null,
  utm_medium: null,
  utm_campaign: null,
  utm_content: null,
}

const manual: PublicShortLink = {
  code: "en05-1222",
  channel: "x",
  kind: "manual",
  destination_path: "/connect",
  utm_source: "x",
  utm_medium: "social",
  utm_campaign: "kit-v3",
  utm_content: "en05-1222",
}

test("parses /go codes and channels", () => {
  assert.deepEqual(parseGoPath("/go/b16/x"), { code: "b16", channel: "x" })
  assert.deepEqual(parseGoPath("/go/b16"), { code: "b16", channel: null })
  assert.equal(parseGoPath("/go/B16/x"), null)
  assert.equal(parseGoPath("/go/b16/x/extra"), null)
})

test("a live blog link redirects with its tags", () => {
  assert.equal(
    resolveGoDestination("/go/b16/x", [live]),
    "/blog/what-is-mobile-money?utm_source=x&utm_medium=social&utm_campaign=blog&utm_content=b16",
  )
})

test("a blog link with no channel has no tags", () => {
  assert.equal(resolveGoDestination("/go/b16", [live]), "/blog/what-is-mobile-money")
})

test("an unpublished post goes to /blog", () => {
  assert.equal(resolveGoDestination("/go/b16/x", [unpublished]), "/blog")
})

test("a manual link redirects with its tags", () => {
  assert.equal(
    resolveGoDestination("/go/en05-1222/x", [manual]),
    "/connect?utm_source=x&utm_medium=social&utm_campaign=kit-v3&utm_content=en05-1222",
  )
})

test("unknown codes and invalid paths go home", () => {
  assert.equal(resolveGoDestination("/go/missing/x", [live]), "/")
  assert.equal(resolveGoDestination("/go/NOT VALID", [live]), "/")
})

test("an outside destination is refused", () => {
  assert.equal(resolveGoDestination("/go/en05-1222/x", [{ ...manual, destination_path: "https://evil.example" }]), "/")
  assert.equal(resolveGoDestination("/go/en05-1222/x", [{ ...manual, destination_path: "//evil.example" }]), "/")
})
