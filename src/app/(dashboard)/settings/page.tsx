"use client"

import { useState, useEffect, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { User } from "lucide-react"
import { useSession } from "next-auth/react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ConnectAccountCard } from "@/components/social/ConnectAccountCard"
import { useToast } from "@/components/ui/use-toast"
import { Separator } from "@/components/ui/separator"

interface SocialAccount {
  platform: "YOUTUBE" | "INSTAGRAM"
  username: string
  createdAt: string
}

function SettingsContent() {
  const { data: session } = useSession()
  const { toast } = useToast()
  const searchParams = useSearchParams()

  const [socialAccounts, setSocialAccounts] = useState<SocialAccount[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const success = searchParams.get("success")
    const error = searchParams.get("error")
    if (success === "youtube_connected") toast({ title: "YouTube connected!" })
    if (success === "instagram_connected") toast({ title: "Instagram connected!" })
    if (error === "youtube_connect") toast({ title: "Failed to connect YouTube", variant: "destructive" })
    if (error === "instagram_connect") toast({ title: "Failed to connect Instagram", variant: "destructive" })
  }, [searchParams, toast])

  useEffect(() => {
    fetch("/api/social/accounts")
      .then((r) => r.json())
      .then((data) => { setSocialAccounts(data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  function handleDisconnect(platform: "YOUTUBE" | "INSTAGRAM") {
    setSocialAccounts((prev) => prev.filter((a) => a.platform !== platform))
  }

  const ytAccount = socialAccounts.find((a) => a.platform === "YOUTUBE")
  const igAccount = socialAccounts.find((a) => a.platform === "INSTAGRAM")

  const user = session?.user
  const initials = user?.name?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2) ?? "U"

  return (
    <div className="max-w-xl space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-0.5">Manage your account and connected platforms.</p>
      </div>

      <section className="space-y-4">
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Profile</h2>
        <Card>
          <CardContent className="pt-5 pb-5">
            <div className="flex items-center gap-4">
              <Avatar className="h-14 w-14">
                <AvatarImage src={user?.image ?? undefined} alt={user?.name ?? "User"} />
                <AvatarFallback className="bg-violet-100 text-violet-700 text-lg font-semibold">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold text-base">{user?.name}</p>
                <p className="text-sm text-muted-foreground">{user?.email}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      <Separator />

      <section className="space-y-4">
        <div>
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Connected Accounts</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Connect your social accounts to enable auto-sync and hashtag tracking.
          </p>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[0, 1].map((i) => (
              <div key={i} className="h-20 rounded-xl border bg-muted animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            <ConnectAccountCard
              platform="youtube"
              account={ytAccount ? { username: ytAccount.username, createdAt: ytAccount.createdAt } : null}
              onDisconnect={() => handleDisconnect("YOUTUBE")}
            />
            <ConnectAccountCard
              platform="instagram"
              account={igAccount ? { username: igAccount.username, createdAt: igAccount.createdAt } : null}
              onDisconnect={() => handleDisconnect("INSTAGRAM")}
            />
          </div>
        )}

        <div className="rounded-lg bg-amber-50 border border-amber-200 p-4 text-sm text-amber-800">
          <p className="font-medium mb-1">Instagram API requirements</p>
          <p>Instagram connection requires a Business or Creator account linked to a Facebook Page. Personal accounts are not supported by Meta&apos;s API.</p>
        </div>
      </section>
    </div>
  )
}

export default function SettingsPage() {
  return (
    <Suspense>
      <SettingsContent />
    </Suspense>
  )
}
