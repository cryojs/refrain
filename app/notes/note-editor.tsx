"use client"

import React, {useEffect, useState} from "react"
import {useNotes} from "@/context/notes/notes-context"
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

    // Keep the title input in sync when the active page changes
    useEffect(() => {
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
        // Changed h-dvh to h-full so it correctly respects the space left by your navbar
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
                            className="border-none text-2xl font-semibold focus-visible:ring-0"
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

                <TabsContent value="preview" className="flex-1 min-h-0 overflow-auto px-6 pb-6 pt-2 m-0 data-[state=active]:flex flex-col">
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