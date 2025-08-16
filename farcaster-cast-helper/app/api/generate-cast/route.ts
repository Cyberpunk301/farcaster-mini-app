import { type NextRequest, NextResponse } from "next/server"
import { generateText } from "ai"
import { groq } from "@ai-sdk/groq"

export async function POST(request: NextRequest) {
  try {
    const { input, tone } = await request.json()

    if (!input?.trim()) {
      return NextResponse.json({ error: "Input text is required" }, { status: 400 })
    }

    const tonePrompts = {
      casual:
        "Make this sound friendly, conversational, and approachable. Use natural language that feels like talking to a friend.",
      professional:
        "Make this sound polished, clear, and business-appropriate. Use confident, well-structured language.",
      witty: "Make this clever, engaging, and memorable. Add some personality and smart observations.",
      thoughtful: "Make this deep, reflective, and insightful. Focus on meaningful observations and nuanced thinking.",
      bold: "Make this confident, assertive, and impactful. Use strong, decisive language that commands attention.",
    }

    const selectedTonePrompt = tonePrompts[tone as keyof typeof tonePrompts] || tonePrompts.casual

    const prompt = `You are a social media expert helping users create engaging Farcaster casts. 

Transform this rough thought into 3 different polished versions for Farcaster:

Original thought: "${input}"

Tone instruction: ${selectedTonePrompt}

Requirements:
- Each version should be under 320 characters (Farcaster's limit)
- Make them engaging and shareable
- Keep the core message but improve clarity and impact
- Vary the approach slightly between the 3 versions
- Remove unnecessary words and filler
- Make them feel natural and authentic

Return exactly 3 versions, each on a new line, with no numbering or bullets.`

    const { text } = await generateText({
      model: groq("llama-3.1-70b-versatile"),
      prompt,
      temperature: 0.7,
      maxTokens: 500,
    })

    // Split the response into individual suggestions
    const suggestions = text
      .split("\n")
      .filter((line) => line.trim().length > 0)
      .slice(0, 3) // Ensure we only get 3 suggestions
      .map((suggestion) => suggestion.trim())

    return NextResponse.json({ suggestions })
  } catch (error) {
    console.error("Error generating cast suggestions:", error)
    return NextResponse.json({ error: "Failed to generate suggestions" }, { status: 500 })
  }
}
