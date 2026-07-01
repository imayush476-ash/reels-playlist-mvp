# ReelList — App Description & Feature Reference

## What is ReelList?

ReelList is a SaaS platform that lets content creators manage their Instagram Reels and YouTube Shorts in curated playlists. Users connect their social accounts, create named playlists, and let the app auto-discover new videos via hashtag tracking—with AI-generated titles and descriptions powered by their own past content style.

---

## Core Features

### 1. Authentication
- Sign in with **Google OAuth** (one click)
- Sign in with **Email magic link** (passwordless, sent via Nodemailer/SMTP)
- Session managed via NextAuth v5 with database sessions (Prisma adapter)

### 2. Social Account Connections
- **Connect YouTube**: OAuth 2.0 with `youtube.readonly` scope. Stores access token + refresh token in `SocialAccount` table. Enables reading the user's own channel videos.
- **Connect Instagram**: Meta/Facebook OAuth with `instagram_basic` and `pages_show_list` scopes. Requires a Business or Creator Instagram account. Stores tokens in `SocialAccount` table.
- Users can disconnect accounts at any time from Settings.

### 3. Playlists
- Create a playlist with:
  - **Name** (required)
  - **Description** (optional)
  - **Unique Tag / Hashtag** (optional) — used for auto-sync (e.g., `mycooktag`, without `#`)
- Playlists belong to the authenticated user.
- Playlists page shows a card grid with name, video count, connected platforms, and creation date.

### 4. Videos in a Playlist
Each video record in a playlist contains:
- **Title** (required)
- **Description** (optional)
- **Instagram Reels URL** (optional, at least one of Instagram or YouTube required)
- **YouTube Shorts URL** (optional, at least one required)
- **Published date** (for sorting)
- **Order** (integer, for manual sorting)
- **Platform** (where it originated if auto-added)
- **AI Generated** flag (true if title/description were AI-generated)

#### Video card UI design (per video in list):
```
┌───────────────────────────────────────────────────────┐
│ ≡  Video Title                                        │
│    [🔵 Instagram] [🔴 YouTube Shorts]                 │
│    ─────────────────────────────────────────────────  │
│    [▼ Show Details]                       [⋮ Menu]   │
└───────────────────────────────────────────────────────┘
```
- Drag handle (`≡`) on the left for manual reordering
- Platform link chips with branded logos (Instagram gradient, YouTube red)
- Collapsible description via "Show Details" button
- Context menu for Edit / Delete

### 5. Video Sorting
- **Default**: sorted by `publishedAt` (newest first)
- **Manual**: drag-and-drop reordering using `@dnd-kit`. Saves updated `order` values to the database.
- Sort toggle in the playlist header UI.

### 6. Auto-Sync (Tag Tracking)
When a playlist has a `uniqueTag` set, a toggle appears in the playlist view:
- **Auto-sync ON**: Every 6 hours (Vercel Cron), the system:
  1. Searches the user's YouTube channel for videos with `#<uniqueTag>` in title or description
  2. Searches the user's Instagram media for posts with `#<uniqueTag>` in captions
  3. Adds newly discovered videos to the playlist (deduplicates by URL / platform ID)
  4. Generates AI title + description for each new video using the AI pipeline

- **Initial load**: When a user first enables auto-sync on a new playlist and enters a tag, the app does an immediate full pull of all existing videos with that tag from connected platforms.

### 7. AI Title & Description Generation
When adding a video or on auto-sync, the AI pipeline:
1. Fetches the last 10 video titles and descriptions from the same playlist
2. Sends them as context to Claude (claude-haiku-4-5 model for cost efficiency)
3. Asks Claude to generate a new title (≤ 100 chars) and description (≤ 300 chars) matching the creator's style and tone
4. Returns `{ title, description }` as JSON

Users can:
- Accept the AI suggestion as-is
- Manually edit before saving
- Reject it and type their own

### 8. Settings Page
- View & manage connected social accounts (YouTube, Instagram)
- One-click OAuth connect buttons
- Disconnect account option
- Profile info (name, email, avatar from Google)

---

## User Flow

```
Landing Page → Sign In (Google / Email)
                    ↓
              Dashboard (stats + recent playlists)
                    ↓
         Create Playlist (name, desc, tag)
                    ↓
      Playlist Detail (add videos manually OR enable auto-sync)
                    ↓
   [If auto-sync] Connect YouTube/Instagram → tag scan → AI generation
                    ↓
         View / Reorder / Edit Videos in Playlist
```

---

## Data Model Summary

| Entity         | Key Fields                                                                 |
|----------------|----------------------------------------------------------------------------|
| User           | id, name, email, image                                                    |
| SocialAccount  | userId, platform (YOUTUBE/INSTAGRAM), accessToken, username               |
| Playlist       | userId, name, description, uniqueTag, autoSyncEnabled                     |
| Video          | playlistId, title, description, instagramUrl, youtubeUrl, publishedAt, order, aiGenerated |

---

## Environment Variables Required

```
DATABASE_URL=           # Supabase PostgreSQL connection string (pooled)
DIRECT_URL=             # Supabase PostgreSQL direct connection string
NEXTAUTH_SECRET=        # Random secret for NextAuth
NEXTAUTH_URL=           # Full app URL (e.g. https://your-app.vercel.app)
GOOGLE_CLIENT_ID=       # Google OAuth App client ID
GOOGLE_CLIENT_SECRET=   # Google OAuth App client secret
YOUTUBE_API_KEY=        # YouTube Data API v3 key (for public searches)
YOUTUBE_CLIENT_ID=      # Google OAuth client ID (can reuse GOOGLE_CLIENT_ID)
YOUTUBE_CLIENT_SECRET=  # Google OAuth client secret
INSTAGRAM_CLIENT_ID=    # Meta App client ID
INSTAGRAM_CLIENT_SECRET=# Meta App client secret
ANTHROPIC_API_KEY=      # Anthropic API key for Claude AI
EMAIL_SERVER=           # SMTP connection string (e.g. smtp://user:pass@smtp.host:587)
EMAIL_FROM=             # Sender email address
CRON_SECRET=            # Secret to protect the /api/cron/sync endpoint
```

---

## Deployment

- **Platform**: Vercel (free hobby tier supports all features including Cron jobs)
- **Database**: Supabase (free tier: 500 MB storage, 2 GB transfer)
- **AI**: Anthropic Claude API (pay-per-token, extremely cheap at haiku model rates)
- **Auth**: NextAuth v5 (free, self-hosted)
- **Social APIs**: YouTube Data API v3 (free: 10,000 units/day quota), Instagram Graph API (free with approved app)
