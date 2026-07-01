"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, ListVideo, Settings, Zap } from "lucide-react"
import { cn } from "@/lib/utils"

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/playlists", label: "Playlists", icon: ListVideo },
  { href: "/settings", label: "Settings", icon: Settings },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-60 border-r bg-background/95 backdrop-blur flex flex-col">
      <div className="flex h-16 items-center gap-2 border-b px-6">
        <Zap className="h-5 w-5 text-violet-600 fill-violet-600" />
        <span className="font-bold text-lg tracking-tight">ReelList</span>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/")
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all",
                isActive
                  ? "bg-violet-50 text-violet-700"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              )}
            >
              <item.icon className={cn("h-4 w-4", isActive && "text-violet-600")} />
              {item.label}
            </Link>
          )
        })}
      </nav>

      <div className="border-t p-3">
        <div className="rounded-lg bg-gradient-to-br from-violet-50 to-indigo-50 p-3">
          <p className="text-xs font-medium text-violet-800">Auto-sync powered by AI</p>
          <p className="text-xs text-violet-600/70 mt-0.5">Tracks your hashtags every 6h</p>
        </div>
      </div>
    </aside>
  )
}
