# ReelList — Technical Documentation

## Architecture Overview

ReelList is a full-stack Next.js 14 application using the App Router pattern. All backend logic lives in API Route Handlers within the Next.js app itself (no separate server). The database is PostgreSQL via Supabase. Authentication is handled by NextAuth v5.

```
Browser → Next.js (Vercel) → Prisma → Supabase PostgreSQL
                           → Anthropic API (AI generation)
                           → YouTube Data API v3
                           → Instagram Graph API
```

---

## Tech Stack

| Layer          | Technology                        | Why                                           |
|----------------|-----------------------------------|-----------------------------------------------|
| Framework      | Next.js 14 (App Router)           | Full-stack, file-based routing, free on Vercel |
| Language       | TypeScript                        | Type safety across frontend and backend        |
| Styling        | Tailwind CSS + shadcn/ui          | Fast UI development, composable components     |
| Database       | PostgreSQL (Supabase free tier)   | Relational, hosted, generous free tier         |
| ORM            | Prisma 5                          | Type-safe queries, schema migration            |
| Auth           | NextAuth v5 (Auth.js)             | Google OAuth + email magic link, free          |
| AI             | Anthropic claude-haiku-4-5        | Cheapest capable model for text generation     |
| Drag & Drop    | @dnd-kit                          | Accessible, touch-friendly DnD                |
| Icons          | lucide-react                      | Consistent, tree-shakable icon set             |
| Cron           | Vercel Cron (via vercel.json)     | Free, managed, 2 cron jobs on hobby plan       |
| Email          | Nodemailer (SMTP)                 | Works with any SMTP provider (Gmail, Brevo)    |
| Deployment     | Vercel                            | Zero-config, free tier, global CDN             |

---

## Directory Structure

```
reels-playlist-mvp/
├── prisma/
│   └── schema.prisma           # Database schema (User, Playlist, Video, SocialAccount)
├── src/
│   ├── auth.ts                 # NextAuth v5 config (providers, callbacks, adapter)
│   ├── middleware.ts            # Route protection (redirect unauthenticated users)
│   ├── app/
│   │   ├── layout.tsx          # Root layout (fonts, providers, toaster)
│   │   ├── globals.css         # CSS variables for shadcn/ui theme
│   │   ├── page.tsx            # Landing page (hero, features, CTA)
│   │   ├── (auth)/
│   │   │   └── login/page.tsx  # Sign-in page (Google + email magic link)
│   │   ├── (dashboard)/
│   │   │   ├── layout.tsx      # Dashboard shell (sidebar + main content)
│   │   │   ├── dashboard/page.tsx   # Stats overview + recent playlists
│   │   │   ├── playlists/
│   │   │   │   ├── page.tsx         # All playlists grid
│   │   │   │   ├── new/page.tsx     # Create playlist form
│   │   │   │   └── [id]/page.tsx    # Playlist detail (videos list, DnD, auto-sync)
│   │   │   └── settings/page.tsx    # Connected accounts + profile
│   │   └── api/
│   │       ├── auth/[...nextauth]/route.ts  # NextAuth handler
│   │       ├── playlists/
│   │       │   ├── route.ts          # GET /api/playlists, POST /api/playlists
│   │       │   └── [id]/
│   │       │       ├── route.ts      # GET/PATCH/DELETE /api/playlists/:id
│   │       │       └── videos/route.ts  # GET/POST /api/playlists/:id/videos
│   │       ├── videos/[id]/route.ts  # PATCH/DELETE /api/videos/:id
│   │       ├── social/
│   │       │   ├── youtube/
│   │       │   │   ├── connect/route.ts   # Initiates YouTube OAuth
│   │       │   │   └── callback/route.ts  # YouTube OAuth callback
│   │       │   └── instagram/
│   │       │       ├── connect/route.ts   # Initiates Instagram OAuth
│   │       │       └── callback/route.ts  # Instagram OAuth callback
│   │       ├── social/sync/route.ts   # POST: manual sync for a playlist
│   │       ├── ai/generate/route.ts   # POST: generate title+description via Claude
│   │       └── cron/sync/route.ts    # GET: Vercel Cron — sync all auto-enabled playlists
│   ├── components/
│   │   ├── ui/                 # shadcn/ui primitives (button, card, input, dialog, etc.)
│   │   ├── layout/
│   │   │   ├── Sidebar.tsx     # Dashboard sidebar with nav links
│   │   │   └── UserMenu.tsx    # Avatar dropdown (settings, sign out)
│   │   ├── playlists/
│   │   │   ├── PlaylistCard.tsx    # Grid card: name, count, platforms, date
│   │   │   ├── PlaylistForm.tsx    # Create/edit form: name, desc, tag, auto-sync
│   │   │   ├── VideoCard.tsx       # Single video row: title, links, show-details
│   │   │   ├── VideoList.tsx       # DnD-sortable list of VideoCard items
│   │   │   └── AddVideoDialog.tsx  # Modal: add/edit video with AI generation
│   │   ├── social/
│   │   │   └── ConnectAccountCard.tsx  # Connect/disconnect YouTube or Instagram
│   │   └── providers.tsx       # SessionProvider + Toaster wrapper
│   └── lib/
│       ├── db.ts               # Prisma client singleton
│       ├── youtube.ts          # YouTube Data API v3 fetch helpers
│       ├── instagram.ts        # Instagram Graph API fetch helpers
│       ├── ai.ts               # Anthropic SDK: generateVideoContent()
│       └── utils.ts            # cn() utility, URL extractors, misc helpers
```

---

## Database Schema (Prisma)

### User
Standard NextAuth user. Extended with `playlists` and `socialAccounts` relations.

### Account / Session / VerificationToken
NextAuth-managed tables. Do not modify.

### SocialAccount
```
id           String   (cuid)
userId       String   → User
platform     Platform (YOUTUBE | INSTAGRAM)
accessToken  String   (encrypted at rest via DATABASE_URL SSL)
refreshToken String?
expiresAt    DateTime?
username     String   (display name / handle)
platformId   String   (channel ID or Instagram user ID)
```
Unique on `[userId, platform]` — one connection per platform per user.

### Playlist
```
id              String   (cuid)
userId          String   → User
name            String
description     String?
uniqueTag       String?  (hashtag without #, e.g. "mycooktag")
autoSyncEnabled Boolean  (default false)
```

### Video
```
id           String   (cuid)
playlistId   String   → Playlist (cascade delete)
title        String
description  String?
instagramUrl String?
youtubeUrl   String?
publishedAt  DateTime?
order        Int      (default 0, used for manual sort)
platformId   String?  (original platform video ID for deduplication)
platform     Platform?
aiGenerated  Boolean  (default false)
```

---

## Authentication Flow

### Google Sign-In
1. User clicks "Sign in with Google" → `/api/auth/signin/google`
2. NextAuth redirects to Google OAuth consent screen
3. Google returns code → NextAuth exchanges for tokens
4. NextAuth upserts User + Account rows in DB
5. Session cookie set → redirect to `/dashboard`

### Email Magic Link
1. User enters email → POST `/api/auth/signin/email`
2. NextAuth generates a one-time token, stores in `VerificationToken`
3. Nodemailer sends the magic link email
4. User clicks link → token verified → session created → `/dashboard`

### Route Protection (middleware.ts)
The middleware wraps all dashboard routes. Unauthenticated requests to `/dashboard/**`, `/playlists/**`, `/settings/**` are redirected to `/login`.

---

## YouTube Integration

### Connect YouTube Account
Path: `GET /api/social/youtube/connect`
- Constructs Google OAuth URL with scopes:
  - `https://www.googleapis.com/auth/youtube.readonly`
- Redirects user to Google consent
- Callback: `GET /api/social/youtube/callback`
  - Exchanges code for tokens
  - Calls `youtube.channels.list` to get channel info (username, channelId)
  - Upserts `SocialAccount` row for YOUTUBE platform

### Search Videos by Hashtag
`GET https://www.googleapis.com/youtube/v3/search`
Params:
- `q=#<hashtag>` — searches titles and descriptions
- `type=video`
- `videoDuration=short` — filters for Shorts-length videos
- `channelId=<channelId>` — scoped to user's own channel
- `key=<YOUTUBE_API_KEY>` — uses API key (no OAuth needed for channel search)

Quota cost: 100 units per search call. Free tier: 10,000 units/day.

### Get Video Details
`GET /v3/videos?part=snippet&id=<videoId>&key=<key>`
Returns: title, description, publishedAt, thumbnails.

### YouTube Shorts URL format
`https://www.youtube.com/shorts/<videoId>`

---

## Instagram Integration

### Connect Instagram Account
Path: `GET /api/social/instagram/connect`
- Constructs Facebook OAuth URL with scopes:
  - `instagram_basic` — read own media
  - `pages_show_list` — required for Graph API
- Callback: `GET /api/social/instagram/callback`
  - Exchanges code for short-lived token
  - Exchanges for long-lived token (60-day expiry)
  - Calls Graph API to get Instagram username + IG user ID
  - Upserts `SocialAccount` row for INSTAGRAM platform

**Requirements for Instagram API:**
- User must have an Instagram Business or Creator account
- Account must be connected to a Facebook Page
- App must be approved for `instagram_basic` permission (or in Development mode for testing)

### Fetch User Media
`GET https://graph.instagram.com/me/media?fields=id,caption,media_url,permalink,timestamp,media_type`
- `media_type=VIDEO` — filter for videos/reels
- Filter captions for `#<uniqueTag>` client-side

### Instagram Reels URL format
`https://www.instagram.com/reel/<shortcode>/`

---

## AI Generation Pipeline

File: `src/lib/ai.ts`

```typescript
generateVideoContent(
  existingVideos: { title: string; description?: string | null }[],
  platform: "youtube" | "instagram"
): Promise<{ title: string; description: string }>
```

1. Takes last 10 videos from the playlist as context
2. Formats them as a numbered list
3. Sends to Claude (claude-haiku-4-5) via Anthropic SDK
4. Parses JSON response `{ "title": "...", "description": "..." }`
5. Returns the generated content

**Cost estimate**: claude-haiku-4-5 at ~$0.00025/1K input tokens. Each call ~2K tokens ≈ $0.0005 per generation. Very cheap.

---

## Cron Job: Auto-Sync

File: `src/app/api/cron/sync/route.ts`

Schedule: every 6 hours (`0 */6 * * *` in vercel.json)

Flow:
1. Vercel calls `GET /api/cron/sync` with `Authorization: Bearer <CRON_SECRET>`
2. Query all playlists where `autoSyncEnabled = true` and `uniqueTag != null`
3. For each playlist, fetch the user's connected YouTube/Instagram accounts
4. For YouTube: search user's channel for `#<uniqueTag>` videos
5. For Instagram: fetch recent media, filter by `#<uniqueTag>` in caption
6. Deduplicate against existing videos by `platformId`
7. For each new video: call AI generation → save to DB
8. Log sync results

---

## API Route Reference

| Method | Path                              | Auth | Description                          |
|--------|-----------------------------------|------|--------------------------------------|
| GET    | /api/playlists                    | ✅   | List user's playlists                |
| POST   | /api/playlists                    | ✅   | Create playlist                      |
| GET    | /api/playlists/:id                | ✅   | Get playlist + videos                |
| PATCH  | /api/playlists/:id                | ✅   | Update playlist (name, tag, toggle)  |
| DELETE | /api/playlists/:id                | ✅   | Delete playlist + all videos         |
| GET    | /api/playlists/:id/videos         | ✅   | List videos (sorted)                 |
| POST   | /api/playlists/:id/videos         | ✅   | Add video to playlist                |
| PATCH  | /api/videos/:id                   | ✅   | Update video (title, desc, order)    |
| DELETE | /api/videos/:id                   | ✅   | Remove video from playlist           |
| GET    | /api/social/youtube/connect       | ✅   | Start YouTube OAuth                  |
| GET    | /api/social/youtube/callback      | ✅   | YouTube OAuth callback               |
| GET    | /api/social/instagram/connect     | ✅   | Start Instagram OAuth                |
| GET    | /api/social/instagram/callback    | ✅   | Instagram OAuth callback             |
| POST   | /api/social/sync                  | ✅   | Manual sync for a playlist           |
| POST   | /api/ai/generate                  | ✅   | Generate AI title + description      |
| GET    | /api/cron/sync                    | 🔑   | Cron: sync all auto-enabled playlists|

Auth legend: ✅ = session required, 🔑 = CRON_SECRET bearer token

---

## Component Contracts

### VideoCard
```tsx
<VideoCard
  video={Video}
  onEdit={(id) => void}
  onDelete={(id) => void}
  sortable={boolean}   // enables DnD handle
/>
```

### AddVideoDialog
```tsx
<AddVideoDialog
  playlistId={string}
  existingVideos={Video[]}  // for AI context
  video={Video | null}      // null = create, Video = edit
  onSave={() => void}
  onClose={() => void}
/>
```
Internally calls `POST /api/ai/generate` before surfacing the suggestion to the user.

### ConnectAccountCard
```tsx
<ConnectAccountCard
  platform="youtube" | "instagram"
  account={SocialAccount | null}
  onDisconnect={() => void}
/>
```

---

## Deployment Checklist

1. **Supabase**: Create project → get `DATABASE_URL` (connection pooler) + `DIRECT_URL`
2. **Google Cloud Console**: Create OAuth 2.0 credentials, add `NEXTAUTH_URL/api/auth/callback/google` and `NEXTAUTH_URL/api/social/youtube/callback` as authorized redirect URIs
3. **Meta Developer Portal**: Create app, add Instagram product, get `INSTAGRAM_CLIENT_ID` + `INSTAGRAM_CLIENT_SECRET`, add callback URL `NEXTAUTH_URL/api/social/instagram/callback`
4. **YouTube Data API**: Enable in Google Cloud Console, create API key
5. **Anthropic Console**: Get API key
6. **SMTP**: Use Gmail (with App Password) or free Brevo SMTP
7. **Vercel**: Import repo, add all env vars, deploy
8. **Post-deploy**: Run `prisma db push` (Supabase) or use Vercel integration
