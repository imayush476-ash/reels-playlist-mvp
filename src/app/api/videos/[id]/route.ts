import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/auth"
import { db } from "@/lib/db"

async function getOwnedVideo(videoId: string, userId: string) {
  return db.video.findFirst({
    where: { id: videoId, playlist: { userId } },
    include: { playlist: true },
  })
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const video = await getOwnedVideo(params.id, session.user.id)
  if (!video) return NextResponse.json({ error: "Not found" }, { status: 404 })

  const body = await req.json()
  const { title, description, instagramUrl, youtubeUrl, order } = body

  const updated = await db.video.update({
    where: { id: params.id },
    data: {
      ...(title !== undefined && { title: title.trim() }),
      ...(description !== undefined && { description: description?.trim() || null }),
      ...(instagramUrl !== undefined && { instagramUrl: instagramUrl?.trim() || null }),
      ...(youtubeUrl !== undefined && { youtubeUrl: youtubeUrl?.trim() || null }),
      ...(order !== undefined && { order }),
    },
  })

  return NextResponse.json(updated)
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const video = await getOwnedVideo(params.id, session.user.id)
  if (!video) return NextResponse.json({ error: "Not found" }, { status: 404 })

  await db.video.delete({ where: { id: params.id } })
  return NextResponse.json({ success: true })
}
