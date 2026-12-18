"use client"

import type { ReactNode } from "react"
import { PartnerKit } from "@easner/shared/affiliate-kit-ui"
import { Headline } from "@/components/ds/headline"
import { ProductPageSections } from "@/components/marketing/product-page-sections"
import { affiliatesContent } from "@/lib/marketing/content/affiliates"
import { posthog } from "@/lib/posthog"

function PartnerKitSection() {
  return (
    <section className="bg-white pb-16 pt-8 md:pb-24 md:pt-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-10 max-w-3xl text-center md:mb-12 lg:max-w-none lg:text-left">
          <Headline level="section">Partner kit</Headline>
        </div>
        <div className="rounded-[1.5rem] border border-web-hairline bg-web-plate p-5 shadow-soft sm:rounded-[1.75rem] sm:p-8">
          <PartnerKit onCopied={(block) => posthog.capture("partner_kit_copied", { block })} />
        </div>
      </div>
    </section>
  )
}

export function AffiliatesPage({ afterKit }: { afterKit?: ReactNode }) {
  return (
    <ProductPageSections
      content={affiliatesContent}
      beforeFaq={
        <>
          <PartnerKitSection />
          {afterKit}
        </>
      }
    />
  )
}
