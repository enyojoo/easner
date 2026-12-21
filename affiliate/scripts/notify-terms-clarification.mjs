#!/usr/bin/env node
/**
 * Email approved affiliates about the clarified net-revenue definition.
 * Dry-run by default. Pass --send to deliver. Do not run --send until terms version 2 is published.
 */
import { createClient } from "@supabase/supabase-js"
import { SESv2Client, SendEmailCommand } from "@aws-sdk/client-sesv2"

const send = process.argv.includes("--send")
const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()
const key = process.env.SUPABASE_SECRET_KEY?.trim()
if (!url || !key) {
  console.error("NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY are required")
  process.exit(1)
}

const subject = "Affiliate program: how net revenue is counted"
const text = `We've clarified how affiliate commission is counted.

You earn 20% of net revenue from each referred account for 12 months. Net revenue is what Easner earns from that account after partner costs, provider costs, refunds and chargebacks are taken out. It is never below zero for a month.

The rate, the 12 months and payment through Easner Connect are unchanged.

The updated terms are at https://www.easner.com/terms#affiliate-program.
`

const db = createClient(url, key, { auth: { persistSession: false } }).schema("affiliate")
const { data: terms } = await db.from("terms_versions").select("id, version").eq("version", 2).maybeSingle()
if (!terms) {
  console.error("Terms version 2 is not published.")
  process.exit(1)
}

const { data: affiliates, error } = await db.from("affiliates").select("id, email, status, terms_version_id").in("status", ["approved", "pending", "suspended"])
if (error) {
  console.error(error.message)
  process.exit(1)
}

const recipients = (affiliates ?? []).filter((row) => row.terms_version_id !== terms.id)
console.log(`${recipients.length} affiliate${recipients.length === 1 ? "" : "s"} joined before terms version 2.`)
for (const row of recipients) {
  console.log(`${send ? "send" : "dry-run"} ${row.status} ${row.email}`)
}

if (!send) process.exit(0)

const accessKeyId = process.env.AWS_ACCESS_KEY_ID?.trim()
const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY?.trim()
const from = process.env.AFFILIATE_EMAIL_FROM?.trim() || process.env.ADMIN_EMAIL_FROM?.trim() || "hello@easner.com"
if (!accessKeyId || !secretAccessKey || !from) {
  console.error("SES is not configured.")
  process.exit(1)
}

const ses = new SESv2Client({
  region: process.env.SES_REGION?.trim() || process.env.AWS_REGION?.trim() || "eu-west-2",
  credentials: { accessKeyId, secretAccessKey },
})
const configurationSet = process.env.SES_CONFIGURATION_SET?.trim()

for (const row of recipients) {
  await ses.send(
    new SendEmailCommand({
      FromEmailAddress: from,
      Destination: { ToAddresses: [row.email] },
      ...(configurationSet ? { ConfigurationSetName: configurationSet } : {}),
      Content: {
        Simple: {
          Subject: { Data: subject, Charset: "UTF-8" },
          Body: { Text: { Data: text, Charset: "UTF-8" } },
        },
      },
    }),
  )
}
console.log("Sent.")
