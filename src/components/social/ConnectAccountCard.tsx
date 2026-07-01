"use client"

import { useState } from "react"
import { CheckCircle2, ExternalLink, Link2Off, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { useToast } from "@/components/ui/use-toast"
import { YouTubeIcon, InstagramIcon } from "@/components/social/PlatformIcons"

interface ConnectAccountCardProps {
  platform: "youtube" | "instagram"
  account: { username: string; createdAt: string | Date } | null
  onDisconnect: () => void
}

export function ConnectAccountCard({ platform, account, onDisconnect }: ConnectAccountCardProps) {
  const [disconnecting, setDisconnecting] = useState(false)
  const { toast } = useToast()

  const isYouTube = platform === "youtube"
  const connectUrl = `/api/social/${platform}/connect`

  async function handleDisconnect() {
    setDisconnecting(true)
    try {
      const res = await fetch(`/api/social/${platform}/disconnect`, { method: "DELETE" })
      if (!res.ok) throw new Error()
      onDisconnect()
      toast({ title: `${isYouTube ? "YouTube" : "Instagram"} disconnected` })
    } catch {
      toast({ title: "Failed to disconnect", variant: "destructive" })
    } finally {
      setDisconnecting(false)
    }
  }

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-0">
        <div
          className={`h-1.5 w-full ${
            isYouTube
              ? "bg-gradient-to-r from-red-500 to-red-400"
              : "bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400"
          }`}
        />
        <div className="flex items-center justify-between p-5">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                isYouTube ? "bg-red-50" : "bg-pink-50"
              }`}
            >
              {isYouTube ? (
                <YouTubeIcon className="h-5 w-5" />
              ) : (
                <InstagramIcon className="h-5 w-5" />
              )}
            </div>
            <div>
              <p className="font-semibold text-sm">{isYouTube ? "YouTube" : "Instagram"}</p>
              {account ? (
                <div className="flex items-center gap-1 mt-0.5">
                  <CheckCircle2 className="h-3 w-3 text-green-500" />
                  <p className="text-xs text-muted-foreground">@{account.username}</p>
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">Not connected</p>
              )}
            </div>
          </div>

          {account ? (
            <Button
              variant="outline"
              size="sm"
              onClick={handleDisconnect}
              disabled={disconnecting}
              className="text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
            >
              {disconnecting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Link2Off className="h-3.5 w-3.5 mr-1.5" />
              )}
              Disconnect
            </Button>
          ) : (
            <Button
              size="sm"
              asChild
              className={
                isYouTube
                  ? "bg-red-600 hover:bg-red-700"
                  : "bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
              }
            >
              <a href={connectUrl}>
                <ExternalLink className="h-3.5 w-3.5 mr-1.5" />
                Connect
              </a>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
