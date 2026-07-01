import Anthropic from "@anthropic-ai/sdk"

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

interface VideoContext {
  title: string
  description?: string | null
}

export async function generateVideoContent(
  existingVideos: VideoContext[],
  platform: "youtube" | "instagram"
): Promise<{ title: string; description: string }> {
  const context = existingVideos
    .slice(-10)
    .map((v, i) => `${i + 1}. Title: "${v.title}"${v.description ? `\n   Description: "${v.description}"` : ""}`)
    .join("\n\n")

  const platformName = platform === "youtube" ? "YouTube Shorts" : "Instagram Reels"

  const message = await anthropic.messages.create({
    model: "claude-haiku-4-5",
    max_tokens: 512,
    messages: [
      {
        role: "user",
        content: `You are a social media content assistant. Based on the following ${platformName} video titles and descriptions from a content creator's playlist, generate a new title and description that matches their style, tone, and content themes.

Existing videos in the playlist:
${context}

Generate a new video title (maximum 100 characters) and description (maximum 300 characters) that fits naturally with this creator's content. Return ONLY a JSON object with no markdown formatting:
{"title": "...", "description": "..."}`,
      },
    ],
  })

  const text = message.content[0].type === "text" ? message.content[0].text.trim() : ""

  try {
    const parsed = JSON.parse(text)
    return {
      title: String(parsed.title ?? "New Video").slice(0, 100),
      description: String(parsed.description ?? "").slice(0, 300),
    }
  } catch {
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0])
      return {
        title: String(parsed.title ?? "New Video").slice(0, 100),
        description: String(parsed.description ?? "").slice(0, 300),
      }
    }
    throw new Error("Failed to parse AI response")
  }
}
