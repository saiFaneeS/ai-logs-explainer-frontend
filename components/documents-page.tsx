"use client"
import { useRef, useState } from "react"
import { Upload, FileText, Trash2, Download, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { logBridge } from "@/lib/logBridge"

type Doc = {
  id: string
  name: string
  size: number
  type: string
  uploadedAt: Date
}

const initialDocs: Doc[] = [
  {
    id: "1",
    name: "Project-Brief.pdf",
    size: 248_000,
    type: "pdf",
    uploadedAt: new Date(Date.now() - 86400000),
  },
]

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

function formatDate(d: Date) {
  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

export function DocumentsPage() {
  const [docs, setDocs] = useState<Doc[]>(initialDocs)
  const [query, setQuery] = useState("")
  const [dragOver, setDragOver] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const readFileAsText = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()

      reader.onload = () => resolve(String(reader.result))
      reader.onerror = reject

      reader.readAsText(file)
    })
  }

  const handleFiles = async (files: FileList | null) => {
    console.log("[UPLOAD] handleFiles triggered", files)

    if (!files) {
      console.warn("[UPLOAD] No files received")
      return
    }

    const fileArray = Array.from(files)
    console.log("[UPLOAD] File array:", fileArray)

    const next: Doc[] = fileArray.map((f) => ({
      id: crypto.randomUUID(),
      name: f.name,
      size: f.size,
      type: f.name.split(".").pop()?.toLowerCase() ?? "file",
      uploadedAt: new Date(),
    }))

    console.log("[UPLOAD] Docs created:", next)

    setDocs((prev) => {
      const updated = [...next, ...prev]
      console.log("[UPLOAD] Docs state updated:", updated)
      return updated
    })

    // 👉 convert to text
    try {
      console.log("[UPLOAD] Starting file reading...")

      const texts = await Promise.all(
        fileArray.map(async (file, index) => {
          console.log(`[UPLOAD] Reading file ${index + 1}:`, file.name)

          const content = await readFileAsText(file)

          console.log(`[UPLOAD] File read complete:`, {
            name: file.name,
            size: content.length,
            preview: content.slice(0, 100),
          })

          return {
            name: file.name,
            content,
          }
        })
      )

      console.log("[UPLOAD] All files processed:", texts)

      // 👉 bridge check
      console.log("[UPLOAD] Dispatching logs:ingest event...")

      window.dispatchEvent(
        new CustomEvent("logs:ingest", {
          detail: texts,
        })
      )

      console.log("[UPLOAD] Event dispatched successfully")
    } catch (err) {
      console.error("[UPLOAD] Error while processing files:", err)
    }
  }

  const filtered = docs.filter((d) =>
    d.name.toLowerCase().includes(query.toLowerCase())
  )

  return (
    <div className="border-b">
      <div className="mx-auto max-w-5xl p-2 sm:p-6">
        <header className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Logs
          </h1>
          <p className="text-sm text-muted-foreground">
            Upload and manage your files.
          </p>
        </header>

        <div className="flex gap-8">
          <Card className="mb-6 w-full">
            {/* <CardHeader>
              <CardTitle className="text-lg">Upload</CardTitle>
              <CardDescription>
                Drag and drop files here, or click to browse.
              </CardDescription>
            </CardHeader> */}
            <CardContent>
              <div
                onDragOver={(e) => {
                  e.preventDefault()
                  setDragOver(true)
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault()
                  setDragOver(false)
                  handleFiles(e.dataTransfer.files)
                }}
                onClick={() => inputRef.current?.click()}
                className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 text-center transition-colors ${
                  dragOver
                    ? "border-primary bg-accent"
                    : "border-border hover:bg-accent/50"
                }`}
              >
                <Upload className="mb-2 h-8 w-8 text-muted-foreground" />
                <p className="text-sm font-medium">
                  Drop files or click to upload
                </p>
                <p className="text-xs text-muted-foreground">
                  PDF, DOCX, MD, TXT, images
                </p>
                <input
                  ref={inputRef}
                  type="file"
                  multiple
                  className="hidden"
                  onChange={(e) => handleFiles(e.target.files)}
                />
              </div>
            </CardContent>
          </Card>

          {/* <Card className="w-full h-fit">
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle className="text-lg">Your documents</CardTitle>
                <CardDescription>
                  {docs.length} file{docs.length === 1 ? "" : "s"} stored
                </CardDescription>
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search files..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="pl-8"
                />
              </div>
            </CardHeader>
            <CardContent className="h-20 overflow-y-auto">
              {filtered.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">
                  No documents found.
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead className="hidden sm:table-cell">
                        Type
                      </TableHead>
                      <TableHead className="hidden md:table-cell">
                        Size
                      </TableHead>
                      <TableHead className="hidden md:table-cell">
                        Uploaded
                      </TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map((doc) => (
                      <TableRow key={doc.id}>
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
                            <span className="truncate">{doc.name}</span>
                          </div>
                        </TableCell>
                        <TableCell className="hidden sm:table-cell">
                          <Badge variant="secondary" className="uppercase">
                            {doc.type}
                          </Badge>
                        </TableCell>
                        <TableCell className="hidden text-muted-foreground md:table-cell">
                          {formatSize(doc.size)}
                        </TableCell>
                        <TableCell className="hidden text-muted-foreground md:table-cell">
                          {formatDate(doc.uploadedAt)}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label="Download"
                          >
                            <Download />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label="Delete"
                            onClick={() =>
                              setDocs((prev) =>
                                prev.filter((d) => d.id !== doc.id)
                              )
                            }
                          >
                            <Trash2 />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card> */}
        </div>
      </div>
    </div>
  )
}
