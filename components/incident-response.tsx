import {
  AlertTriangle,
  Clock,
  Cpu,
  Bot,
  Shield,
  CheckCircle2,
  CircleDot,
  ArrowDown,
  Zap,
} from "lucide-react"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

import { Badge } from "./ui/badge"
import { Activity, Wrench, FileText } from "lucide-react"

type IncidentResponse = {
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

type Message = {
  role: "user" | "assistant"
  content: string
  file?: string
  incidentData?: IncidentResponse
}

interface IncidentResponseDisplayProps {
  message: Message
}

export function IncidentResponseDisplay({
  message,
}: IncidentResponseDisplayProps) {
  const data = message.incidentData
  if (!data) return null

  const confidencePercent = Math.round(data.confidence * 100)
  const duration = (data.duration_ms / 1000).toFixed(2)

  return (
    <div className="w-full space-y-4">
      {/* HEADER */}
      <div className="rounded-sm border bg-muted/30 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold">{data.title}</h2>

            <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
              <span>⏱ {duration}s</span>
              <span>🔧 {data.services_affected.join(", ")}</span>
              <span>🤖 {data.backend}</span>
            </div>
          </div>

          <Badge variant="outline" className="shrink-0">
            {confidencePercent}% confidence
          </Badge>
        </div>
      </div>

      {/* MAIN SECTIONS */}
      <Accordion
        type="multiple"
        defaultValue={["root", "impact", "timeline", "remediation"]}
        className="space-y-3"
      >
        {/* ROOT CAUSE */}
        <AccordionItem
          value="root"
          className="rounded-sm border bg-red-950/30 px-4"
        >
          <AccordionTrigger className="flex items-center gap-2 py-3">
            <span className="rounded-md bg-red-100 p-1">
              <AlertTriangle className="h-4 w-4 text-red-600" />
            </span>
            Root Cause
          </AccordionTrigger>

          <AccordionContent className="pb-3 text-sm text-muted-foreground">
            {data.root_cause}
          </AccordionContent>
        </AccordionItem>

        {/* IMPACT */}
        <AccordionItem
          value="impact"
          className="rounded-sm border bg-yellow-950/30 px-4"
        >
          <AccordionTrigger className="flex items-center gap-2 py-3">
            <span className="rounded-md bg-yellow-100 p-1">
              <Activity className="h-4 w-4 text-yellow-600" />
            </span>
            Impact
          </AccordionTrigger>

          <AccordionContent className="pb-3 text-sm text-muted-foreground">
            {data.impact}
          </AccordionContent>
        </AccordionItem>

        {/* TIMELINE */}
        <AccordionItem value="timeline" className="rounded-sm border px-4">
          <AccordionTrigger className="flex items-center gap-2 py-3">
            <span className="rounded-md bg-blue-100 p-1">
              <Clock className="h-4 w-4 text-blue-600" />
            </span>
            Timeline
          </AccordionTrigger>

          <AccordionContent className="space-y-2 pb-3">
            {data.timeline.map((t, i) => (
              <div
                key={i}
                className="flex gap-2 rounded-md bg-muted/40 p-2 text-sm"
              >
                <span className="text-muted-foreground">{i + 1}.</span>
                <span>{t}</span>
              </div>
            ))}
          </AccordionContent>
        </AccordionItem>

        {/* REMEDIATION */}
        <AccordionItem value="remediation" className="rounded-sm border px-4">
          <AccordionTrigger className="flex items-center gap-2 py-3">
            <span className="rounded-md bg-green-100 p-1">
              <Wrench className="h-4 w-4 text-green-600" />
            </span>
            Remediation
          </AccordionTrigger>

          <AccordionContent className="space-y-2 pb-3">
            {data.remediation.map((r, i) => (
              <div
                key={i}
                className="flex gap-2 rounded-md bg-muted/40 p-2 text-sm"
              >
                <span className="text-muted-foreground">{i + 1}.</span>
                <span>{r}</span>
              </div>
            ))}
          </AccordionContent>
        </AccordionItem>

        {/* EVIDENCE */}
        <AccordionItem value="evidence" className="rounded-sm border px-4">
          <AccordionTrigger className="flex items-center gap-2 py-3">
            <span className="rounded-md bg-purple-100 p-1">
              <FileText className="h-4 w-4 text-purple-600" />
            </span>
            Evidence
          </AccordionTrigger>

          <AccordionContent>
            <div className="overflow-hidden border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Level</TableHead>
                    <TableHead>Service</TableHead>
                    <TableHead>Message</TableHead>
                    <TableHead className="text-right">Score</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {data.evidence.map((e, i) => (
                    <TableRow key={i}>
                      <TableCell>
                        <Badge variant="secondary">{e.level}</Badge>
                      </TableCell>
                      <TableCell className="text-xs">{e.service}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {e.message}
                      </TableCell>
                      <TableCell className="text-right text-xs">
                        {Math.round(e.relevance_score * 100)}%
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  )
}
