"use client"

import { useState, useCallback } from "react"
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core"
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { VideoCard } from "@/components/playlists/VideoCard"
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

interface VideoListProps {
  initialVideos: Video[]
  sortable?: boolean
  onEdit: (video: Video) => void
  onDelete: (id: string) => Promise<void>
}

export function VideoList({ initialVideos, sortable = false, onEdit, onDelete }: VideoListProps) {
  const [videos, setVideos] = useState<Video[]>(initialVideos)
  const { toast } = useToast()

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const handleDragEnd = useCallback(
    async (event: DragEndEvent) => {
      const { active, over } = event
      if (!over || active.id === over.id) return

      const oldIndex = videos.findIndex((v) => v.id === active.id)
      const newIndex = videos.findIndex((v) => v.id === over.id)
      const reordered = arrayMove(videos, oldIndex, newIndex)
      setVideos(reordered)

      try {
        await Promise.all(
          reordered.map((video, index) =>
            fetch(`/api/videos/${video.id}`, {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ order: index }),
            })
          )
        )
      } catch {
        setVideos(videos)
        toast({ title: "Failed to save order", variant: "destructive" })
      }
    },
    [videos, toast]
  )

  if (videos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="h-16 w-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
          <span className="text-3xl">🎬</span>
        </div>
        <p className="font-medium text-muted-foreground">No videos yet</p>
        <p className="text-sm text-muted-foreground/60 mt-1">Add your first video or enable auto-sync</p>
      </div>
    )
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={videos.map((v) => v.id)} strategy={verticalListSortingStrategy}>
        <div className="space-y-2">
          {videos.map((video) => (
            <VideoCard
              key={video.id}
              video={video}
              sortable={sortable}
              onEdit={onEdit}
              onDelete={async (id) => {
                await onDelete(id)
                setVideos((prev) => prev.filter((v) => v.id !== id))
              }}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  )
}
