"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { SiteHeader } from "@/components/site-header"

export default function LogConfigCards() {
  const [level, setLevel] = useState<string>("")
  const [levels, setLevels] = useState<string[]>([])

  const [pattern, setPattern] = useState("")
  const [savedPattern, setSavedPattern] = useState("")

  const [llm, setLlm] = useState("")
  const [savedLLM, setSavedLLM] = useState("")

  const addLevel = () => {
    if (!level) return
    setLevels((prev) => [...prev, level])
    setLevel("")
  }

  return (
    <>
      <SiteHeader header={"Add Logs"} />

      <div className="flex flex-col gap-4 p-4 py-4 md:gap-6 md:py-6">
        {/* Card 1 — Log Levels */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Log Levels</CardTitle>
          </CardHeader>

          <CardContent className="space-y-3">
            <div className="flex gap-2">
              <Select value={level} onValueChange={setLevel}>
                <SelectTrigger className="w-full rounded-sm">
                  <SelectValue placeholder="Select level" />
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="error">Error</SelectItem>
                  <SelectItem value="warning">Warning</SelectItem>
                  <SelectItem value="fatal">Fatal</SelectItem>
                  <SelectItem value="debug">Debug</SelectItem>
                  <SelectItem value="info">Info</SelectItem>
                </SelectContent>
              </Select>

              <Button className="rounded-sm" onClick={addLevel}>
                Add
              </Button>
            </div>

            <div className="flex flex-wrap gap-2">
              {levels.map((l, i) => (
                <Badge key={i} variant="secondary">
                  {l}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Card 2 — Log Pattern */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Log Pattern</CardTitle>
          </CardHeader>

          <CardContent className="flex gap-2 space-y-3">
            <Input
              placeholder="date time, log name, log message"
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
              className="rounded-sm"
            />

            <Button
              className="rounded-sm"
              onClick={() => setSavedPattern(pattern)}
            >
              Save Pattern
            </Button>

            {savedPattern && (
              <div className="rounded border p-2 text-xs text-muted-foreground">
                {savedPattern}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Card 3 — LLM Selection */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">LLM Selection</CardTitle>
          </CardHeader>

          <CardContent className="flex gap-2 space-y-3">
            <Select value={llm} onValueChange={setLlm}>
              <SelectTrigger className="w-full rounded-sm">
                <SelectValue placeholder="Select model" />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="groq">Groq</SelectItem>
                <SelectItem value="openai">OpenAI</SelectItem>
                <SelectItem value="gemini">Gemini</SelectItem>
                <SelectItem value="claude">Claude</SelectItem>
              </SelectContent>
            </Select>

            <Button className="rounded-sm" onClick={() => setSavedLLM(llm)}>
              Save
            </Button>

            {savedLLM && <Badge variant="secondary">Active: {savedLLM}</Badge>}
          </CardContent>
        </Card>
      </div>
    </>
  )
}
