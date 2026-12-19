"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect } from "react"
import { FileText, Images, LayoutDashboard, Link2, LogOut, Users, Wallet, type LucideIcon } from "lucide-react"
import { BrandLogo } from "@easner/shared"
import { Button } from "@/components/ui/button"
import { AuthFrame } from "@/components/auth/auth-frame"
import { AuthCard } from "@/components/auth/auth-card"
import { useAuth, type AffiliateRow } from "@/lib/auth-context"
import { cn } from "@/lib/utils"

const TERMS_HREF = "https://www.easner.com/terms#affiliate-program"

const LINKS: { href: string; label: string; icon: LucideIcon; external?: boolean }[] = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/links", label: "Links", icon: Link2 },
  { href: "/referrals", label: "Referrals", icon: Users },
  { href: "/payouts", label: "Payouts", icon: Wallet },
  { href: "/assets", label: "Assets", icon: Images },
  { href: TERMS_HREF, label: "Terms", icon: FileText, external: true },
]

/** What an affiliate sees before (or instead of) the portal, one card per status. */
const STATUS_GATE: Record<Exclude<AffiliateRow["status"], "approved">, { title: string; message: string }> = {
  pending: {
    title: "Your application is in review",
    message: "We review every application within 48 hours and email you the answer. Your link appears here once you’re approved.",
  },
  rejected: {
    title: "Your application wasn’t approved",
    message: "Thanks for applying. This program isn’t a fit right now.",
  },
  suspended: {
    title: "Your affiliate account is paused",
    message: "Links don’t earn while the account is paused, and payouts wait. Email support@easner.com to talk it through.",
  },
  closed: {
    title: "Your affiliate account is closed",
    message: "Links no longer earn. Anything you were owed before closing is still paid as normal.",
  },
}

const navItemBase =
  "flex w-full min-h-11 items-center gap-3 rounded-2xl border px-3 py-2.5 text-sm transition-[background-color,color,box-shadow,border-color] duration-200 outline-none focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-[18px] [&_svg]:shrink-0 [&_svg]:stroke-[1.5]"
const navItemActive = "border-border/70 bg-card font-semibold text-foreground shadow-card [&_svg]:text-primary"
const navItemInactive = "border-transparent font-medium text-muted-foreground hover:bg-muted/70 hover:text-foreground"

function NavLinks({ pathname, compact = false }: { pathname: string; compact?: boolean }) {
  return (
    <>
      {LINKS.map((link) => {
        const active = !link.external && (link.href === "/" ? pathname === "/" : pathname === link.href || pathname.startsWith(`${link.href}/`))
        const Icon = link.icon
        const className = cn(navItemBase, compact && "w-auto shrink-0", active ? navItemActive : navItemInactive)
        if (link.external) {
          return (
            <a key={link.href} href={link.href} className={className}>
              <Icon aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate">{link.label}</span>
            </a>
          )
        }
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={className}
          >
            <Icon aria-hidden="true" />
            <span className="min-w-0 flex-1 truncate">{link.label}</span>
          </Link>
        )
      })}
    </>
  )
}

export function PortalShell({ children }: { children: React.ReactNode }) {
  const { access, affiliate, user, signOut } = useAuth()
  const pathname = usePathname()
  const router = useRouter()

  useEffect(() => {
    if (access === "signed-out") router.replace("/login")
  }, [access, router])

  if (access === "loading" || access === "signed-out") return <main className="min-h-dvh bg-background" />

  if (access === "no-access") {
    return (
      <AuthFrame>
        <AuthCard
          title="This email isn’t an affiliate yet"
          description={`${user?.email ?? "This address"} isn’t on the Easner affiliate program. Apply with it, or sign in with the email you applied with.`}
        >
          <Button className="w-full" size="lg" variant="primary" asChild>
            <Link href="/apply">Apply</Link>
          </Button>
          <Button className="w-full" size="lg" variant="ghost" onClick={() => void signOut()}>
            Use a different email
          </Button>
        </AuthCard>
      </AuthFrame>
    )
  }

  if (affiliate && affiliate.status !== "approved") {
    const gate = STATUS_GATE[affiliate.status]
    return (
      <AuthFrame>
        <AuthCard
          title={gate.title}
          description={affiliate.status === "rejected" && affiliate.rejection_reason ? `${gate.message} Reason: ${affiliate.rejection_reason}` : gate.message}
        >
          <Button className="w-full" size="lg" variant="outline" onClick={() => void signOut()}>
            Sign out
          </Button>
        </AuthCard>
      </AuthFrame>
    )
  }

  const email = user?.email ?? ""

  return (
    <div className="flex min-h-dvh bg-background">
      <aside className="fixed left-0 top-0 z-40 hidden h-dvh w-64 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground md:flex">
        <div className="flex h-16 min-h-16 items-center border-b border-sidebar-border px-6">
          <Link href="/" className="inline-flex min-w-0 items-center rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label="Easner Affiliates">
            <BrandLogo size="md" className="h-6 w-auto max-w-[6.5rem]" />
          </Link>
        </div>
        <nav aria-label="Main" className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-6">
          <NavLinks pathname={pathname} />
        </nav>
      </aside>

      <div className="flex min-h-dvh min-w-0 flex-1 flex-col md:ml-64">
        <header className="flex h-16 min-h-16 shrink-0 items-center gap-4 border-b border-border/60 bg-background/80 px-4 backdrop-blur md:px-8">
          <Link href="/" className="md:hidden" aria-label="Easner Affiliates">
            <BrandLogo size="md" className="h-6 w-auto" />
          </Link>
          <div className="flex-1" />
          {email ? <p className="hidden max-w-[16rem] truncate text-sm text-muted-foreground sm:block">{email}</p> : null}
          <Button variant="ghost" size="sm" onClick={() => void signOut()}>
            <LogOut className="size-4" aria-hidden />
            Sign out
          </Button>
        </header>
        <nav aria-label="Sections" className="flex gap-2 overflow-x-auto border-b border-border/60 px-3 py-3 md:hidden">
          <NavLinks pathname={pathname} compact />
        </nav>
        <main className="min-h-0 flex-1">
          <div className="mx-auto w-full max-w-[1440px] px-4 pb-10 pt-6 md:px-8">{children}</div>
        </main>
      </div>
    </div>
  )
}
