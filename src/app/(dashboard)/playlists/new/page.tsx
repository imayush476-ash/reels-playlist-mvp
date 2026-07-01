"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Hash, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/components/ui/use-toast"

export default function NewPlaylistPage() {
  const router = useRouter()
  const { toast } = useToast()

  const [form, setForm] = useState({ name: "", description: "", uniqueTag: "" })
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name.trim()) return

    setSaving(true)
    try {
      const res = await fetch("/api/playlists", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error)
      }

      const playlist = await res.json()
      toast({ title: "Playlist created!" })
      router.push(`/playlists/${playlist.id}`)
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to create"
      toast({ title: message, variant: "destructive" })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-lg animate-fade-in">
      <div className="flex items-center gap-3 mb-6">
        <Button variant="ghost" size="sm" asChild className="text-muted-foreground">
          <Link href="/playlists">
            <ArrowLeft className="mr-1.5 h-4 w-4" />
            Back
          </Link>
        </Button>
      </div>

      <h1 className="text-2xl font-bold mb-6">New Playlist</h1>

      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-medium text-muted-foreground">Playlist details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <Label htmlFor="name">Name *</Label>
              <Input
                id="name"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="e.g. My Cooking Shorts"
                required
                maxLength={100}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                placeholder="What is this playlist about? (optional)"
                rows={3}
                maxLength={500}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="tag" className="flex items-center gap-1.5">
                <Hash className="h-3.5 w-3.5 text-violet-500" />
                Unique hashtag
              </Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">#</span>
                <Input
                  id="tag"
                  value={form.uniqueTag}
                  onChange={(e) => setForm((f) => ({ ...f, uniqueTag: e.target.value.replace(/^#/, "") }))}
                  className="pl-7"
                  placeholder="mycookingtag"
                  maxLength={50}
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Videos you upload with this hashtag will be automatically added to this playlist.
              </p>
            </div>

            <Button type="submit" className="w-full" disabled={saving || !form.name.trim()}>
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create Playlist
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
