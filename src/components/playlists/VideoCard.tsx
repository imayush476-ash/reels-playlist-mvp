"use client"

import { useState } from "react"
import { ChevronDown, ChevronUp, ExternalLink, GripVertical, MoreVertical, Pencil, Sparkles, Trash2 } from "lucide-react"
import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { YouTubeIcon, InstagramIcon } from "@/components/social/PlatformIcons"
import { cn, formatDate } from "@/lib/utils"

interface Video {
  id: string
  title: string
  description?: string | null
  instagramUrl?: string | null
  youtubeUrl?: string | null
  publishedAt?: string | null
  aiGenerated: boolean
}

interface VideoCardProps {
  video: Video
  sortable?: boolean
  onEdit: (video: Video) => void
  onDelete: (id: string) => void
}

export function VideoCard({ video, sortable = false, onEdit, onDelete }: VideoCardProps) {
  const [showDetails, setShowDetails] = useState(false)

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: video.id, disabled: !sortable })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "group rounded-xl border bg-card transition-all",
        isDragging && "opacity-50 shadow-xl ring-2 ring-violet-400 z-50"
      )}
    >
      <div className="flex items-start gap-2 p-4">
        {sortable && (
          <button
            {...attributes}
            {...listeners}
            className="mt-0.5 cursor-grab active:cursor-grabbing text-muted-foreground/40 hover:text-muted-foreground transition-colors touch-none"
          >
            <GripVertical className="h-5 w-5" />
          </button>
        )}

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-sm text-foreground leading-snug line-clamp-1">
              {video.title}
            </span>
            {video.aiGenerated && (
              <span className="inline-flex items-center gap-0.5 text-[10px] text-violet-600 bg-violet-50 rounded-full px-1.5 py-0.5 border border-violet-100 shrink-0">
                <Sparkles className="h-2.5 w-2.5" />
                AI
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 mt-2 flex-wrap">
            {video.instagramUrl && (
              <a
                href={video.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-pink-50 border border-pink-100 hover:bg-pink-100 transition-colors"
                onClick={(e) => e.stopPropagation()}
              >
                <InstagramIcon className="h-3.5 w-3.5" />
                <span className="text-xs font-medium text-pink-700">Instagram</span>
                <ExternalLink className="h-2.5 w-2.5 text-pink-400" />
              </a>
            )}
            {video.youtubeUrl && (
              <a
                href={video.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-50 border border-red-100 hover:bg-red-100 transition-colors"
                onClick={(e) => e.stopPropagation()}
              >
                <YouTubeIcon className="h-3.5 w-3.5" />
                <span className="text-xs font-medium text-red-700">YouTube Shorts</span>
                <ExternalLink className="h-2.5 w-2.5 text-red-400" />
              </a>
            )}
          </div>

          {video.publishedAt && (
            <p className="text-xs text-muted-foreground/60 mt-1.5">{formatDate(video.publishedAt)}</p>
          )}

          {showDetails && video.description && (
            <div className="mt-3 p-3 rounded-lg bg-muted/50 border">
              <p className="text-xs text-muted-foreground leading-relaxed">{video.description}</p>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0 ml-1">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit(video)}>
                <Pencil className="mr-2 h-3.5 w-3.5" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-red-600 focus:text-red-600"
                onClick={() => onDelete(video.id)}
              >
                <Trash2 className="mr-2 h-3.5 w-3.5" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {(video.description || video.aiGenerated) && (
        <div className="px-4 pb-3 pt-0">
          <button
            onClick={() => setShowDetails(!showDetails)}
            className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            {showDetails ? (
              <>
                <ChevronUp className="h-3.5 w-3.5" /> Hide details
              </>
            ) : (
              <>
                <ChevronDown className="h-3.5 w-3.5" /> Show details
              </>
            )}
          </button>
        </div>
      )}
    </div>
  )
}
