"use client"

import { useState } from "react"
import { Check, Copy } from "lucide-react"
import { KIT_PAGES, buildAffiliateUrl } from "@easner/shared"
import { KIT_DISCLOSURE } from "@easner/shared/affiliate-kit"
import { PortalShell } from "@/components/layout/portal-shell"
import { Button } from "@/components/ui/button"
import { Card, CardBody } from "@/components/ui/card"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { PageHeader } from "@/components/ui/page-header"
import { useAuth } from "@/lib/auth-context"

export default function LinksPage() {
  const { affiliate } = useAuth()
  const [path, setPath] = useState("/")
  const [campaign, setCampaign] = useState("")
  const code = affiliate?.code ?? ""
  const href = code ? buildAffiliateUrl(path.startsWith("/") ? path : `/${path}`, code, campaign) : ""
  const [copied, setCopied] = useState(false)

  return (
    <PortalShell>
      <PageHeader title="Links" description="Any easner.com page, with your code." />
      <Card className="mt-6 max-w-xl">
        <CardBody className="grid gap-4">
      <p className="text-sm text-muted-foreground">{KIT_DISCLOSURE}</p>
        <Field label="Page path">
          <Input value={path} onChange={(e) => setPath(e.target.value)} />
        </Field>
        <Field label="utm_campaign" optional>
          <Input value={campaign} onChange={(e) => setCampaign(e.target.value)} />
        </Field>
        <div className="flex items-center gap-2">
          <p className="min-w-0 flex-1 break-all text-sm">{href}</p>
          <Button
            variant="outline"
            size="icon"
            disabled={!href}
            aria-label={copied ? "Copied" : "Copy link"}
            title={copied ? "Copied" : "Copy link"}
            onClick={() => {
              void navigator.clipboard.writeText(href)
              setCopied(true)
              window.setTimeout(() => setCopied(false), 1600)
            }}
          >
            {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
          </Button>
        </div>
        <ul className="grid gap-1 text-sm">
          {KIT_PAGES.map((page) => (
            <li key={page.path}>
              <button type="button" className="underline" onClick={() => setPath(page.path)}>
                {page.path}
              </button>{" "}
              — {page.audience}
            </li>
          ))}
        </ul>
        </CardBody>
      </Card>
    </PortalShell>
  )
}
