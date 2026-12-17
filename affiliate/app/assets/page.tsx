"use client"

import { PartnerKit } from "@easner/shared/affiliate-kit-ui"
import { PortalShell } from "@/components/layout/portal-shell"
import { PageHeader } from "@/components/ui/page-header"
import { useAuth } from "@/lib/auth-context"
import { useEffect, useState } from "react"
import { affiliateDb } from "@/lib/supabase"

export default function AssetsPage() {
  const { affiliate } = useAuth()
  const [assets, setAssets] = useState<Array<{ id: string; title: string; body: string | null; url: string | null }>>([])

  useEffect(() => {
    void affiliateDb()
      .from("assets")
      .select("id, title, body, url")
      .eq("published", true)
      .then(({ data }) => setAssets(data ?? []))
  }, [])

  return (
    <PortalShell>
      <PageHeader title="Assets" description="Logos and approved post copy." />
      <ul className="mt-6 grid gap-3">
        {assets.map((asset) => (
          <li key={asset.id} className="rounded-xl border border-border p-4">
            <h2 className="font-semibold">{asset.title}</h2>
            {asset.body ? <p className="mt-1 text-sm">{asset.body}</p> : null}
            {asset.url ? (
              <a className="text-sm underline" href={asset.url}>
                {asset.url}
              </a>
            ) : null}
          </li>
        ))}
      </ul>
      <div className="mt-10">
        <PartnerKit initialCode={affiliate?.code ?? undefined} />
      </div>
    </PortalShell>
  )
}
