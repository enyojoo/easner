# Easner affiliate portal

`affiliate.easner.com` — apply, sign in, share a link, see referrals, get paid with Easner Connect.

This app uses the easner-website Supabase project, schema `affiliate`. It never talks to the banking database.

## Local

```bash
npm install
npm run dev:affiliate
```

Open http://localhost:3020. Copy `.env.example` to `.env.local`.

Apply the SQL in `sql/20261218120000_affiliate.sql` (also at `supabase/migrations/` locally). That file is safe to run more than once. Then apply `sql/20261221150000_affiliate_net_revenue.sql`, `sql/20261221170000_clarification_email.sql`, and `admin/sql/20261223170000_expose_affiliate_schema.sql`. Expose the `affiliate` schema in the Supabase API settings.

## Environment (Vercel project for affiliate.easner.com)

| Name | Notes |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | easner-website project |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | browser key |
| `SUPABASE_SECRET_KEY` | server only |
| `AFFILIATE_INGEST_SECRET` | HMAC with banking |
| `EASNER_CONNECT_SECRET_KEY` | **test key only** (`easner_sk_test_…`). Live keys are refused. |
| `EASNER_WEBHOOK_SECRET` | Connect webhook signing secret |
| `CRON_SECRET` | Vercel cron bearer |
| `CLICK_HASH_SALT` | click IP+UA hash |
| `AFFILIATE_PUBLIC_ORIGIN` | `https://affiliate.easner.com` |
| SES / PostHog | see `.env.example` |

The public page is https://www.easner.com/affiliates. It is in the site menu, sitemap and llms.txt.

Admin (`admin.easner.com`) needs `NEXT_PUBLIC_AFFILIATE_ORIGIN=https://affiliate.easner.com` so approve-run and finder-fee calls reach this app. Locally use `http://localhost:3020`.

The SQL in `sql/20261218120000_affiliate.sql` is the committed schema. Apply it, then `sql/20261221150000_affiliate_net_revenue.sql`, `sql/20261221170000_clarification_email.sql`, and `admin/sql/20261223170000_expose_affiliate_schema.sql`, on the easner-website Supabase project and expose the `affiliate` schema in the API settings. Those files are safe to run more than once. Commission is not drafted, approved or paid until each revenue month includes `partner_costs`.

Do not switch production to a live Connect key, approve a live run, or send a live payout from this PR. Founders do that.

## Crons

- 6th of the month: draft commission run
- 1st of the month: payouts of $20 or more
- Daily: delete clicks older than 90 days
