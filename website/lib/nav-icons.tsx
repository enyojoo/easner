import {
  Briefcase,
  Code2,
  Coins,
  CreditCard,
  HandCoins,
  Handshake,
  Landmark,
  Link2,
  Palette,
  ReceiptText,
  ShoppingCart,
  Smartphone,
  User,
  Users2,
  type LucideIcon,
} from "lucide-react"
import type { NavIconName } from "@/lib/nav-config"

/** The same lucide icons as the homepage product grid, so the menu, the grid and blog page cards match. */
export const NAV_ICONS: Record<NavIconName, LucideIcon> = {
  building: Landmark,
  landmark: Landmark,
  file: ReceiptText,
  receipt: ReceiptText,
  wallet: Smartphone,
  card: CreditCard,
  coins: Coins,
  palette: Palette,
  code: Code2,
  briefcase: Briefcase,
  user: User,
  cart: ShoppingCart,
  users: Users2,
  handcoins: HandCoins,
  handshake: Handshake,
  link: Link2,
}

export function NavIcon({ name, className }: { name: NavIconName; className?: string }) {
  const Icon = NAV_ICONS[name]
  return <Icon className={className} strokeWidth={2} aria-hidden="true" />
}
