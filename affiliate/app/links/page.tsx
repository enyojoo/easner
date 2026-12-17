"use client"

import { useState } from "react"
import { KIT_PAGES, buildAffiliateUrl } from "@easner/shared"
import { KIT_DISCLOSURE } from "@easner/shared/affiliate-kit"
import { PortalShell } from "@/components/layout/portal-shell"
import { Button } from "@/components/ui/button"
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

  return (
    <PortalShell>
      <PageHeader title="Links" description="Any easner.com page, with your code." />
      <p className="mt-4 text-sm text-muted-foreground">{KIT_DISCLOSURE}</p>
      <div className="mt-6 grid max-w-lg gap-4">
        <Field label="Page path">
          <Input value={path} onChange={(e) => setPath(e.target.value)} />
        </Field>
        <Field label="utm_campaign" optional>
          <Input value={campaign} onChange={(e) => setCampaign(e.target.value)} />
        </Field>
        <p className="break-all text-sm">{href}</p>
        <Button variant="outline" disabled={!href} onClick={() => void navigator.clipboard.writeText(href)}>
          Copy link
        </Button>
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
      </div>
    </PortalShell>
  )
}
