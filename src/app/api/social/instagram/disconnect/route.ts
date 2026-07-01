import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { db } from "@/lib/db"

export async function DELETE() {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  await db.socialAccount.deleteMany({
    where: { userId: session.user.id, platform: "INSTAGRAM" },
  })

  return NextResponse.json({ success: true })
}
