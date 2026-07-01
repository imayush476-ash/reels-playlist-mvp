"use client"

import { useState, useEffect } from "react"
import { Loader2, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/components/ui/use-toast"

interface Video {
  id?: string
  title: string
  description?: string | null
  instagramUrl?: string | null
  youtubeUrl?: string | null
}

interface AddVideoDialogProps {
  open: boolean
  playlistId: string
  existingVideos: Video[]
  video?: Video | null
  onSave: () => void
  onClose: () => void
}

export function AddVideoDialog({
  open,
  playlistId,
  existingVideos,
  video,
  onSave,
  onClose,
}: AddVideoDialogProps) {
  const { toast } = useToast()
  const isEdit = !!video?.id

  const [form, setForm] = useState({
    title: "",
    description: "",
    instagramUrl: "",
    youtubeUrl: "",
  })
  const [saving, setSaving] = useState(false)
  const [generating, setGenerating] = useState(false)

  useEffect(() => {
    if (video) {
      setForm({
        title: video.title ?? "",
        description: video.description ?? "",
        instagramUrl: video.instagramUrl ?? "",
        youtubeUrl: video.youtubeUrl ?? "",
      })
    } else {
      setForm({ title: "", description: "", instagramUrl: "", youtubeUrl: "" })
    }
  }, [video, open])

  async function handleGenerate() {
    if (existingVideos.length === 0) {
      toast({ title: "Add at least one video first to generate AI content", variant: "destructive" })
      return
    }
    setGenerating(true)
    try {
      const platform = form.youtubeUrl ? "youtube" : "instagram"
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ playlistId, platform }),
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error)
      }
      const { title, description } = await res.json()
      setForm((f) => ({ ...f, title, description }))
      toast({ title: "AI suggestion generated!", description: "Review and edit before saving." })
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Generation failed"
      toast({ title: message, variant: "destructive" })
    } finally {
      setGenerating(false)
    }
  }

  async function handleSave() {
    if (!form.title.trim()) {
      toast({ title: "Title is required", variant: "destructive" })
      return
    }
    if (!form.instagramUrl.trim() && !form.youtubeUrl.trim()) {
      toast({ title: "At least one platform URL is required", variant: "destructive" })
      return
    }

    setSaving(true)
    try {
      const url = isEdit ? `/api/videos/${video!.id}` : `/api/playlists/${playlistId}/videos`
      const method = isEdit ? "PATCH" : "POST"

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title.trim(),
          description: form.description.trim() || null,
          instagramUrl: form.instagramUrl.trim() || null,
          youtubeUrl: form.youtubeUrl.trim() || null,
        }),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error)
      }

      toast({ title: isEdit ? "Video updated" : "Video added" })
      onSave()
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to save"
      toast({ title: message, variant: "destructive" })
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Video" : "Add Video"}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="title">Title *</Label>
              {!isEdit && existingVideos.length > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleGenerate}
                  disabled={generating}
                  className="h-7 text-xs text-violet-600 hover:text-violet-700 hover:bg-violet-50"
                >
                  {generating ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5 mr-1" />
                  )}
                  Generate with AI
                </Button>
              )}
            </div>
            <Input
              id="title"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="Video title"
              maxLength={100}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Optional description"
              rows={3}
              maxLength={300}
            />
            <p className="text-xs text-muted-foreground text-right">
              {form.description.length}/300
            </p>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="igUrl" className="flex items-center gap-1.5">
              <span className="text-pink-600">●</span> Instagram Reel URL
            </Label>
            <Input
              id="igUrl"
              type="url"
              value={form.instagramUrl}
              onChange={(e) => setForm((f) => ({ ...f, instagramUrl: e.target.value }))}
              placeholder="https://www.instagram.com/reel/..."
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="ytUrl" className="flex items-center gap-1.5">
              <span className="text-red-600">●</span> YouTube Shorts URL
            </Label>
            <Input
              id="ytUrl"
              type="url"
              value={form.youtubeUrl}
              onChange={(e) => setForm((f) => ({ ...f, youtubeUrl: e.target.value }))}
              placeholder="https://www.youtube.com/shorts/..."
            />
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isEdit ? "Save Changes" : "Add Video"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
