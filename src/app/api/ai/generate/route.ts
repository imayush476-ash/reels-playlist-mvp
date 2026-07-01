import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/auth"
import { db } from "@/lib/db"
import { generateVideoContent } from "@/lib/ai"

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await req.json()
  const { playlistId, platform } = body

  if (!playlistId) {
    return NextResponse.json({ error: "playlistId is required" }, { status: 400 })
  }

  const playlist = await db.playlist.findFirst({
    where: { id: playlistId, userId: session.user.id },
    include: {
      videos: {
        orderBy: [{ order: "asc" }, { publishedAt: "desc" }],
        take: 10,
        select: { title: true, description: true },
      },
    },
  })

  if (!playlist) return NextResponse.json({ error: "Playlist not found" }, { status: 404 })
  if (playlist.videos.length === 0) {
    return NextResponse.json({ error: "No existing videos to generate from" }, { status: 400 })
  }

  try {
    const result = await generateVideoContent(
      playlist.videos,
      (platform as "youtube" | "instagram") ?? "youtube"
    )
    return NextResponse.json(result)
  } catch (err) {
    console.error("AI generation error:", err)
    return NextResponse.json({ error: "AI generation failed" }, { status: 500 })
  }
}
