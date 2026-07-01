import Link from "next/link"
import { Calendar, Hash, Video } from "lucide-react"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { YouTubeIcon, InstagramIcon } from "@/components/social/PlatformIcons"
import { formatDate } from "@/lib/utils"

interface PlaylistCardProps {
  playlist: {
    id: string
    name: string
    description?: string | null
    uniqueTag?: string | null
    autoSyncEnabled: boolean
    createdAt: string | Date
    _count: { videos: number }
  }
}

export function PlaylistCard({ playlist }: PlaylistCardProps) {
  return (
    <Link href={`/playlists/${playlist.id}`} className="block group">
      <Card className="h-full transition-all duration-200 hover:shadow-md hover:border-violet-200 group-hover:-translate-y-0.5">
        <div className="h-1.5 w-full rounded-t-xl bg-gradient-to-r from-violet-500 to-indigo-500" />
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-base leading-tight group-hover:text-violet-700 transition-colors line-clamp-2">
              {playlist.name}
            </h3>
            {playlist.autoSyncEnabled && (
              <Badge className="shrink-0 bg-violet-100 text-violet-700 border-violet-200 text-[10px] px-1.5 py-0.5">
                Auto-sync
              </Badge>
            )}
          </div>
          {playlist.description && (
            <p className="text-xs text-muted-foreground line-clamp-2 mt-1">{playlist.description}</p>
          )}
        </CardHeader>
        <CardContent className="pt-0 pb-4">
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Video className="h-3.5 w-3.5" />
              {playlist._count.videos} video{playlist._count.videos !== 1 ? "s" : ""}
            </span>
            {playlist.uniqueTag && (
              <span className="flex items-center gap-1 text-violet-600">
                <Hash className="h-3.5 w-3.5" />
                {playlist.uniqueTag}
              </span>
            )}
          </div>
          <div className="flex items-center justify-between mt-3">
            <div className="flex gap-1.5">
              <YouTubeIcon className="h-4 w-4 opacity-60" />
              <InstagramIcon className="h-4 w-4 opacity-60" />
            </div>
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <Calendar className="h-3 w-3" />
              {formatDate(playlist.createdAt)}
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
