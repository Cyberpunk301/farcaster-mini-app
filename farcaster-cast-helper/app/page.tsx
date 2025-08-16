"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Copy, Sparkles, Loader2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

const toneOptions = [
  { id: "casual", label: "Casual", description: "Friendly and conversational" },
  { id: "professional", label: "Professional", description: "Polished and business-like" },
  { id: "witty", label: "Witty", description: "Clever and engaging" },
  { id: "thoughtful", label: "Thoughtful", description: "Deep and reflective" },
  { id: "bold", label: "Bold", description: "Confident and assertive" },
]

export default function CastHelper() {
  const [input, setInput] = useState("")
  const [selectedTone, setSelectedTone] = useState("casual")
  const [suggestions, setSuggestions] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const { toast } = useToast()

  const generateSuggestions = async () => {
    if (!input.trim()) {
      toast({
        title: "Please enter some text",
        description: "Add your rough thoughts to get AI suggestions.",
        variant: "destructive",
      })
      return
    }

    setIsLoading(true)
    try {
      const response = await fetch("/api/generate-cast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input, tone: selectedTone }),
      })

      if (!response.ok) throw new Error("Failed to generate suggestions")

      const data = await response.json()
      setSuggestions(data.suggestions)
    } catch (error) {
      toast({
        title: "Generation failed",
        description: "Please try again in a moment.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      toast({
        title: "Copied to clipboard!",
        description: "Ready to paste into Farcaster.",
      })
    } catch (error) {
      toast({
        title: "Copy failed",
        description: "Please copy manually.",
        variant: "destructive",
      })
    }
  }

  const getCharacterCount = (text: string) => text.length
  const isOverLimit = (text: string) => getCharacterCount(text) > 320

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-indigo-50 dark:from-purple-950/20 dark:via-background dark:to-indigo-950/20">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-10 h-10 bg-purple-600 rounded-xl flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
              Cast Helper
            </h1>
          </div>
          <p className="text-muted-foreground text-lg">Transform rough thoughts into polished Farcaster casts</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Input Section */}
          <Card className="border-2 border-purple-100 dark:border-purple-900/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span>Your Rough Thoughts</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                placeholder="Type your rough ideas here... Don't worry about perfect grammar or structure."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="min-h-32 resize-none border-purple-200 dark:border-purple-800 focus:border-purple-400 dark:focus:border-purple-600"
              />

              {/* Tone Selection */}
              <div>
                <label className="text-sm font-medium mb-2 block">Choose your tone:</label>
                <div className="flex flex-wrap gap-2">
                  {toneOptions.map((tone) => (
                    <Button
                      key={tone.id}
                      variant={selectedTone === tone.id ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSelectedTone(tone.id)}
                      className={
                        selectedTone === tone.id
                          ? "bg-purple-600 hover:bg-purple-700"
                          : "border-purple-200 hover:border-purple-400"
                      }
                    >
                      {tone.label}
                    </Button>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {toneOptions.find((t) => t.id === selectedTone)?.description}
                </p>
              </div>

              <Button
                onClick={generateSuggestions}
                disabled={isLoading || !input.trim()}
                className="w-full bg-purple-600 hover:bg-purple-700"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Generate Suggestions
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Suggestions Section */}
          <Card className="border-2 border-indigo-100 dark:border-indigo-900/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span>Polished Suggestions</span>
                {suggestions.length > 0 && <Badge variant="secondary">{suggestions.length}</Badge>}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {suggestions.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Sparkles className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>Your polished casts will appear here</p>
                  <p className="text-sm">Add your thoughts and generate suggestions to get started</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {suggestions.map((suggestion, index) => (
                    <div key={index} className="group relative">
                      <div className="p-4 bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-950/50 dark:to-purple-950/50 rounded-lg border border-indigo-200 dark:border-indigo-800">
                        <p className="text-sm leading-relaxed mb-2">{suggestion}</p>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span
                              className={`text-xs px-2 py-1 rounded-full ${
                                isOverLimit(suggestion)
                                  ? "bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300"
                                  : "bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300"
                              }`}
                            >
                              {getCharacterCount(suggestion)}/320
                            </span>
                            {isOverLimit(suggestion) && (
                              <span className="text-xs text-red-600 dark:text-red-400">Over limit</span>
                            )}
                          </div>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => copyToClipboard(suggestion)}
                            className="opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <Copy className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Footer */}
        <div className="text-center mt-8 text-sm text-muted-foreground">
          <p>Powered by AI • Optimized for Farcaster's 320 character limit</p>
        </div>
      </div>
    </div>
  )
}
