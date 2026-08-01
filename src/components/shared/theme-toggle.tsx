"use client"

import { useTheme } from "next-themes"
import { Sun, Moon, Monitor } from "lucide-react"
import { cn } from "@/lib/utils"

const OPTIONS = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
] as const

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()

  return (
    <div className="grid grid-cols-3 gap-2" suppressHydrationWarning>
      {OPTIONS.map((option) => {
        const Icon = option.icon
        const active = theme === option.value
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => setTheme(option.value)}
            className={cn(
              "flex h-12 flex-col items-center justify-center gap-1 rounded-xl border text-xs font-medium transition-colors",
              active ? "border-primary bg-primary/10 text-primary" : "text-muted-foreground"
            )}
          >
            <Icon className="size-5" />
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
