import type { LucideIcon } from "lucide-react"
import { ChartLine, FileText, Handshake, LayoutDashboard, Settings, UserRoundPen } from "lucide-react"

export type NavItem = {
  name: string
  href: string
  icon: LucideIcon
  /** Extra words Jump to matches ("team" finds Settings). */
  keywords?: string[]
}

/** Overview · Analytics · Posts · Authors · Settings. Team, Redirects, Media and Categories are tabs inside Settings. */
export const adminNavLinks: NavItem[] = [
  { name: "Overview", href: "/overview", icon: LayoutDashboard, keywords: ["home", "dashboard"] },
  { name: "Analytics", href: "/analytics", icon: ChartLine, keywords: ["traffic", "views", "website"] },
  { name: "Posts", href: "/posts", icon: FileText, keywords: ["blog", "drafts", "articles"] },
  { name: "Authors", href: "/authors", icon: UserRoundPen, keywords: ["writers", "profiles"] },
  { name: "Affiliates", href: "/affiliates", icon: Handshake, keywords: ["referrals", "commission", "payouts", "partners"] },
  { name: "Settings", href: "/settings", icon: Settings, keywords: ["team", "members", "invite", "roles"] },
]

export type SettingsTab = "team" | "redirects" | "short-links" | "media" | "categories"

/** The tabs of Settings (`/settings?tab=`). Jump to lists them too. */
export const settingsTabs: Array<{ value: SettingsTab; label: string; href: string; keywords: string[] }> = [
  { value: "team", label: "Team", href: "/settings", keywords: ["members", "invite", "roles"] },
  { value: "redirects", label: "Redirects", href: "/settings?tab=redirects", keywords: ["301", "slugs"] },
  { value: "short-links", label: "Short links", href: "/settings?tab=short-links", keywords: ["go", "utm", "campaign"] },
  { value: "media", label: "Media", href: "/settings?tab=media", keywords: ["images", "uploads"] },
  { value: "categories", label: "Categories", href: "/settings?tab=categories", keywords: ["topics"] },
]

export const ADMIN_HOME = "/posts"

export function isNavItemActive(pathname: string | null, href: string): boolean {
  if (!pathname) return false
  return pathname === href || pathname.startsWith(`${href}/`)
}
