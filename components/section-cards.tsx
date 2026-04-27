"use client"

import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card"
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Gauge,
  ServerCrash,
  ShieldAlert,
} from "lucide-react"

// ---- helpers ----
function computeMetrics(logs: any[] = []) {
  const total = logs?.length

  const byLevel = logs.reduce((acc: any, log: any) => {
    acc[log.level] = (acc[log.level] || 0) + 1
    return acc
  }, {})

  const errors = (byLevel.ERROR || 0) + (byLevel.CRITICAL || 0)
  const warnings = byLevel.WARN || 0

  const latencyLogs = logs.filter((l) => l.latency_ms)
  const avgLatency =
    latencyLogs.reduce((sum, l) => sum + l.latency_ms, 0) /
    (latencyLogs.length || 1)

  const gpuPressure = logs.find((l) => l.used_gb)?.used_gb || 0

  const retries = logs.filter((l) => l.component === "retry").length
  const retrySuccess = logs.filter((l) =>
    l.message.includes("Retry successful")
  ).length

  const criticalIncidents = logs.filter((l) => l.level === "CRITICAL").length

  return {
    total,
    errors,
    warnings,
    avgLatency: Math.round(avgLatency),
    gpuPressure,
    retries,
    retrySuccess,
    criticalIncidents,
  }
}

export function SectionCards({ logs }: { logs: any[] }) {
  const m = computeMetrics(logs)

  return (
    <div className="grid grid-cols-1 gap-4 px-4 lg:grid-cols-4 lg:px-6">
      {/* TOTAL LOGS */}
      <Card className="border-white/10 bg-muted/30">
        <CardHeader>
          <CardDescription className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-blue-400" />
            Total Logs
          </CardDescription>
          <CardTitle className="text-3xl font-semibold tabular-nums">
            {m.total}
          </CardTitle>
        </CardHeader>
        <CardFooter className="text-xs text-muted-foreground">
          System event ingestion volume
        </CardFooter>
      </Card>

      {/* ERRORS / INCIDENTS */}
      <Card className="border-red-500/10 bg-red-500/5">
        <CardHeader>
          <CardDescription className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-red-400" />
            Active Issues
          </CardDescription>
          <CardTitle className="text-3xl font-semibold text-red-300">
            {m.errors}
          </CardTitle>
        </CardHeader>
        <CardFooter className="text-xs text-muted-foreground">
          Error + Critical events detected
        </CardFooter>
      </Card>

      {/* PERFORMANCE */}
      <Card className="border-yellow-500/10 bg-yellow-500/5">
        <CardHeader>
          <CardDescription className="flex items-center gap-2">
            <Gauge className="h-4 w-4 text-yellow-400" />
            Avg Latency
          </CardDescription>
          <CardTitle className="text-3xl font-semibold">
            {m.avgLatency}ms
          </CardTitle>
        </CardHeader>
        <CardFooter className="text-xs text-muted-foreground">
          API inference + query performance
        </CardFooter>
      </Card>

      {/* SYSTEM HEALTH */}
      <Card className="border-green-500/10 bg-green-500/5">
        <CardHeader>
          <CardDescription className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-green-400" />
            Recovery Rate
          </CardDescription>
          <CardTitle className="text-3xl font-semibold">
            {m.retrySuccess}/{m.retries}
          </CardTitle>
        </CardHeader>
        <CardFooter className="text-xs text-muted-foreground">
          Retry success vs attempts
        </CardFooter>
      </Card>

      {/* GPU / ML PRESSURE */}
      <Card className="border-purple-500/10 bg-purple-500/5">
        <CardHeader>
          <CardDescription className="flex items-center gap-2">
            <Cpu className="h-4 w-4 text-purple-400" />
            GPU Memory
          </CardDescription>
          <CardTitle className="text-3xl font-semibold">
            {m.gpuPressure} GB
          </CardTitle>
        </CardHeader>
        <CardFooter className="text-xs text-muted-foreground">
          ML inference resource usage
        </CardFooter>
      </Card>

      {/* CRITICAL EVENTS */}
      <Card className="border-orange-500/10 bg-orange-500/5">
        <CardHeader>
          <CardDescription className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-orange-400" />
            Critical Events
          </CardDescription>
          <CardTitle className="text-3xl font-semibold text-orange-300">
            {m.criticalIncidents}
          </CardTitle>
        </CardHeader>
        <CardFooter className="text-xs text-muted-foreground">
          System-level failures detected
        </CardFooter>
      </Card>

      {/* SYSTEM STATE */}
      <Card className="col-span-2 border-white/10 bg-muted/30">
        <CardHeader>
          <CardDescription className="flex items-center gap-2">
            <ServerCrash className="h-4 w-4 text-slate-300" />
            System State
          </CardDescription>
          <CardTitle className="text-2xl font-semibold">
            {m.errors > 0 ? "Degraded" : "Healthy"}
          </CardTitle>
        </CardHeader>
        <CardFooter className="text-xs text-muted-foreground">
          Derived from error + critical patterns
        </CardFooter>
      </Card>
    </div>
  )
}
