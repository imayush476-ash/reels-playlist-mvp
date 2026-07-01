import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/auth"
import { db } from "@/lib/db"

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const playlist = await db.playlist.findFirst({
    where: { id: params.id, userId: session.user.id },
  })
  if (!playlist) return NextResponse.json({ error: "Not found" }, { status: 404 })

  const videos = await db.video.findMany({
    where: { playlistId: params.id },
    orderBy: [{ order: "asc" }, { publishedAt: "desc" }, { createdAt: "asc" }],
  })

  return NextResponse.json(videos)
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const playlist = await db.playlist.findFirst({
    where: { id: params.id, userId: session.user.id },
  })
  if (!playlist) return NextResponse.json({ error: "Not found" }, { status: 404 })

  const body = await req.json()
  const { title, description, instagramUrl, youtubeUrl, publishedAt, aiGenerated } = body

  if (!title?.trim()) {
    return NextResponse.json({ error: "Title is required" }, { status: 400 })
  }
  if (!instagramUrl && !youtubeUrl) {
    return NextResponse.json({ error: "At least one platform URL is required" }, { status: 400 })
  }

  const lastVideo = await db.video.findFirst({
    where: { playlistId: params.id },
    orderBy: { order: "desc" },
  })

  const video = await db.video.create({
    data: {
      playlistId: params.id,
      title: title.trim(),
      description: description?.trim() || null,
      instagramUrl: instagramUrl?.trim() || null,
      youtubeUrl: youtubeUrl?.trim() || null,
      publishedAt: publishedAt ? new Date(publishedAt) : null,
      order: (lastVideo?.order ?? -1) + 1,
      aiGenerated: aiGenerated ?? false,
    },
  })

  return NextResponse.json(video, { status: 201 })
}
