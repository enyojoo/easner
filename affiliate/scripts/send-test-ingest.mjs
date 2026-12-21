#!/usr/bin/env node
/** Signed test sender for local/QA. Does not talk to easnerbanking. */
import { createHmac } from "node:crypto"

const origin = process.env.AFFILIATE_PUBLIC_ORIGIN || "http://localhost:3020"
const secret = process.env.AFFILIATE_INGEST_SECRET
if (!secret) {
  console.error("AFFILIATE_INGEST_SECRET is required")
  process.exit(1)
}

const event = {
  id: process.argv[2] || `evt_test_${Date.now()}`,
  type: process.argv[3] || "referral.signed_up",
  account_id: process.env.TEST_ACCOUNT_ID || "biz_test_referral",
  account_type: "business",
  country: "US",
  code: process.env.TEST_AFFILIATE_CODE || "ada",
  signed_up_at: new Date().toISOString(),
  verified_at: new Date().toISOString(),
  month: process.env.TEST_MONTH || new Date().toISOString().slice(0, 7),
  plan_fees: 4900,
  easner_fees: 10000,
  refunds: 0,
  chargebacks: 0,
  provider_fees: 2400,
  partner_costs: 2500,
  net: 10000,
}

const rawBody = JSON.stringify(event)
const timestamp = String(Math.floor(Date.now() / 1000))
const signature = createHmac("sha256", secret).update(`${timestamp}.${rawBody}`).digest("hex")

const response = await fetch(`${origin}/api/ingest`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "X-Easner-Timestamp": timestamp,
    "X-Easner-Signature": signature,
  },
  body: rawBody,
})
console.log(response.status, await response.text())
