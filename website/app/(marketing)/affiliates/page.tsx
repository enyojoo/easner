import { AffiliatesPage } from "@/components/marketing/affiliates-page"
import { affiliatesFaq, affiliatesMetadata } from "@/lib/marketing/content/affiliates"
import { affiliatesPageEnabled } from "@/lib/marketing/affiliates-flag"
import { marketingMetadata } from "@/lib/marketing/metadata"
import { breadcrumbJsonLd, faqPageJsonLd, jsonLdScript } from "@/lib/marketing/structured-data"

export const metadata = marketingMetadata({
  metadata: affiliatesMetadata,
  path: "/affiliates",
  noindex: !affiliatesPageEnabled(),
})

export default function AffiliatesRoute() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLdScript([
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Affiliates", path: "/affiliates" },
          ]),
          faqPageJsonLd(affiliatesFaq),
        ])}
      />
      <AffiliatesPage />
    </>
  )
}
