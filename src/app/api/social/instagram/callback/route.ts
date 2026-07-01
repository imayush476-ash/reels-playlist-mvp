import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { exchangeInstagramCode, getLongLivedToken, getInstagramUser } from "@/lib/instagram"

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl
  const code = searchParams.get("code")
  const state = searchParams.get("state")
  const error = searchParams.get("error")

  if (error || !code || !state) {
    return NextResponse.redirect(`${process.env.NEXTAUTH_URL}/settings?error=instagram_connect`)
  }

  let userId: string
  try {
    const decoded = JSON.parse(Buffer.from(state, "base64url").toString())
    userId = decoded.userId
  } catch {
    return NextResponse.redirect(`${process.env.NEXTAUTH_URL}/settings?error=instagram_connect`)
  }

  const redirectUri = `${process.env.NEXTAUTH_URL}/api/social/instagram/callback`

  try {
    const { accessToken: shortToken } = await exchangeInstagramCode(code, redirectUri)
    const longToken = await getLongLivedToken(shortToken)
    const igUser = await getInstagramUser(longToken)

    if (!igUser) {
      return NextResponse.redirect(`${process.env.NEXTAUTH_URL}/settings?error=instagram_no_user`)
    }

    const expiresAt = new Date(Date.now() + 60 * 24 * 60 * 60 * 1000) // 60 days

    await db.socialAccount.upsert({
      where: { userId_platform: { userId, platform: "INSTAGRAM" } },
      create: {
        userId,
        platform: "INSTAGRAM",
        accessToken: longToken,
        expiresAt,
        username: igUser.username,
        platformId: igUser.id,
      },
      update: {
        accessToken: longToken,
        expiresAt,
        username: igUser.username,
        platformId: igUser.id,
      },
    })

    return NextResponse.redirect(`${process.env.NEXTAUTH_URL}/settings?success=instagram_connected`)
  } catch (err) {
    console.error("Instagram callback error:", err)
    return NextResponse.redirect(`${process.env.NEXTAUTH_URL}/settings?error=instagram_connect`)
  }
}
