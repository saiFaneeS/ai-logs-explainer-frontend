"use client"

import { useEffect, useState } from "react"
import Chat from "@/components/chat-agent-ui"
import { DocumentsPage } from "@/components/documents-page"
import { SiteHeader } from "@/components/site-header"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

const DocumentUpload = () => {
  const [tab, setTab] = useState("docs")
  const [mounted, setMounted] = useState(false)

  return (
    <>
      <SiteHeader header={"Add Logs"} />

      <div className="flex flex-col gap-4 p-4 py-4 md:gap-6 md:py-6">
        {/* Tabs */}
        <Tabs value={tab} onValueChange={setTab} className="z-20 w-full">
          <TabsList className="mx-auto flex w-fit items-center border bg-background/95 p-5 px-1 backdrop-blur-lg">
            <TabsTrigger className="p-4" value="docs">
              Documents
            </TabsTrigger>
            <TabsTrigger className="p-4" value="chat">
              Chat
            </TabsTrigger>
          </TabsList>
        </Tabs>
        {/* Content switch */}
        {tab === "docs" && <DocumentsPage />}
        <div className={tab === "chat" ? "block" : "hidden"}>
          <Chat />
        </div>{" "}
      </div>
    </>
  )
}

export default DocumentUpload
