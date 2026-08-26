"use client"

import React, {useEffect, useState} from "react"
import {useNotes} from "@/contexts/notes/notes-context"
import {Textarea} from "@/components/ui/textarea"
import {Input} from "@/components/ui/input"
import {Tabs, TabsContent, TabsList, TabsTrigger} from "@/components/ui/tabs"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import {FileText} from "lucide-react"
import {Marker, MarkerContent} from "@/components/ui/marker"

export function NoteEditor() {
    const {activePage, editPageTitle, editPageContent} = useNotes()
    const [titleDraft, setTitleDraft] = useState(activePage?.title ?? "")

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setTitleDraft(activePage?.title ?? "")
    }, [activePage?.id, activePage?.title])

    if (!activePage) {
        return (
            <div className="flex h-full flex-1 flex-col items-center justify-center gap-2 text-muted-foreground">
                <FileText className="h-8 w-8"/>
                <p className="text-sm">Select or create a page to start writing.</p>
            </div>
        )
    }

    const commitTitle = () => {
        const trimmed = titleDraft.trim()
        editPageTitle(activePage.id, trimmed || "Untitled")
    }

    return (
        <div className="flex h-full flex-1 flex-col min-h-0 overflow-hidden">
            <Tabs defaultValue="preview" className="flex h-full flex-col min-h-0 overflow-hidden">
                <div className="px-6 shrink-0 pt-2">
                    <div className="flex flex-row items-center">
                        <Input
                            value={titleDraft}
                            onChange={(e) => setTitleDraft(e.target.value)}
                            onBlur={commitTitle}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") (e.target as HTMLInputElement).blur()
                            }}
                            placeholder="Untitled"
                            className="border-none font-semibold focus-visible:ring-0"
                        />
                        <TabsList className="ml-4">
                            <TabsTrigger value="write">Write</TabsTrigger>
                            <TabsTrigger value="preview">Preview</TabsTrigger>
                        </TabsList>
                    </div>
                    <Marker variant="separator" className="my-2">
                        <MarkerContent className="text-xs text-muted-foreground">
                            Last edited {new Date(activePage.updatedAt).toLocaleString()}
                        </MarkerContent>
                    </Marker>
                </div>

                <TabsContent value="write" className="flex-1 min-h-0 px-6 pb-6 pt-2 m-0 flex flex-col data-[state=active]:flex">
                    <Textarea
                        value={activePage.content}
                        onChange={(e) => editPageContent(activePage.id, e.target.value)}
                        placeholder="Write in Markdown..."
                        className="h-full w-full resize-none font-mono text-sm leading-relaxed focus-visible:border-0"
                    />
                </TabsContent>

                <TabsContent
                    value="preview"
                    className="flex-1 min-h-0 overflow-y-auto px-6 pb-6 pt-2 m-0 data-[state=active]:flex flex-col"
                    onClick={(e) => {
                        const target = e.target as HTMLElement
                        const anchor = target.closest("a")
                        if (anchor && anchor.getAttribute("href")?.startsWith("#")) {
                            e.preventDefault()
                            const id = anchor.getAttribute("href")?.substring(1)
                            const el = id ? document.getElementById(id) : null
                            const container = e.currentTarget
                            if (el && container) {
                                const containerRect = container.getBoundingClientRect()
                                const elRect = el.getBoundingClientRect()
                                const scrollTop = container.scrollTop
                                const offset = elRect.top - containerRect.top
                                container.scrollTo({
                                    top: scrollTop + offset,
                                    behavior: "smooth"
                                })
                            }
                        }
                    }}
                >
                    {activePage.content.trim() ? (
                        <article className="typeset typeset-notes">
                            <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                {activePage.content}
                            </ReactMarkdown>
                        </article>
                    ) : (
                        <p className="text-sm text-muted-foreground">Nothing to preview yet.</p>
                    )}
                </TabsContent>
            </Tabs>
        </div>
    )
}