"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect } from "react"
import { BrandLogo } from "@easner/shared"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/auth-context"
import { cn } from "@/lib/utils"

const LINKS = [
  { href: "/", label: "Dashboard" },
  { href: "/links", label: "Links" },
  { href: "/referrals", label: "Referrals" },
  { href: "/payouts", label: "Payouts" },
  { href: "/assets", label: "Assets" },
  { href: "/terms", label: "Terms" },
]

export function PortalShell({ children }: { children: React.ReactNode }) {
  const { access, affiliate, signOut } = useAuth()
  const pathname = usePathname()
  const router = useRouter()

  useEffect(() => {
    if (access === "signed-out") router.replace("/login")
  }, [access, router])

  if (access === "loading" || access === "signed-out") return null
  if (access === "no-access") {
    return (
      <main className="mx-auto max-w-lg px-4 py-16">
        <h1 className="text-2xl font-semibold">No affiliate account</h1>
        <p className="mt-2 text-sm text-muted-foreground">This email is not on the affiliate program. Apply first, then sign in.</p>
        <Button className="mt-6" asChild>
          <Link href="/apply">Apply</Link>
        </Button>
      </main>
    )
  }

  if (affiliate && affiliate.status !== "approved") {
    return (
      <main className="mx-auto max-w-lg px-4 py-16">
        <BrandLogo />
        <h1 className="mt-8 text-2xl font-semibold">Application {affiliate.status}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {affiliate.status === "pending" && "We review every application within 48 hours."}
          {affiliate.status === "rejected" && (affiliate.rejection_reason || "This application was not approved.")}
          {affiliate.status === "suspended" && "This affiliate account is suspended."}
          {affiliate.status === "closed" && "This affiliate account is closed."}
        </p>
        <Button className="mt-6" variant="outline" onClick={() => void signOut()}>
          Sign out
        </Button>
      </main>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <BrandLogo href="/" />
          <nav className="flex flex-wrap gap-2">
            {LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-full px-3 py-1.5 text-sm",
                  pathname === link.href ? "bg-muted font-semibold" : "text-muted-foreground",
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <Button variant="ghost" size="sm" onClick={() => void signOut()}>
            Sign out
          </Button>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
    </div>
  )
}
