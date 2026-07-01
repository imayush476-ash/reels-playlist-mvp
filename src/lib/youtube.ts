const YT_BASE = "https://www.googleapis.com/youtube/v3"

export interface YouTubeVideoItem {
  id: string
  title: string
  description: string
  publishedAt: string
  shortsUrl: string
}

export async function searchChannelVideosByTag(
  channelId: string,
  hashtag: string,
  apiKey: string
): Promise<YouTubeVideoItem[]> {
  const params = new URLSearchParams({
    part: "snippet",
    channelId,
    q: `#${hashtag}`,
    type: "video",
    videoDuration: "short",
    maxResults: "50",
    order: "date",
    key: apiKey,
  })

  const res = await fetch(`${YT_BASE}/search?${params}`)
  if (!res.ok) {
    const err = await res.json()
    throw new Error(`YouTube search failed: ${JSON.stringify(err)}`)
  }

  const data = await res.json()
  const items: YouTubeVideoItem[] = []

  for (const item of data.items ?? []) {
    const videoId = item.id?.videoId
    if (!videoId) continue
    items.push({
      id: videoId,
      title: item.snippet.title,
      description: item.snippet.description,
      publishedAt: item.snippet.publishedAt,
      shortsUrl: `https://www.youtube.com/shorts/${videoId}`,
    })
  }

  return items
}

export async function getChannelIdFromToken(accessToken: string): Promise<{ channelId: string; username: string } | null> {
  const res = await fetch(
    `${YT_BASE}/channels?part=snippet&mine=true`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  )
  if (!res.ok) return null

  const data = await res.json()
  const channel = data.items?.[0]
  if (!channel) return null

  return {
    channelId: channel.id,
    username: channel.snippet.title,
  }
}

export function buildYouTubeOAuthUrl(redirectUri: string, state: string): string {
  const params = new URLSearchParams({
    client_id: process.env.YOUTUBE_CLIENT_ID!,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "https://www.googleapis.com/auth/youtube.readonly",
    access_type: "offline",
    prompt: "consent",
    state,
  })
  return `https://accounts.google.com/o/oauth2/v2/auth?${params}`
}

export async function exchangeYouTubeCode(
  code: string,
  redirectUri: string
): Promise<{ accessToken: string; refreshToken: string | null; expiresAt: Date | null }> {
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: process.env.YOUTUBE_CLIENT_ID!,
      client_secret: process.env.YOUTUBE_CLIENT_SECRET!,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
    }),
  })

  if (!res.ok) {
    const err = await res.json()
    throw new Error(`YouTube token exchange failed: ${JSON.stringify(err)}`)
  }

  const data = await res.json()
  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token ?? null,
    expiresAt: data.expires_in ? new Date(Date.now() + data.expires_in * 1000) : null,
  }
}

export async function refreshYouTubeToken(refreshToken: string): Promise<string | null> {
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      refresh_token: refreshToken,
      client_id: process.env.YOUTUBE_CLIENT_ID!,
      client_secret: process.env.YOUTUBE_CLIENT_SECRET!,
      grant_type: "refresh_token",
    }),
  })

  if (!res.ok) return null
  const data = await res.json()
  return data.access_token ?? null
}
