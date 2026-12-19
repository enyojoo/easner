"use client"

import { PartnerKit } from "@easner/shared/affiliate-kit-ui"
import { PortalShell } from "@/components/layout/portal-shell"
import { Card, CardBody } from "@/components/ui/card"
import { PageHeader } from "@/components/ui/page-header"
import { Skeleton } from "@/components/ui/skeleton"
import { useAuth } from "@/lib/auth-context"
import { useAssets } from "@/lib/queries"

export default function AssetsPage() {
  const { affiliate } = useAuth()
  const assets = useAssets()
  const rows = assets.data

  return (
    <PortalShell>
      <PageHeader title="Assets" description="Logos and approved copy you can post." />
      {!rows && !assets.isError ? (
        <Card className="mt-6" aria-busy="true" aria-label="Loading assets">
          <CardBody className="grid gap-2">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-4 w-full max-w-md" />
          </CardBody>
        </Card>
      ) : rows && rows.length > 0 ? (
        <ul className="mt-6 grid gap-4">
          {rows.map((asset) => (
            <li key={asset.id}>
              <Card>
                <CardBody className="grid gap-1">
                  <h2 className="text-base font-semibold">{asset.title}</h2>
                  {asset.body ? <p className="whitespace-pre-line text-sm text-muted-foreground">{asset.body}</p> : null}
                  {asset.url ? (
                    <a className="break-all text-sm font-medium text-primary-text underline-offset-4 hover:underline" href={asset.url} target="_blank" rel="noopener noreferrer">
                      {asset.url}
                    </a>
                  ) : null}
                </CardBody>
              </Card>
            </li>
          ))}
        </ul>
      ) : null}
      <Card className="mt-4">
        <CardBody>
          <PartnerKit initialCode={affiliate?.code ?? undefined} />
        </CardBody>
      </Card>
    </PortalShell>
  )
}
