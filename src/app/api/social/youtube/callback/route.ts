import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { exchangeYouTubeCode, getChannelIdFromToken } from "@/lib/youtube"

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl
  const code = searchParams.get("code")
  const state = searchParams.get("state")
  const error = searchParams.get("error")

  if (error || !code || !state) {
    return NextResponse.redirect(`${process.env.NEXTAUTH_URL}/settings?error=youtube_connect`)
  }

  let userId: string
  try {
    const decoded = JSON.parse(Buffer.from(state, "base64url").toString())
    userId = decoded.userId
  } catch {
    return NextResponse.redirect(`${process.env.NEXTAUTH_URL}/settings?error=youtube_connect`)
  }

  const redirectUri = `${process.env.NEXTAUTH_URL}/api/social/youtube/callback`

  try {
    const { accessToken, refreshToken, expiresAt } = await exchangeYouTubeCode(code, redirectUri)
    const channelInfo = await getChannelIdFromToken(accessToken)

    if (!channelInfo) {
      return NextResponse.redirect(`${process.env.NEXTAUTH_URL}/settings?error=youtube_no_channel`)
    }

    await db.socialAccount.upsert({
      where: { userId_platform: { userId, platform: "YOUTUBE" } },
      create: {
        userId,
        platform: "YOUTUBE",
        accessToken,
        refreshToken,
        expiresAt,
        username: channelInfo.username,
        platformId: channelInfo.channelId,
      },
      update: {
        accessToken,
        refreshToken,
        expiresAt,
        username: channelInfo.username,
        platformId: channelInfo.channelId,
      },
    })

    return NextResponse.redirect(`${process.env.NEXTAUTH_URL}/settings?success=youtube_connected`)
  } catch (err) {
    console.error("YouTube callback error:", err)
    return NextResponse.redirect(`${process.env.NEXTAUTH_URL}/settings?error=youtube_connect`)
  }
}
