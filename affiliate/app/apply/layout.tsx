import type { Metadata } from "next"

const description =
  "Earn 20% of what the businesses you refer pay Easner, for 12 months. Paid monthly in US dollars, straight into your own Easner account."

export const metadata: Metadata = {
  title: { absolute: "Easner Affiliate Program" },
  description,
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  alternates: { canonical: "/apply" },
  openGraph: {
    title: "Easner Affiliate Program",
    description,
    url: "/apply",
    siteName: "Easner",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    site: "@easnerbanking",
    creator: "@easnerbanking",
    title: "Easner Affiliate Program",
    description,
  },
}

export default function ApplyLayout({ children }: { children: React.ReactNode }) {
  return children
}
