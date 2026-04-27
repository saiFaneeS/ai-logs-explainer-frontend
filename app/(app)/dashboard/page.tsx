"use client"

import { useEffect, useState } from "react"
import { AnomaliesChart } from "@/components/AnomaliesChart"
import { IncidentsTable } from "@/components/incidents-table"
import { SectionCards } from "@/components/section-cards"
import { SiteHeader } from "@/components/site-header"

type Log = {
  timestamp: string
  service: string
  level: string
  message: string
}

export default function Dashboard() {
  const [logs, setLogs] = useState<Log[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchLogs = async () => {
      console.log("🚀 Sending logs ingest request")
      try {
        const apiBase = "http://172.16.9.164:8000"
        const res = await fetch(`${apiBase}/logs/ingest`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            logs: [
              {
                timestamp: "2026-04-25T10:00:00Z",
                service: "api",
                level: "INFO",
                message: "Request OK",
              },
              {
                timestamp: "2026-04-25T10:00:01Z",
                service: "api",
                level: "ERROR",
                message: "Connection failed",
              },
            ],
            tail_sampling: {
              enabled: true,
              baseline_sample_rate: 0.05,
              enable_deduplication: true,
            },
          }),
        })
        const data = await res.json()

        setLogs(data.logs || data || [])

        console.log(data)
        // adjust depending on API response shape
      } catch (err) {
        console.error("Failed to fetch logs:", err)
      } finally {
        setLoading(false)
      }
    }

    fetchLogs()
  }, [])

  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader header={"Dashboard"} />

      <div className="@container/main flex flex-1 flex-col gap-4 md:gap-6">
        <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
          {/* metrics */}
          <SectionCards logs={Array.isArray(logs) ? logs : []} />
          <div className="px-4 lg:px-6">
            <AnomaliesChart />
          </div>
        </div>
      </div>
    </div>
  )
}
