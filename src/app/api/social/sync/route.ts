import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/auth"
import { db } from "@/lib/db"
import { searchChannelVideosByTag } from "@/lib/youtube"
import { getInstagramMedia, filterByHashtag } from "@/lib/instagram"
import { generateVideoContent } from "@/lib/ai"

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { playlistId } = await req.json()
  if (!playlistId) return NextResponse.json({ error: "playlistId required" }, { status: 400 })

  const playlist = await db.playlist.findFirst({
    where: { id: playlistId, userId: session.user.id },
    include: {
      videos: { select: { platformId: true, title: true, description: true } },
    },
  })

  if (!playlist) return NextResponse.json({ error: "Not found" }, { status: 404 })
  if (!playlist.uniqueTag) return NextResponse.json({ error: "No tag configured" }, { status: 400 })

  const existingPlatformIds = new Set(playlist.videos.map((v) => v.platformId).filter(Boolean))
  const added: string[] = []
  let lastOrder = await db.video
    .findFirst({ where: { playlistId }, orderBy: { order: "desc" } })
    .then((v) => v?.order ?? -1)

  const socialAccounts = await db.socialAccount.findMany({
    where: { userId: session.user.id },
  })

  const ytAccount = socialAccounts.find((a) => a.platform === "YOUTUBE")
  const igAccount = socialAccounts.find((a) => a.platform === "INSTAGRAM")

  if (ytAccount) {
    try {
      const ytVideos = await searchChannelVideosByTag(
        ytAccount.platformId,
        playlist.uniqueTag,
        process.env.YOUTUBE_API_KEY!
      )

      for (const video of ytVideos) {
        if (existingPlatformIds.has(video.id)) continue

        let title = video.title
        let description = video.description

        if (playlist.videos.length > 0) {
          try {
            const generated = await generateVideoContent(playlist.videos, "youtube")
            title = generated.title
            description = generated.description
          } catch {
            // fall back to original title/description
          }
        }

        await db.video.create({
          data: {
            playlistId,
            title,
            description: description || null,
            youtubeUrl: video.shortsUrl,
            publishedAt: new Date(video.publishedAt),
            order: ++lastOrder,
            platformId: video.id,
            platform: "YOUTUBE",
            aiGenerated: true,
          },
        })
        existingPlatformIds.add(video.id)
        added.push(video.id)
      }
    } catch (err) {
      console.error("YouTube sync error:", err)
    }
  }

  if (igAccount) {
    try {
      const allMedia = await getInstagramMedia(igAccount.accessToken)
      const tagged = filterByHashtag(allMedia, playlist.uniqueTag)

      for (const media of tagged) {
        if (existingPlatformIds.has(media.id)) continue

        let title = media.caption?.split("\n")[0]?.slice(0, 100) || "New Reel"
        let description = media.caption?.slice(0, 300) || undefined

        if (playlist.videos.length > 0) {
          try {
            const generated = await generateVideoContent(playlist.videos, "instagram")
            title = generated.title
            description = generated.description
          } catch {
            // fall back
          }
        }

        await db.video.create({
          data: {
            playlistId,
            title,
            description: description || null,
            instagramUrl: media.permalink,
            publishedAt: new Date(media.timestamp),
            order: ++lastOrder,
            platformId: media.id,
            platform: "INSTAGRAM",
            aiGenerated: true,
          },
        })
        existingPlatformIds.add(media.id)
        added.push(media.id)
      }
    } catch (err) {
      console.error("Instagram sync error:", err)
    }
  }

  await db.playlist.update({
    where: { id: playlistId },
    data: { lastSyncedAt: new Date() },
  })

  return NextResponse.json({ added: added.length, ids: added })
}
