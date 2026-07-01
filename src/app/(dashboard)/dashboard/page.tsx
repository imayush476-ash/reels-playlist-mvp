import { auth } from "@/auth"
import { db } from "@/lib/db"
import Link from "next/link"
import { ArrowRight, Hash, ListVideo, Plus, Video } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { PlaylistCard } from "@/components/playlists/PlaylistCard"

export default async function DashboardPage() {
  const session = await auth()
  const userId = session!.user!.id!

  const [playlists, totalVideos, socialAccounts] = await Promise.all([
    db.playlist.findMany({
      where: { userId },
      include: { _count: { select: { videos: true } } },
      orderBy: { updatedAt: "desc" },
      take: 6,
    }),
    db.video.count({ where: { playlist: { userId } } }),
    db.socialAccount.findMany({ where: { userId } }),
  ])

  const firstName = session!.user!.name?.split(" ")[0] ?? "there"

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Hey, {firstName} 👋</h1>
        <p className="text-muted-foreground mt-1">Here&apos;s an overview of your content library.</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Total Playlists", value: playlists.length, icon: ListVideo, color: "text-violet-600", bg: "bg-violet-50" },
          { label: "Total Videos", value: totalVideos, icon: Video, color: "text-blue-600", bg: "bg-blue-50" },
          { label: "Connected Accounts", value: socialAccounts.length, icon: Hash, color: "text-green-600", bg: "bg-green-50" },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardContent className="pt-5 pb-4">
              <div className="flex items-center gap-3">
                <div className={`h-9 w-9 rounded-lg ${stat.bg} flex items-center justify-center`}>
                  <stat.icon className={`h-4.5 w-4.5 ${stat.color}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {socialAccounts.length === 0 && (
        <Card className="border-amber-200 bg-amber-50/50">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-amber-900">Connect your social accounts</p>
                <p className="text-sm text-amber-700 mt-0.5">Link YouTube and Instagram to enable auto-sync.</p>
              </div>
              <Button asChild size="sm" variant="outline" className="border-amber-300 text-amber-800">
                <Link href="/settings">Go to Settings</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Recent Playlists</h2>
          <Button asChild variant="ghost" size="sm" className="text-violet-600">
            <Link href="/playlists">
              View all <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>

        {playlists.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-14 text-center">
              <div className="h-14 w-14 rounded-2xl bg-violet-50 flex items-center justify-center mb-4">
                <ListVideo className="h-7 w-7 text-violet-400" />
              </div>
              <CardTitle className="text-base text-muted-foreground">No playlists yet</CardTitle>
              <p className="text-sm text-muted-foreground/60 mt-1 mb-5">
                Create your first playlist to start organizing your content.
              </p>
              <Button asChild size="sm">
                <Link href="/playlists/new">
                  <Plus className="mr-1.5 h-4 w-4" /> Create playlist
                </Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {playlists.map((playlist) => (
              <PlaylistCard key={playlist.id} playlist={playlist} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
