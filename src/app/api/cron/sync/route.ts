import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { searchChannelVideosByTag } from "@/lib/youtube"
import { getInstagramMedia, filterByHashtag } from "@/lib/instagram"
import { generateVideoContent } from "@/lib/ai"

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get("authorization")
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const playlists = await db.playlist.findMany({
    where: { autoSyncEnabled: true, uniqueTag: { not: null } },
    include: {
      videos: {
        select: { platformId: true, title: true, description: true, order: true },
        orderBy: { order: "asc" },
      },
    },
  })

  let totalAdded = 0

  for (const playlist of playlists) {
    if (!playlist.uniqueTag) continue

    const socialAccounts = await db.socialAccount.findMany({
      where: { userId: playlist.userId },
    })

    const existingPlatformIds = new Set(playlist.videos.map((v) => v.platformId).filter(Boolean))
    let lastOrder = Math.max(-1, ...playlist.videos.map((v) => v.order))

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
              // fall back to original
            }
          }

          await db.video.create({
            data: {
              playlistId: playlist.id,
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
          totalAdded++
        }
      } catch (err) {
        console.error(`YouTube sync error for playlist ${playlist.id}:`, err)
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
              playlistId: playlist.id,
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
          totalAdded++
        }
      } catch (err) {
        console.error(`Instagram sync error for playlist ${playlist.id}:`, err)
      }
    }

    await db.playlist.update({
      where: { id: playlist.id },
      data: { lastSyncedAt: new Date() },
    })
  }

  return NextResponse.json({ ok: true, totalAdded, playlistsChecked: playlists.length })
}
