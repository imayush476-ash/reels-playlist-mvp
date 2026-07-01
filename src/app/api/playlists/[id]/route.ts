import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/auth"
import { db } from "@/lib/db"

async function getOwnedPlaylist(playlistId: string, userId: string) {
  return db.playlist.findFirst({
    where: { id: playlistId, userId },
  })
}

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const playlist = await db.playlist.findFirst({
    where: { id: params.id, userId: session.user.id },
    include: {
      videos: { orderBy: [{ order: "asc" }, { publishedAt: "desc" }] },
    },
  })

  if (!playlist) return NextResponse.json({ error: "Not found" }, { status: 404 })
  return NextResponse.json(playlist)
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const playlist = await getOwnedPlaylist(params.id, session.user.id)
  if (!playlist) return NextResponse.json({ error: "Not found" }, { status: 404 })

  const body = await req.json()
  const { name, description, uniqueTag, autoSyncEnabled } = body

  const updated = await db.playlist.update({
    where: { id: params.id },
    data: {
      ...(name !== undefined && { name: name.trim() }),
      ...(description !== undefined && { description: description?.trim() || null }),
      ...(uniqueTag !== undefined && { uniqueTag: uniqueTag?.trim().replace(/^#/, "") || null }),
      ...(autoSyncEnabled !== undefined && { autoSyncEnabled }),
    },
  })

  return NextResponse.json(updated)
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const playlist = await getOwnedPlaylist(params.id, session.user.id)
  if (!playlist) return NextResponse.json({ error: "Not found" }, { status: 404 })

  await db.playlist.delete({ where: { id: params.id } })
  return NextResponse.json({ success: true })
}
