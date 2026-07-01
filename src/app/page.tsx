import Link from "next/link"
import { ArrowRight, Hash, ListVideo, RefreshCw, Sparkles, Zap } from "lucide-react"
import { Button } from "@/components/ui/button"
import { YouTubeIcon, InstagramIcon } from "@/components/social/PlatformIcons"

const features = [
  {
    icon: ListVideo,
    title: "Smart Playlists",
    description: "Organize your Reels and Shorts into curated playlists with names and descriptions.",
    color: "text-violet-600",
    bg: "bg-violet-50",
  },
  {
    icon: Hash,
    title: "Hashtag Tracking",
    description: "Set a unique hashtag per playlist. We auto-add every new video you upload with that tag.",
    color: "text-indigo-600",
    bg: "bg-indigo-50",
  },
  {
    icon: Sparkles,
    title: "AI-Generated Content",
    description: "Claude analyzes your style and generates matching titles and descriptions for new videos.",
    color: "text-pink-600",
    bg: "bg-pink-50",
  },
  {
    icon: RefreshCw,
    title: "Auto-Sync Every 6h",
    description: "Vercel Cron jobs check your YouTube and Instagram for new tagged videos automatically.",
    color: "text-blue-600",
    bg: "bg-blue-50",
  },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-violet-50/30">
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-violet-600 fill-violet-600" />
            <span className="font-bold text-lg">ReelList</span>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/login">Sign in</Link>
            </Button>
            <Button size="sm" asChild className="bg-violet-600 hover:bg-violet-700">
              <Link href="/login">Get started free</Link>
            </Button>
          </div>
        </div>
      </header>

      <main>
        <section className="max-w-6xl mx-auto px-6 pt-24 pb-20 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border bg-white px-4 py-1.5 text-sm text-muted-foreground mb-8 shadow-sm">
            <Sparkles className="h-3.5 w-3.5 text-violet-500" />
            AI-powered content management for creators
          </div>

          <h1 className="text-5xl sm:text-6xl font-bold tracking-tight leading-tight mb-6">
            Your Reels & Shorts,
            <br />
            <span className="text-gradient">perfectly organized</span>
          </h1>

          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            Create smart playlists for your Instagram Reels and YouTube Shorts. Set a hashtag, and we&apos;ll
            auto-discover new videos and generate titles in your unique style using AI.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button size="lg" asChild className="bg-violet-600 hover:bg-violet-700 text-base px-8">
              <Link href="/login">
                Start for free <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="flex items-center justify-center gap-6 mt-8">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <YouTubeIcon className="h-5 w-5" />
              YouTube Shorts
            </div>
            <div className="h-4 w-px bg-border" />
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <InstagramIcon className="h-5 w-5" />
              Instagram Reels
            </div>
            <div className="h-4 w-px bg-border" />
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Sparkles className="h-4 w-4 text-violet-500" />
              Claude AI
            </div>
          </div>
        </section>

        <section className="bg-white border-y py-20">
          <div className="max-w-6xl mx-auto px-6">
            <div className="text-center mb-14">
              <h2 className="text-3xl font-bold mb-3">Everything you need to manage your content</h2>
              <p className="text-muted-foreground max-w-xl mx-auto">
                Built for creators who post regularly and want to stay organized without the manual work.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {features.map((feature) => (
                <div key={feature.title} className="rounded-xl p-5 border hover:border-violet-200 transition-colors hover:shadow-sm">
                  <div className={`h-10 w-10 rounded-lg ${feature.bg} flex items-center justify-center mb-4`}>
                    <feature.icon className={`h-5 w-5 ${feature.color}`} />
                  </div>
                  <h3 className="font-semibold mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="max-w-6xl mx-auto px-6 py-20">
          <div className="rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 p-12 text-center text-white">
            <h2 className="text-3xl font-bold mb-3">Ready to organize your content?</h2>
            <p className="text-violet-200 mb-8 max-w-md mx-auto">
              Sign in with Google or your email. Connect your accounts and create your first playlist in minutes.
            </p>
            <Button size="lg" variant="secondary" asChild className="bg-white text-violet-700 hover:bg-violet-50">
              <Link href="/login">
                Get started — it&apos;s free <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-t py-8 text-center text-sm text-muted-foreground">
        <p>Built with Next.js, Supabase, and Claude AI — free to deploy on Vercel.</p>
      </footer>
    </div>
  )
}
