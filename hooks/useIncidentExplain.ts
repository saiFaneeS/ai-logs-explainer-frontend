import { useState, useCallback } from "react"

export type LogEntry = {
  timestamp: string
  service: string
  level: string
  message: string
}

export type ExplainRequest = {
  backend?: "groq" | "openai"
  include_evidence?: boolean
  service_filter?: string | null
  logs: LogEntry[]
}

export type ExplainResponse = {
  incident_id: string
  title: string
  root_cause: string
  impact: string
  timeline: string[]
  remediation: string[]
  confidence: number
  evidence: {
    timestamp: string
    service: string
    level: string
    message: string
    relevance_score: number
  }[]
  services_affected: string[]
  duration_ms: number
  backend: string
}

export function useIncidentExplain() {
  const [data, setData] = useState<ExplainResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const explain = useCallback(async (request: ExplainRequest) => {
    setLoading(true)
    setError(null)

    try {
      const res = await fetch("http://localhost:8000/incidents/explain", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(request),
      })

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`)
      }

      const json = await res.json()
      setData(json)
      return json
    } catch (e) {
      const err = e instanceof Error ? e : new Error("Unknown error")
      setError(err)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  return {
    data,
    loading,
    error,
    explain,
  }
}
