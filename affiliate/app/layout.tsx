import type { Metadata, Viewport } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { AuthProvider } from "@/lib/auth-context"
import { PortalQueryProvider } from "@/components/providers"
import { Toaster } from "@/components/ui/sonner"
import "./globals.css"

const description =
  "Earn 20% of what the businesses you refer pay Easner, for 12 months. Paid monthly in US dollars, straight into your own Easner account."

export const metadata: Metadata = {
  title: { default: "Easner Affiliates", template: "%s – Easner Affiliates" },
  description,
  applicationName: "Easner",
  metadataBase: new URL("https://affiliate.easner.com"),
  robots: { index: false, follow: false },
  openGraph: {
    title: "Easner affiliate program",
    description,
    siteName: "Easner",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    site: "@easnerbanking",
    creator: "@easnerbanking",
    title: "Easner affiliate program",
    description,
  },
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable}`} suppressHydrationWarning>
        <AuthProvider>
          <PortalQueryProvider>
            {children}
            <Toaster />
          </PortalQueryProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
