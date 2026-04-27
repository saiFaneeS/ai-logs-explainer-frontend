"use client"
import { useState, useRef } from "react"
import { useEffect } from "react"
import { logBridge } from "@/lib/logBridge"
import {
  ArrowUp,
  Paperclip,
  Plus,
  MessageSquare,
  Loader,
  Bot,
} from "lucide-react"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  SidebarInset,
} from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { useRequest } from "@/hooks/useRequest"
import { IncidentResponseDisplay } from "@/components/incident-response"

type Message = {
  role: "user" | "assistant"
  content: string
  file?: string
  incidentData?: IncidentResponse
}
type Conversation = { id: string; title: string; messages: Message[] }

const initialConversations: Conversation[] = [
  { id: "1", title: "Project planning ideas", messages: [] },
  { id: "2", title: "React performance tips", messages: [] },
  { id: "3", title: "SQL query optimization", messages: [] },
]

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
console.log("🔥 CHAT COMPONENT RENDERED")

type LogEntry = {
  timestamp: string
  service: string
  level: string
  message: string
}

function formatIncidentResponse(data: IncidentResponse): string {
  const confidencePercent = Math.round(data.confidence * 100)
  const duration = (data.duration_ms / 1000).toFixed(2)

  return `📊 ${data.title}

Confidence: ${confidencePercent}%
Duration: ${duration}s
Services Affected: ${data.services_affected.join(", ")}


🔍 Root Cause:
${data.root_cause}


⚠️ Impact:
${data.impact}


📅 Timeline:
${data.timeline.map((t, i) => `${i + 1}. ${t}`).join("\n")}


🛠️ Remediation:
${data.remediation.map((r, i) => `${i + 1}. ${r}`).join("\n")}


📝 Evidence:
${data.evidence.map((e) => `• [${e.level}] ${e.message} (relevance: ${Math.round(e.relevance_score * 100)}%)`).join("\n")}`
}

export default function Chat() {
  const [conversations, setConversations] =
    useState<Conversation[]>(initialConversations)
  const [activeId, setActiveId] = useState<string>("1")
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [model, setModel] = useState("gpt-4o")
  const [file, setFile] = useState<File | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const { request, loading, error } = useRequest()

  useEffect(() => {
    console.log("🟡 CHAT: attaching logs:ingest listener")

    const handler = (e: any) => {
      console.log("🟢 CHAT RECEIVED EVENT:", e.detail)
    }

    window.addEventListener("logs:ingest", (e: any) => {
      console.log("🟢 CHAT RECEIVED FILES:", e.detail)

      const files = e.detail

      const logs = files.flatMap((f: any) =>
        f.content.split("\n").filter(Boolean)
      )

      console.log("📦 AUTO-SENDING LOGS:", logs.length)

      sendFromUpload(logs) // 👈 THIS is missing
    })
    return () => {
      console.log("🔴 CHAT: removing listener")
      window.removeEventListener("logs:ingest", handler)
    }
  }, [])

  const sendFromUpload = async (logs: LogEntry[]) => {
    console.log("🚀 [CHAT] sendFromUpload STARTED")

    try {
      const data = await request("http://172.16.9.164:8000/incidents/explain", {
        method: "POST",
        body: JSON.stringify({
          backend: "groq",
          include_evidence: true,
          logs,
        }),
      })

      console.log("✅ [CHAT] API RESPONSE:", data)

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "", incidentData: data },
      ])
    } catch (err) {
      console.error("❌ [CHAT] sendFromUpload FAILED:", err)
    }
  }

  const triggerSendFromUpload = async (files: any) => {
    console.log("⚡ [CHAT] triggerSendFromUpload CALLED")

    const logs = files.flatMap((f: any) =>
      f.content.split("\n").filter(Boolean)
    )

    console.log("📦 [CHAT] logs prepared:", logs.length)

    await sendFromUpload(logs)
  }

  useEffect(() => {
    const handler = (e: any) => {
      console.log("🟢 [CHAT EVENT RECEIVED] logs:ingest fired", e.detail)

      // IMPORTANT: this is where you confirm trigger
      triggerSendFromUpload(e.detail)
    }

    window.addEventListener("logs:ingest", handler)

    return () => window.removeEventListener("logs:ingest", handler)
  }, [])

  useEffect(() => {
    const unsubscribe = logBridge.subscribe((files) => {
      const logs = files.flatMap((f) =>
        f.content
          .split("\n")
          .filter(Boolean)
          .map((line) => ({
            timestamp: new Date().toISOString(),
            service: "file-upload",
            level: "INFO",
            message: line,
          }))
      )

      request("http://172.16.9.164:8000/incidents/explain", {
        method: "POST",
        body: JSON.stringify({
          backend: "groq",
          include_evidence: true,
          logs,
        }),
      }).then((data) => {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: "", incidentData: data },
        ])
      })
    })

    return unsubscribe
  }, [])

  useEffect(() => {
    const handler = (e: any) => {
      const files = e.detail as { name: string; content: string }[]

      const logs = files.flatMap((f) =>
        f.content
          .split("\n")
          .filter(Boolean)
          .map((line) => ({
            timestamp: new Date().toISOString(),
            service: "file-upload",
            level: "INFO",
            message: line,
          }))
      )

      sendFromUpload(logs)

      // optional: auto-send
      request("http://172.16.9.164:8000/incidents/explain", {
        method: "POST",
        body: JSON.stringify({
          backend: "groq",
          include_evidence: true,
          logs,
        }),
      }).then((data) => {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: "", incidentData: data },
        ])
      })
    }

    window.addEventListener("logs:ingest", handler)
    return () => window.removeEventListener("logs:ingest", handler)
  }, [])

  const newChat = () => {
    const id = Date.now().toString()
    setConversations([
      { id, title: "New chat", messages: [] },
      ...conversations,
    ])
    setActiveId(id)
    setMessages([])
  }

  const send = async () => {
    setIsLoading(true)
    if (!input.trim() && !file) return

    const userMsg: Message = {
      role: "user",
      content: input,
      file: file?.name,
    }

    setMessages((prev) => [...prev, userMsg])
    console.log(loading)
    try {
      const apiBase = "http://172.16.9.164:8000"
      // console.log(process.env.NEXT_PUBLIC_API_BASE_URL)
      const data = await request(`${apiBase}/incidents/explain`, {
        method: "POST",
        body: JSON.stringify({
          backend: "groq",
          include_evidence: true,
          service_filter: null,
          logs: [
            {
              timestamp: new Date().toISOString(),
              service: "api",
              level: "ERROR",
              message: input,
            },
          ],
        }),
      })
      console.log(loading)

      console.log("Chat API Response:", data)
      const aiMsg: Message = {
        role: "assistant",
        content: "",
        incidentData: data,
      }
      setInput("")
      console.log(loading)

      setMessages((prev) => [...prev, aiMsg])
    } catch (e) {
      console.error("Chat API Error:", e)
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Failed to analyze logs",
        },
      ])
    }

    setInput("")
    setIsLoading(false)
    setFile(null)
  }

  return (
    <SidebarProvider
      defaultOpen={false}
      className="relative overflow-hidden rounded-xl"
    >
      <SidebarInset className="flex w-full flex-col justify-end">
        {/* <header className="flex h-14 items-center gap-2 border-b px-4">
          <SidebarTrigger />
          <h1 className="text-sm font-medium">AI Chat</h1>
        </header> */}

        <ScrollArea className="relative">
          <div className="mx-auto max-w-3xl space-y-6 p-6">
            {messages.length === 0 ? (
              <div className="flex h-[60vh] flex-col items-center justify-center text-center text-muted-foreground">
                <h2 className="text-2xl font-semibold text-foreground">
                  How can I help?
                </h2>
                <p className="mt-2 text-sm">
                  Start typing the logs below to begin analysis.
                </p>
              </div>
            ) : (
              messages.map((m, i) => (
                // <div
                //   key={i}
                //   className={`${m.role === "user" ? "flex" : "flex"} items-center gap-3`}
                // >
                //   {m.role === "assistant" && (
                //     <Avatar className="h-12 w-12">
                //       <AvatarFallback className="bg-blue-950/50">
                //         {m.role === "assistant" ? <Bot /> : "You"}
                //       </AvatarFallback>
                //     </Avatar>
                //   )}
                //   <div className="flex-1 space-y-2 pt-1">

                //     {m.file && (
                //       <Badge variant="secondary" className="gap-1">
                //         <Paperclip className="h-3 w-3" />
                //         {m.file}
                //       </Badge>
                //     )}
                //   </div>
                //   {m.role !== "assistant" && (
                //     <Avatar className="h-12 w-12">
                //       <AvatarFallback className="">
                //         {m.role === "user" ? "You" : <Bot />}
                //       </AvatarFallback>
                //     </Avatar>
                //   )}
                // </div>
                <IncidentResponseDisplay message={m} />
              ))
            )}
          </div>
          {isLoading && (
            <div className="mt-6 mb-12 flex w-full animate-pulse justify-center gap-2">
              <Loader className="animate-spin" /> Finding Anomalies
            </div>
          )}
          <div className="mx-auto w-3xl border-t p-4">
            <div className="space-y-2">
              {file && (
                <Badge variant="secondary" className="gap-1">
                  <Paperclip className="h-3 w-3" />
                  {file.name}
                </Badge>
              )}
              <div className="relative rounded-lg border bg-background">
                <Textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault()
                      send()
                    }
                  }}
                  placeholder="Send a message..."
                  className="min-h-[60px] resize-none rounded-b-none border-0 focus-visible:ring-0"
                />
                <div className="flex items-center justify-between p-2">
                  <div className="flex items-center gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      className="hidden"
                      onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Paperclip className="h-4 w-4" />
                    </Button>
                    {/* <Select value={model} onValueChange={setModel}>
                      <SelectTrigger className="h-8 w-[160px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="gpt-4o">Ai Model</SelectItem>
                        <SelectItem value="claude-3-5-sonnet">
                          Ai Model 2
                        </SelectItem>
                        <SelectItem value="gemini-2-flash">
                          Ai Model 3
                        </SelectItem>
                      </SelectContent>
                    </Select> */}
                  </div>
                  <Button
                    size="icon"
                    onClick={send}
                    disabled={!input.trim() && !file}
                  >
                    <ArrowUp className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </ScrollArea>
      </SidebarInset>
      {/* <Sidebar collapsible="icon" side="right" variant="floating" className="">
        <SidebarHeader className="p-2">
          <div className="flex items-center gap-4 p-1">
            <SidebarTrigger className="glass h-8 w-8" />
            <h2 className="line-clamp-1 text-lg font-medium">Chat Name</h2>
          </div>
          <Separator className="mt-2 mb-3" />
          <Button
            onClick={newChat}
            className="w-full justify-center gap-0 rounded-full px-4"
          >
            <Plus className="h-4 w-4" />
            <span className="truncate">
              <span className="invisible w-3">1</span>New chat
            </span>
          </Button>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>History</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {conversations.map((c) => (
                  <SidebarMenuItem key={c.id}>
                    <SidebarMenuButton
                      isActive={c.id === activeId}
                      onClick={() => setActiveId(c.id)}
                    >
                      <MessageSquare className="h-4 w-4" />
                      <span className="truncate">{c.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar> */}
    </SidebarProvider>
  )
}
