import type { Metadata } from "next"
import Script from "next/script"
import { TrustedBy } from "@/components/trusted-by"
import { HeroSection } from "@/components/marketing/hero-section"
import { WhyEasner } from "@/components/marketing/why-easner"
import { IntegrationSteps } from "@/components/marketing/integration-steps"
import { ProductGrid } from "@/components/marketing/product-grid"
import { SolutionsByAudience } from "@/components/marketing/solutions-by-audience"
import { CorridorStory } from "@/components/marketing/corridor-story"
import { ComplianceStrip } from "@/components/marketing/compliance-strip"
import { FaqSection } from "@/components/marketing/faq-section"
import { HomeBlog } from "@/components/blog/home-blog"
import { CtaBand } from "@/components/marketing/cta-band"
import { homeMetadata, homeCtaBand, homeFaq, homeHowItWorks } from "@/lib/marketing/content/home"
import { marketingMetadata } from "@/lib/marketing/metadata"
import { answerEngineJsonLd, CORRIDOR_AREA_SERVED, faqPageJsonLd, financialServiceJsonLd, jsonLdScript } from "@/lib/marketing/structured-data"

export const metadata: Metadata = marketingMetadata({
  metadata: homeMetadata,
  path: "/",
  titleAbsolute: homeMetadata.title,
})

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLdScript([
          financialServiceJsonLd({
            name: "Easner",
            description: homeMetadata.description,
            path: "/",
            serviceType: "Personal and business accounts and payments",
            areaServed: CORRIDOR_AREA_SERVED,
          }),
          faqPageJsonLd(homeFaq),
          ...answerEngineJsonLd({
            name: homeMetadata.title,
            description: homeMetadata.description,
            path: "/",
          }),
        ])}
      />
      <Script id="products-hash-scroll" strategy="beforeInteractive">
        {`
          (function () {
            if (window.location.hash !== "#products") return;

            function scrollToProducts() {
              var products = document.getElementById("products");
              if (!products) return;

              var html = document.documentElement;
              var previousScrollBehavior = html.style.scrollBehavior;
              var scrollMarginTop = parseFloat(window.getComputedStyle(products).scrollMarginTop) || 96;
              var top = products.getBoundingClientRect().top + window.scrollY - scrollMarginTop;

              html.style.scrollBehavior = "auto";
              window.scrollTo(0, top);

              window.requestAnimationFrame(function () {
                html.style.scrollBehavior = previousScrollBehavior;
              });
            }

            if (document.readyState === "loading") {
              document.addEventListener("DOMContentLoaded", scrollToProducts, { once: true });
            } else {
              scrollToProducts();
            }

            window.requestAnimationFrame(scrollToProducts);
            window.setTimeout(scrollToProducts, 80);
            window.setTimeout(scrollToProducts, 180);
          })();
        `}
      </Script>
      <HeroSection />
      <div className="max-w-7xl mx-auto px-4 pb-10 sm:px-6 sm:pb-12 lg:px-8 lg:pb-14">
        <TrustedBy />
      </div>
      <SolutionsByAudience />
      <ProductGrid />
      <IntegrationSteps
        id="how-it-works"
        headline={homeHowItWorks.headline}
        steps={homeHowItWorks.steps}
        threeUpFromLg
        footnote={homeHowItWorks.footnote}
      />
      <WhyEasner />
      <CorridorStory />
      <ComplianceStrip />
      <HomeBlog />
      <FaqSection items={homeFaq} />
      <CtaBand content={homeCtaBand} />
    </>
  )
}
