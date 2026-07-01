"use client"

import { useState, useEffect, useCallback } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import {
  ArrowLeft,
  CalendarArrowDown,
  GripVertical,
  Hash,
  Loader2,
  Plus,
  RefreshCw,
  Settings2,
  Sparkles,
  Trash2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { VideoList } from "@/components/playlists/VideoList"
import { AddVideoDialog } from "@/components/playlists/AddVideoDialog"
import { useToast } from "@/components/ui/use-toast"

interface Video {
  id: string
  title: string
  description?: string | null
  instagramUrl?: string | null
  youtubeUrl?: string | null
  publishedAt?: string | null
  order: number
  aiGenerated: boolean
}

interface Playlist {
  id: string
  name: string
  description?: string | null
  uniqueTag?: string | null
  autoSyncEnabled: boolean
  lastSyncedAt?: string | null
  videos: Video[]
}

export default function PlaylistDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const id = params.id as string

  const [playlist, setPlaylist] = useState<Playlist | null>(null)
  const [loading, setLoading] = useState(true)
  const [syncing, setSyncing] = useState(false)
  const [sortable, setSortable] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingVideo, setEditingVideo] = useState<Video | null>(null)
  const [deleting, setDeleting] = useState(false)

  const fetchPlaylist = useCallback(async () => {
    try {
      const res = await fetch(`/api/playlists/${id}`)
      if (!res.ok) { router.push("/playlists"); return }
      setPlaylist(await res.json())
    } catch {
      router.push("/playlists")
    } finally {
      setLoading(false)
    }
  }, [id, router])

  useEffect(() => { fetchPlaylist() }, [fetchPlaylist])

  async function toggleAutoSync(enabled: boolean) {
    if (!playlist) return
    setPlaylist((p) => p && { ...p, autoSyncEnabled: enabled })
    const res = await fetch(`/api/playlists/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ autoSyncEnabled: enabled }),
    })
    if (!res.ok) {
      setPlaylist((p) => p && { ...p, autoSyncEnabled: !enabled })
      toast({ title: "Failed to update", variant: "destructive" })
    } else if (enabled && playlist.uniqueTag) {
      handleSync()
    }
  }

  async function handleSync() {
    setSyncing(true)
    try {
      const res = await fetch("/api/social/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ playlistId: id }),
      })
      const data = await res.json()
      if (res.ok) {
        toast({ title: `Sync complete — ${data.added} new video${data.added !== 1 ? "s" : ""} added` })
        await fetchPlaylist()
      } else {
        toast({ title: data.error ?? "Sync failed", variant: "destructive" })
      }
    } catch {
      toast({ title: "Sync failed", variant: "destructive" })
    } finally {
      setSyncing(false)
    }
  }

  async function handleDeletePlaylist() {
    if (!confirm("Delete this playlist and all its videos? This cannot be undone.")) return
    setDeleting(true)
    try {
      await fetch(`/api/playlists/${id}`, { method: "DELETE" })
      router.push("/playlists")
    } catch {
      toast({ title: "Delete failed", variant: "destructive" })
      setDeleting(false)
    }
  }

  async function handleDeleteVideo(videoId: string) {
    if (!confirm("Remove this video from the playlist?")) return
    const res = await fetch(`/api/videos/${videoId}`, { method: "DELETE" })
    if (!res.ok) throw new Error("Delete failed")
    toast({ title: "Video removed" })
    await fetchPlaylist()
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!playlist) return null

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" asChild className="text-muted-foreground">
          <Link href="/playlists">
            <ArrowLeft className="mr-1.5 h-4 w-4" />
            Back
          </Link>
        </Button>
      </div>

      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-2xl font-bold tracking-tight">{playlist.name}</h1>
            {playlist.autoSyncEnabled && (
              <Badge className="bg-violet-100 text-violet-700 border-violet-200">
                <Sparkles className="h-3 w-3 mr-1" />
                Auto-sync ON
              </Badge>
            )}
          </div>
          {playlist.description && (
            <p className="text-muted-foreground mt-1 text-sm">{playlist.description}</p>
          )}
          {playlist.uniqueTag && (
            <p className="flex items-center gap-1 text-sm text-violet-600 mt-1.5">
              <Hash className="h-3.5 w-3.5" />
              {playlist.uniqueTag}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSortable((s) => !s)}
            className={sortable ? "border-violet-300 bg-violet-50 text-violet-700" : ""}
          >
            <GripVertical className="h-4 w-4 mr-1.5" />
            {sortable ? "Done sorting" : "Sort"}
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => { setEditingVideo(null); setDialogOpen(true) }}
          >
            <Plus className="h-4 w-4 mr-1.5" />
            Add video
          </Button>
        </div>
      </div>

      {playlist.uniqueTag && (
        <div className="flex items-center justify-between rounded-xl border bg-card p-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Switch
                id="auto-sync"
                checked={playlist.autoSyncEnabled}
                onCheckedChange={toggleAutoSync}
              />
              <Label htmlFor="auto-sync" className="cursor-pointer font-medium">
                Auto-sync videos with #{playlist.uniqueTag}
              </Label>
            </div>
            {playlist.lastSyncedAt && (
              <span className="text-xs text-muted-foreground">
                Last synced: {new Date(playlist.lastSyncedAt).toLocaleString()}
              </span>
            )}
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleSync}
            disabled={syncing}
          >
            {syncing ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
            ) : (
              <RefreshCw className="h-3.5 w-3.5 mr-1.5" />
            )}
            Sync now
          </Button>
        </div>
      )}

      <div>
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-muted-foreground">
            {playlist.videos.length} video{playlist.videos.length !== 1 ? "s" : ""}
          </span>
          {sortable && (
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <GripVertical className="h-3.5 w-3.5" />
              Drag to reorder
            </span>
          )}
          {!sortable && playlist.videos.length > 1 && (
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <CalendarArrowDown className="h-3.5 w-3.5" />
              Newest first
            </span>
          )}
        </div>

        <VideoList
          initialVideos={playlist.videos}
          sortable={sortable}
          onEdit={(video) => {
            setEditingVideo(video)
            setDialogOpen(true)
          }}
          onDelete={handleDeleteVideo}
        />
      </div>

      <div className="border-t pt-6 flex justify-end">
        <Button
          variant="outline"
          size="sm"
          onClick={handleDeletePlaylist}
          disabled={deleting}
          className="text-red-600 border-red-200 hover:bg-red-50"
        >
          {deleting ? (
            <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
          ) : (
            <Trash2 className="mr-2 h-3.5 w-3.5" />
          )}
          Delete playlist
        </Button>
      </div>

      <AddVideoDialog
        open={dialogOpen}
        playlistId={id}
        existingVideos={playlist.videos}
        video={editingVideo}
        onSave={async () => {
          setDialogOpen(false)
          await fetchPlaylist()
        }}
        onClose={() => {
          setDialogOpen(false)
          setEditingVideo(null)
        }}
      />
    </div>
  )
}
