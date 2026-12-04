import { FaqSection } from "@/components/marketing/faq-section"
import { PricingComparison } from "@/components/marketing/pricing-comparison"
import { PricingPlans } from "@/components/marketing/pricing-plans"
import { ComplianceStrip } from "@/components/marketing/compliance-strip"
import { pricingDefinition, pricingFaq, pricingFeeChangeNotice, pricingMetadata, pricingUnderCards } from "@/lib/marketing/content/pricing"
import { marketingMetadata } from "@/lib/marketing/metadata"
import { answerEngineJsonLd, breadcrumbJsonLd, faqPageJsonLd, jsonLdScript, pricingOfferCatalogJsonLd } from "@/lib/marketing/structured-data"

export const metadata = marketingMetadata({ metadata: pricingMetadata, path: "/pricing" })

export default function PricingPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLdScript([
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Pricing", path: "/pricing" },
          ]),
          faqPageJsonLd(pricingFaq),
          ...answerEngineJsonLd({
            name: pricingMetadata.title,
            description: pricingMetadata.description,
            path: "/pricing",
            definition: pricingDefinition,
          }),
          pricingOfferCatalogJsonLd(),
        ])}
      />
      <PricingPlans />
      <p className="sr-only">{pricingDefinition.answer}</p>
      <p className="mx-auto max-w-7xl px-4 text-center text-sm leading-6 text-web-body sm:px-6 lg:px-8">{pricingUnderCards}</p>
      <PricingComparison />
      {pricingFeeChangeNotice && (
        <p className="mx-auto max-w-7xl px-4 pb-4 text-sm leading-6 text-web-body sm:px-6 lg:px-8">{pricingFeeChangeNotice}</p>
      )}
      <FaqSection items={pricingFaq} />
      <ComplianceStrip />
    </>
  )
}
