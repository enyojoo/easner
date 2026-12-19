"use client"

import { useState } from "react"
import { Check, Copy } from "lucide-react"
import { toast } from "sonner"
import { KIT_PAGES, buildAffiliateUrl } from "@easner/shared"
import { KIT_DISCLOSURE } from "@easner/shared/affiliate-kit"
import { PortalShell } from "@/components/layout/portal-shell"
import { Button } from "@/components/ui/button"
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { PageHeader } from "@/components/ui/page-header"
import { useAuth } from "@/lib/auth-context"
import { cn } from "@/lib/utils"

export default function LinksPage() {
  const { affiliate } = useAuth()
  const [path, setPath] = useState("/")
  const [campaign, setCampaign] = useState("")
  const code = affiliate?.code ?? ""
  const normalized = path.trim() ? (path.trim().startsWith("/") ? path.trim() : `/${path.trim()}`) : "/"
  const href = code ? buildAffiliateUrl(normalized, code, campaign.trim()) : ""
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(href)
      setCopied(true)
      toast.success("Link copied")
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      toast.error("Couldn’t copy the link. Select it and copy it instead.")
    }
  }

  return (
    <PortalShell>
      <PageHeader title="Links" description="Point your code at any easner.com page." />
      <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
        <Card>
          <CardHeader>
            <CardTitle>Build a link</CardTitle>
          </CardHeader>
          <CardBody className="grid gap-4">
            <Field label="Page" hint="The part after easner.com, such as /business or /pricing.">
              <Input value={path} onChange={(e) => setPath(e.target.value)} spellCheck={false} autoComplete="off" />
            </Field>
            <Field label="Campaign" optional hint="Added as utm_campaign so you can tell your posts apart.">
              <Input value={campaign} onChange={(e) => setCampaign(e.target.value)} placeholder="spring-newsletter" spellCheck={false} autoComplete="off" />
            </Field>
            <div className="grid gap-1.5">
              <span className="text-sm font-medium text-foreground">Your link</span>
              <div className="flex items-center gap-2 rounded-md border border-input bg-card py-1.5 pl-4 pr-1.5">
                <p className="min-w-0 flex-1 break-all font-mono text-[13px] text-foreground">{href || "Your code is set when your application is approved."}</p>
                <Button variant="outline" size="sm" disabled={!href} onClick={() => void copy()}>
                  {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
                  {copied ? "Copied" : "Copy link"}
                </Button>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">{KIT_DISCLOSURE}</p>
          </CardBody>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Pages that convert</CardTitle>
          </CardHeader>
          <CardBody className="grid gap-1">
            {KIT_PAGES.map((page) => {
              const active = normalized === page.path
              return (
                <button
                  key={page.path}
                  type="button"
                  onClick={() => setPath(page.path)}
                  aria-pressed={active}
                  className={cn(
                    "grid gap-0.5 rounded-sm px-3 py-2 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    active ? "bg-surface-tint" : "hover:bg-muted/60",
                  )}
                >
                  <span className="font-mono text-[13px] text-foreground">{page.path}</span>
                  <span className="text-xs text-muted-foreground">{page.audience}</span>
                </button>
              )
            })}
          </CardBody>
        </Card>
      </div>
    </PortalShell>
  )
}
