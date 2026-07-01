# ReelList — Reels & Shorts Playlist Manager

Manage your Instagram Reels and YouTube Shorts in smart playlists with auto-sync via hashtag tracking and AI-generated titles/descriptions.

---

## Features at a Glance

- Sign in with Google or email magic link
- Connect your YouTube and Instagram accounts
- Create playlists with optional hashtag tracking
- Auto-discover new videos when you upload with your tag
- AI generates titles & descriptions in your content style
- Manual drag-and-drop video sorting
- Clean, responsive UI

---

## Getting the App Running Locally

### Prerequisites

- Node.js 18+
- npm or yarn
- A Supabase account (free) → [supabase.com](https://supabase.com)
- A Google Cloud account (free) → [console.cloud.google.com](https://console.cloud.google.com)
- An Anthropic API account → [console.anthropic.com](https://console.anthropic.com)

---

### Step 1 — Clone and Install

```bash
git clone https://github.com/your-username/reels-playlist-mvp.git
cd reels-playlist-mvp
npm install
```

---

### Step 2 — Set Up Supabase (Database)

1. Go to [supabase.com](https://supabase.com) and create a free project.
2. In your project dashboard: **Settings → Database → Connection string**
3. Copy the **Connection pooling (Transaction mode)** string — this is your `DATABASE_URL`.
4. Copy the **Direct connection** string — this is your `DIRECT_URL`.

---

### Step 3 — Set Up Google OAuth

1. Go to [Google Cloud Console](https://console.cloud.google.com) → APIs & Services → Credentials.
2. Create an **OAuth 2.0 Client ID** (Web application type).
3. Add authorized redirect URIs:
   - `http://localhost:3000/api/auth/callback/google` (local)
   - `https://your-app.vercel.app/api/auth/callback/google` (production)
   - `http://localhost:3000/api/social/youtube/callback` (local)
   - `https://your-app.vercel.app/api/social/youtube/callback` (production)
4. Save the **Client ID** and **Client Secret**.
5. Enable the **YouTube Data API v3** and create an **API Key** (no restrictions for dev, restrict to your domain for production).

---

### Step 4 — Set Up Instagram / Meta (Optional)

> Skip this for local dev. Instagram integration requires a Business/Creator account and Facebook App Review for production.

1. Go to [Meta Developer Portal](https://developers.facebook.com) → Create App.
2. Add the **Instagram** product to your app.
3. Add redirect URI: `http://localhost:3000/api/social/instagram/callback`
4. Note your **App ID** and **App Secret**.

---

### Step 5 — Set Up Email (for Magic Link login)

Option A — **Gmail App Password** (free):
1. Enable 2-factor on your Google account.
2. Go to [Google Account Security](https://myaccount.google.com/security) → App Passwords.
3. Create one for "Mail". This is your password.
4. `EMAIL_SERVER=smtp://your@gmail.com:app-password@smtp.gmail.com:587`

Option B — **Brevo** (free, 300 emails/day):
1. Sign up at [brevo.com](https://www.brevo.com) (free plan).
2. Get SMTP credentials from Settings → SMTP & API.

---

### Step 6 — Configure Environment Variables

```bash
cp .env.example .env.local
```

Edit `.env.local` and fill in all values:

```env
# Database (Supabase)
DATABASE_URL="postgresql://postgres.xxxx:password@aws-0-region.pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres.xxxx:password@aws-0-region.pooler.supabase.com:5432/postgres"

# NextAuth
NEXTAUTH_SECRET="run: openssl rand -base64 32"
NEXTAUTH_URL="http://localhost:3000"

# Google OAuth (for login + YouTube)
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

# YouTube Data API
YOUTUBE_API_KEY="your-youtube-api-key"
YOUTUBE_CLIENT_ID="your-google-client-id"       # same as GOOGLE_CLIENT_ID
YOUTUBE_CLIENT_SECRET="your-google-client-secret"  # same as GOOGLE_CLIENT_SECRET

# Instagram (optional for local dev)
INSTAGRAM_CLIENT_ID="your-meta-app-id"
INSTAGRAM_CLIENT_SECRET="your-meta-app-secret"

# Anthropic AI
ANTHROPIC_API_KEY="sk-ant-..."

# Email
EMAIL_SERVER="smtp://user:password@smtp.host:587"
EMAIL_FROM="ReelList <noreply@yourdomain.com>"

# Cron security (generate a random string)
CRON_SECRET="your-random-secret"
```

---

### Step 7 — Set Up the Database

```bash
npm run db:push
```

This pushes the Prisma schema to your Supabase database (creates all tables).

---

### Step 8 — Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Deploying to Vercel (Free)

### Step 1 — Push to GitHub

```bash
git add .
git commit -m "initial setup"
git push origin main
```

### Step 2 — Import to Vercel

1. Go to [vercel.com](https://vercel.com) and sign in.
2. Click **Add New → Project** → Import your GitHub repo.
3. Framework preset: **Next.js** (auto-detected).

### Step 3 — Add Environment Variables

In the Vercel project settings → Environment Variables, add all variables from your `.env.local` file (change `NEXTAUTH_URL` to your Vercel deployment URL).

### Step 4 — Deploy

Click **Deploy**. Vercel will build and deploy automatically. Future pushes to `main` trigger automatic redeployments.

### Step 5 — Set Up Database Schema in Production

After first deploy, run:

```bash
npx prisma db push
```

Or set up the [Supabase Vercel Integration](https://vercel.com/integrations/supabase) for automatic database management.

### Step 6 — Update OAuth Redirect URIs

Add your production Vercel URL to:
- Google Cloud Console → OAuth 2.0 → Authorized redirect URIs
- Meta Developer Portal → Instagram → Valid OAuth Redirect URIs

---

## Cost Breakdown (all free tiers)

| Service          | Free Tier Limit                    |
|------------------|------------------------------------|
| Vercel           | Unlimited deployments, 100GB bandwidth/mo |
| Supabase         | 500 MB DB, 2 GB transfer/mo        |
| YouTube API      | 10,000 units/day (≈ 100 searches)  |
| Anthropic (haiku)| ~$0.0005 per AI generation         |
| Google OAuth     | Unlimited                           |
| Nodemailer/Gmail | Gmail: 500 emails/day              |

The app is **effectively free** for personal use and small-scale SaaS.

---

## Development Commands

```bash
npm run dev          # Start dev server at localhost:3000
npm run build        # Production build
npm run lint         # Lint with ESLint
npm run db:push      # Push schema changes to database
npm run db:migrate   # Create and apply migration (production workflow)
npm run db:studio    # Open Prisma Studio (GUI for your DB)
```

---

## Project Structure

See [`tech-doc.md`](./tech-doc.md) for detailed technical documentation including API reference, database schema, and component contracts.
