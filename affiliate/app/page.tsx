"use client"

import { useState } from "react"
import Link from "next/link"
import { Check, Copy } from "lucide-react"
import { toast } from "sonner"
import { defaultAffiliateLink, formatUsdCents } from "@easner/shared"
import { KIT_DISCLOSURE } from "@easner/shared/affiliate-kit"
import { PortalShell } from "@/components/layout/portal-shell"
import { Button } from "@/components/ui/button"
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card"
import { PageHeader } from "@/components/ui/page-header"
import { Skeleton } from "@/components/ui/skeleton"
import { useAuth } from "@/lib/auth-context"
import { useDashboard } from "@/lib/queries"

function Stat({ label, value, hint }: { label: string; value: string | null; hint?: string }) {
  return (
    <Card>
      <CardBody className="grid gap-2">
        <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
        <dd className="text-2xl font-semibold tabular-nums tracking-[-0.015em] text-foreground">
          {value === null ? <Skeleton className="h-8 w-24" aria-label={`Loading ${label.toLowerCase()}`} /> : value}
        </dd>
        {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
      </CardBody>
    </Card>
  )
}

export default function DashboardPage() {
  const { affiliate } = useAuth()
  const dashboard = useDashboard()
  const totals = dashboard.data
  const link = affiliate?.code ? defaultAffiliateLink(affiliate.code) : ""
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link)
      setCopied(true)
      toast.success("Link copied")
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      toast.error("Couldn’t copy the link. Select it and copy it instead.")
    }
  }

  const count = (value: number | undefined) => (value === undefined ? null : value.toLocaleString("en-US"))
  const money = (value: number | undefined) => (value === undefined ? null : formatUsdCents(value))

  return (
    <PortalShell>
      <PageHeader title="Dashboard" description="Your link, your results and what you’ve earned." />
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Your link</CardTitle>
        </CardHeader>
        <CardBody className="grid gap-3">
          {link ? (
            <div className="flex items-center gap-2 rounded-md border border-input bg-card py-1.5 pl-4 pr-1.5">
              <p className="min-w-0 flex-1 truncate font-mono text-[13px] text-foreground">{link}</p>
              <Button variant="outline" size="sm" onClick={() => void copy()}>
                {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
                {copied ? "Copied" : "Copy link"}
              </Button>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Your code is set when your application is approved.</p>
          )}
          <p className="text-xs text-muted-foreground">
            {KIT_DISCLOSURE}{" "}
            <Link href="/links" className="font-medium text-primary-text underline-offset-4 hover:underline">
              Build a link to any page
            </Link>
          </p>
        </CardBody>
      </Card>

      <h2 className="mt-8 text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">Results</h2>
      <dl className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Stat label="Clicks" value={count(totals?.clicks)} />
        <Stat label="Sign-ups" value={count(totals?.signups)} />
        <Stat label="Verified" value={count(totals?.verified)} hint="Accounts that finished verification." />
      </dl>

      <h2 className="mt-8 text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">Earnings</h2>
      <dl className="mt-3 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Earned" value={money(totals?.earned)} hint="20% of net revenue so far." />
        <Stat label="On hold" value={money(totals?.hold)} hint="Released after the hold period." />
        <Stat label="Available" value={money(totals?.available)} hint="Goes out in the next monthly payout." />
        <Stat label="Paid" value={money(totals?.paid)} hint="Sent to your Easner account." />
      </dl>
      {dashboard.isError && totals ? (
        <p className="mt-4 text-xs text-muted-foreground" role="status">
          Couldn’t refresh these figures. They’re from your last visit.
        </p>
      ) : null}
    </PortalShell>
  )
}
