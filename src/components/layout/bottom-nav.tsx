"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { NAV_ITEMS } from "./nav-items"

export function BottomNav() {
  const pathname = usePathname()

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-2 z-50 mx-auto flex h-16 max-w-md items-stretch gap-0.5 rounded-3xl border bg-background/95 px-1.5 shadow-lg backdrop-blur supports-[backdrop-filter]:bg-background/80 md:hidden"
      style={{ bottom: "calc(1rem + env(safe-area-inset-bottom))" }}
    >
      {NAV_ITEMS.map((item) => {
        const active =
          pathname === item.href || pathname.startsWith(`${item.href}/`)
        const Icon = item.icon
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 text-[11px] leading-tight font-medium transition-colors",
              active ? "text-primary" : "text-muted-foreground"
            )}
          >
            <Icon
              className={cn("size-6", active && "stroke-[2.5]")}
              aria-hidden="true"
            />
            <span className="truncate">{item.shortLabel ?? item.label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
