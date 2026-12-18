"use client"

import { PartnerKit } from "@easner/shared/affiliate-kit-ui"
import { PortalShell } from "@/components/layout/portal-shell"
import { Card, CardBody } from "@/components/ui/card"
import { EmptyState } from "@/components/ui/empty-state"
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
      {assets.length === 0 ? (
        <Card className="mt-6">
          <EmptyState title="No extra assets yet" message="The partner kit below is the copy you can use today." />
        </Card>
      ) : (
        <ul className="mt-6 grid gap-4">
          {assets.map((asset) => (
            <li key={asset.id}>
              <Card>
                <CardBody className="grid gap-1">
                  <h2 className="text-base font-semibold">{asset.title}</h2>
                  {asset.body ? <p className="text-sm text-muted-foreground">{asset.body}</p> : null}
                  {asset.url ? (
                    <a className="text-sm font-medium text-primary underline" href={asset.url}>
                      {asset.url}
                    </a>
                  ) : null}
                </CardBody>
              </Card>
            </li>
          ))}
        </ul>
      )}
      <Card className="mt-4">
        <CardBody>
          <PartnerKit initialCode={affiliate?.code ?? undefined} />
        </CardBody>
      </Card>
    </PortalShell>
  )
}
