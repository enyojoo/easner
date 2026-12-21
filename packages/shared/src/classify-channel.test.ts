import assert from "node:assert/strict"
import test from "node:test"
import { CHANNEL_CASES, classifyChannel } from "./classify-channel.ts"

test("shared channel table", () => {
  for (const row of CHANNEL_CASES) {
    assert.equal(
      classifyChannel(row.domain, row.source, row.medium, row.ref),
      row.channel,
      `${row.domain} ${row.source ?? ""} ${row.medium ?? ""} ref=${Boolean(row.ref)}`,
    )
  }
})
