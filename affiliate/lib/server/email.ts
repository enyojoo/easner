/* eslint-disable no-restricted-syntax -- email clients cannot use CSS variables */
import "server-only"
import { SESv2Client, SendEmailCommand } from "@aws-sdk/client-sesv2"

let client: SESv2Client | null = null

function sesClient(): SESv2Client | null {
  const accessKeyId = process.env.AWS_ACCESS_KEY_ID?.trim()
  const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY?.trim()
  if (!accessKeyId || !secretAccessKey) return null
  client ??= new SESv2Client({
    region: process.env.SES_REGION?.trim() || process.env.AWS_REGION?.trim() || "eu-west-2",
    credentials: { accessKeyId, secretAccessKey },
  })
  return client
}

export function affiliateEmailConfigured() {
  const accessKeyId = process.env.AWS_ACCESS_KEY_ID?.trim()
  const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY?.trim()
  const from = process.env.AFFILIATE_EMAIL_FROM?.trim() || process.env.ADMIN_EMAIL_FROM?.trim() || "hello@easner.com"
  return Boolean(accessKeyId && secretAccessKey && from)
}

export async function sendAffiliateEmail(to: string, subject: string, text: string) {
  const ses = sesClient()
  const from = process.env.AFFILIATE_EMAIL_FROM?.trim() || process.env.ADMIN_EMAIL_FROM?.trim() || "hello@easner.com"
  if (!ses || !from) return { ok: false as const, reason: "unconfigured" }
  const configurationSet = process.env.SES_CONFIGURATION_SET?.trim()
  await ses.send(
    new SendEmailCommand({
      FromEmailAddress: from,
      Destination: { ToAddresses: [to] },
      ...(configurationSet ? { ConfigurationSetName: configurationSet } : {}),
      Content: {
        Simple: {
          Subject: { Data: subject, Charset: "UTF-8" },
          Body: { Text: { Data: text, Charset: "UTF-8" } },
        },
      },
    }),
  )
  return { ok: true as const }
}

export async function alertTeam(subject: string, text: string) {
  const to = process.env.ADMIN_ALERT_EMAIL?.trim()
  if (!to) return
  await sendAffiliateEmail(to, subject, text)
}
