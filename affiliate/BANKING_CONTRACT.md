# Contract with easnerbanking (sign-up and revenue)

Hand this to whoever works in easnerbanking. This repo implements the affiliate side only.

## At sign-up (app.easner.com and business.easner.com)

- Read the referral code from, in order: the `ref` query parameter, the `easner_ref` cookie, or an optional "Referral code" field on the sign-up form.
- Look the code up with `GET https://affiliate.easner.com/api/codes/:code` (signed, see below). It returns whether the code is active and the affiliate's linked Easner account id, if any. If the new account belongs to that same person or business, drop the code.
- Store the code and the time on the new account.

## Events to affiliate.easner.com at `POST /api/ingest`

- Signed with HMAC-SHA256 over `timestamp.rawBody` using `AFFILIATE_INGEST_SECRET`, sent in `X-Easner-Signature` and `X-Easner-Timestamp`. Reject anything older than 5 minutes. Each event has a unique `id`; process each id once.
- `referral.signed_up`: account id, account type (personal or business), country, code, signed-up time.
- `referral.verified`: account id, verified time.
- `referral.revenue`: account id, month (`YYYY-MM`), plan fees, Easner transaction fees, refunds, chargebacks, partner costs, and passthrough provider fees, all in USD cents. Sent once a month by the 5th for the month before, for every referred account. Re-sending a month replaces it. Partner costs are what Easner pays its licensed and banking partners on that account's activity. Send `partner_costs` even when it is zero. The affiliate side computes net revenue from these parts and does not use a single `net` figure. If `partner_costs` is missing, commission is not drafted, approved or paid.
- `referral.adjustment`: a refund or chargeback after the month was sent, with the month it belongs to.
- `referral.closed`: the account was closed or found fraudulent. Stop commission from then on and flag it for review.
- Send no names, emails, business names or documents. The affiliate side needs none of them.

## Signing GET /api/codes/:code

Use the same HMAC headers as ingest. Sign `timestamp.` plus an empty body.

## Local test sender

```bash
AFFILIATE_INGEST_SECRET=... TEST_AFFILIATE_CODE=ada node affiliate/scripts/send-test-ingest.mjs
```
