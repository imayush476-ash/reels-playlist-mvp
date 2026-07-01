import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { buildInstagramOAuthUrl } from "@/lib/instagram"

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const redirectUri = `${process.env.NEXTAUTH_URL}/api/social/instagram/callback`
  const state = Buffer.from(JSON.stringify({ userId: session.user.id })).toString("base64url")
  const url = buildInstagramOAuthUrl(redirectUri, state)

  return NextResponse.redirect(url)
}
