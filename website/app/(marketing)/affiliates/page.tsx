import { ProductRelatedReading } from "@/components/blog/product-related-reading"
import { AffiliatesPage } from "@/components/marketing/affiliates-page"
import { affiliatesContent } from "@/lib/marketing/content/affiliates"
import { marketingMetadata } from "@/lib/marketing/metadata"
import { breadcrumbJsonLd, faqPageJsonLd, financialServiceJsonLd, jsonLdScript, productAnswerJsonLd } from "@/lib/marketing/structured-data"

export const metadata = marketingMetadata({
  metadata: affiliatesContent.metadata,
  path: "/affiliates",
})

export default function AffiliatesRoute() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLdScript([
          financialServiceJsonLd({
            name: "Easner Affiliate Program",
            description: affiliatesContent.metadata.description,
            path: "/affiliates",
            serviceType: "Affiliate program for referring businesses to Easner",
          }),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Affiliates", path: "/affiliates" },
          ]),
          ...(affiliatesContent.faq ? [faqPageJsonLd(affiliatesContent.faq)] : []),
          ...productAnswerJsonLd(affiliatesContent, "/affiliates"),
        ])}
      />
      <AffiliatesPage afterKit={<ProductRelatedReading product="affiliates" />} />
    </>
  )
}
