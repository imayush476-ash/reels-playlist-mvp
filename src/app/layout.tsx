import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { Providers } from "@/components/providers"

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" })

export const metadata: Metadata = {
  title: "ReelList — Reels & Shorts Playlist Manager",
  description:
    "Manage your Instagram Reels and YouTube Shorts in smart playlists with AI-powered titles and auto-sync via hashtag tracking.",
  keywords: ["instagram reels", "youtube shorts", "playlist manager", "content creator", "social media"],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans min-h-screen`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
