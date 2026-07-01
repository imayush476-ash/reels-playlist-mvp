const IG_BASE = "https://graph.instagram.com"
const FB_BASE = "https://graph.facebook.com/v19.0"

export interface InstagramMediaItem {
  id: string
  caption: string
  permalink: string
  timestamp: string
  media_type: string
}

export async function getInstagramMedia(accessToken: string): Promise<InstagramMediaItem[]> {
  const params = new URLSearchParams({
    fields: "id,caption,permalink,timestamp,media_type",
    access_token: accessToken,
  })

  const res = await fetch(`${IG_BASE}/me/media?${params}`)
  if (!res.ok) {
    const err = await res.json()
    throw new Error(`Instagram media fetch failed: ${JSON.stringify(err)}`)
  }

  const data = await res.json()
  return (data.data ?? []).filter(
    (item: InstagramMediaItem) => item.media_type === "VIDEO" || item.media_type === "REEL"
  )
}

export function filterByHashtag(items: InstagramMediaItem[], hashtag: string): InstagramMediaItem[] {
  const tag = `#${hashtag.replace(/^#/, "")}`.toLowerCase()
  return items.filter((item) => item.caption?.toLowerCase().includes(tag))
}

export async function getInstagramUser(accessToken: string): Promise<{ id: string; username: string } | null> {
  const params = new URLSearchParams({
    fields: "id,username",
    access_token: accessToken,
  })

  const res = await fetch(`${IG_BASE}/me?${params}`)
  if (!res.ok) return null

  const data = await res.json()
  return { id: data.id, username: data.username }
}

export function buildInstagramOAuthUrl(redirectUri: string, state: string): string {
  const params = new URLSearchParams({
    client_id: process.env.INSTAGRAM_CLIENT_ID!,
    redirect_uri: redirectUri,
    scope: "user_profile,user_media",
    response_type: "code",
    state,
  })
  return `https://api.instagram.com/oauth/authorize?${params}`
}

export async function exchangeInstagramCode(
  code: string,
  redirectUri: string
): Promise<{ accessToken: string; userId: string }> {
  const res = await fetch("https://api.instagram.com/oauth/access_token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.INSTAGRAM_CLIENT_ID!,
      client_secret: process.env.INSTAGRAM_CLIENT_SECRET!,
      grant_type: "authorization_code",
      redirect_uri: redirectUri,
      code,
    }),
  })

  if (!res.ok) {
    const err = await res.json()
    throw new Error(`Instagram code exchange failed: ${JSON.stringify(err)}`)
  }

  const data = await res.json()
  return { accessToken: data.access_token, userId: data.user_id }
}

export async function getLongLivedToken(shortToken: string): Promise<string> {
  const params = new URLSearchParams({
    grant_type: "ig_exchange_token",
    client_secret: process.env.INSTAGRAM_CLIENT_SECRET!,
    access_token: shortToken,
  })

  const res = await fetch(`${IG_BASE}/access_token?${params}`)
  if (!res.ok) return shortToken

  const data = await res.json()
  return data.access_token ?? shortToken
}
