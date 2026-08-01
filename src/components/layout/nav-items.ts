import { Home, Users, Wallet, Zap, Settings } from "lucide-react"
import type { LucideIcon } from "lucide-react"

export type NavItem = {
  href: string
  label: string
  /** Shorter label for the tight bottom-nav pill on mobile; falls back to `label`. */
  shortLabel?: string
  icon: LucideIcon
}

export const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", shortLabel: "Home", icon: Home },
  { href: "/tenants", label: "Tenants", icon: Users },
  { href: "/payments", label: "Payments", icon: Wallet },
  { href: "/electricity", label: "Electricity", shortLabel: "Power", icon: Zap },
  { href: "/settings", label: "Settings", icon: Settings },
]
