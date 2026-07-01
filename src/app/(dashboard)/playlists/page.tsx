import { auth } from "@/auth"
import { db } from "@/lib/db"
import Link from "next/link"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { PlaylistCard } from "@/components/playlists/PlaylistCard"

export default async function PlaylistsPage() {
  const session = await auth()
  const playlists = await db.playlist.findMany({
    where: { userId: session!.user!.id! },
    include: { _count: { select: { videos: true } } },
    orderBy: { updatedAt: "desc" },
  })

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Playlists</h1>
          <p className="text-muted-foreground mt-0.5">{playlists.length} playlist{playlists.length !== 1 ? "s" : ""}</p>
        </div>
        <Button asChild>
          <Link href="/playlists/new">
            <Plus className="mr-1.5 h-4 w-4" />
            New Playlist
          </Link>
        </Button>
      </div>

      {playlists.length === 0 ? (
        <div className="border border-dashed rounded-xl p-16 text-center">
          <div className="h-16 w-16 rounded-2xl bg-violet-50 flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">🎬</span>
          </div>
          <h3 className="font-semibold text-lg">No playlists yet</h3>
          <p className="text-muted-foreground mt-1 mb-6 max-w-sm mx-auto text-sm">
            Create a playlist to start organizing your Instagram Reels and YouTube Shorts.
          </p>
          <Button asChild>
            <Link href="/playlists/new">
              <Plus className="mr-1.5 h-4 w-4" />
              Create your first playlist
            </Link>
          </Button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {playlists.map((playlist) => (
            <PlaylistCard key={playlist.id} playlist={playlist} />
          ))}
        </div>
      )}
    </div>
  )
}
