"use client"

import React, {useState} from "react"
import {useNotes} from "@/context/notes/notes-context"
import {Button} from "@/components/ui/button"
import {Input} from "@/components/ui/input"
import {ScrollArea} from "@/components/ui/scroll-area"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
    FileText as FileIcon,
    MoreHorizontal as OptionsIcon,
    Pencil as RenameIcon,
    Plus as AddIcon,
    Trash2 as DeleteIcon
} from "lucide-react"
import {cn} from "@/lib/utils"
import {DeletePageDialog} from "./delete-page-dialog"

export function PageSidebar() {
    const {pages, activePageId, addPage, setActivePage, editPageTitle, deletePage} = useNotes()
    const [renamingId, setRenamingId] = useState<string | null>(null)
    const [draftTitle, setDraftTitle] = useState("")
    const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null)

    const startRename = (id: string, currentTitle: string) => {
        setRenamingId(id)
        setDraftTitle(currentTitle)
    }

    const commitRename = (id: string) => {
        const trimmed = draftTitle.trim()
        editPageTitle(id, trimmed || "Untitled")
        setRenamingId(null)
    }

    const pendingDeletePage = pages.find((p) => p.id === pendingDeleteId) ?? null

    return (
        // Added min-h-0 to ensure the flex child correctly shrinks and allows the ScrollArea to scroll
        <div className="flex h-dvh w-64 flex-col min-h-0 ml-6 mr-2 pb-25">
            <div className="flex items-center justify-between px-4 py-1 shrink-0">
                <span className="text-sm font-semibold">Notes</span>
                <Button
                    size="icon"
                    variant="ghost"
                    className="h-7 w-7"
                    onClick={() => addPage()}
                    aria-label="New page"
                >
                    <AddIcon className="h-4 w-4"/>
                </Button>
            </div>
            <ScrollArea className="flex-1 min-h-0 pr-2 mt-1">
                <div className="flex flex-col gap-0.5 p-2">
                    {pages.length === 0 && (
                        <p className="px-2 py-4 text-center text-xs text-muted-foreground">
                            No pages yet. Create one to get started.
                        </p>
                    )}
                    {pages.map((page) => (
                        <div
                            key={page.id}
                            className={cn(
                                "group flex items-center gap-1 rounded-md px-2 py-1.5 text-sm cursor-pointer",
                                page.id === activePageId
                                    ? "bg-accent text-accent-foreground"
                                    : "hover:bg-accent/50"
                            )}
                            onClick={() => setActivePage(page.id)}
                        >
                            <FileIcon className="h-3.5 w-3.5 shrink-0 text-muted-foreground"/>
                            {renamingId === page.id ? (
                                <Input
                                    autoFocus
                                    value={draftTitle}
                                    onChange={(e) => setDraftTitle(e.target.value)}
                                    onClick={(e) => e.stopPropagation()}
                                    onBlur={() => commitRename(page.id)}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter") commitRename(page.id)
                                        if (e.key === "Escape") setRenamingId(null)
                                    }}
                                    className="h-6 px-1 py-0 text-sm"
                                />
                            ) : (
                                <span className="flex-1 truncate">{page.title}</span>
                            )}
                            <DropdownMenu>
                                <DropdownMenuTrigger
                                    render={
                                        <Button
                                            size="icon"
                                            variant="ghost"
                                            className="h-6 w-6 opacity-0 group-hover:opacity-100"
                                        />
                                    }
                                    onClick={(e) => e.stopPropagation()}
                                    aria-label="Page options"
                                >
                                    <OptionsIcon className="h-3.5 w-3.5"/>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
                                    <DropdownMenuItem onClick={() => startRename(page.id, page.title)}>
                                        <RenameIcon className="mr-2 h-3.5 w-3.5"/>
                                        Rename
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                        className="text-destructive focus:text-destructive"
                                        onClick={() => setPendingDeleteId(page.id)}
                                    >
                                        <DeleteIcon className="mr-2 h-3.5 w-3.5"/>
                                        Delete
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    ))}
                </div>
            </ScrollArea>

            <DeletePageDialog
                open={pendingDeletePage !== null}
                pageTitle={pendingDeletePage?.title ?? ""}
                onCancel={() => setPendingDeleteId(null)}
                onConfirm={() => {
                    if (pendingDeleteId) deletePage(pendingDeleteId)
                    setPendingDeleteId(null)
                }}
            />
        </div>
    )
}