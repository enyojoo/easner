"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"

const LINKS = [
  { href: "/affiliates", label: "Affiliates" },
  { href: "/affiliates/applications", label: "Applications" },
  { href: "/affiliates/runs", label: "Runs" },
  { href: "/affiliates/finder-fees", label: "Finder's fees" },
  { href: "/affiliates/payouts", label: "Payouts" },
  { href: "/affiliates/fraud", label: "Fraud" },
  { href: "/affiliates/tax", label: "Tax export" },
  { href: "/affiliates/settings", label: "Settings" },
]

export function AffiliatesNav() {
  const pathname = usePathname()
  return (
    <nav className="mb-6 flex flex-wrap gap-2">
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
  )
}
