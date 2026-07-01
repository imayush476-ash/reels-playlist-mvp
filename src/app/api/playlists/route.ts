import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/auth"
import { db } from "@/lib/db"

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const playlists = await db.playlist.findMany({
    where: { userId: session.user.id },
    include: { _count: { select: { videos: true } } },
    orderBy: { updatedAt: "desc" },
  })

  return NextResponse.json(playlists)
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await req.json()
  const { name, description, uniqueTag } = body

  if (!name?.trim()) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 })
  }

  const playlist = await db.playlist.create({
    data: {
      userId: session.user.id,
      name: name.trim(),
      description: description?.trim() || null,
      uniqueTag: uniqueTag?.trim().replace(/^#/, "") || null,
    },
  })

  return NextResponse.json(playlist, { status: 201 })
}
