"use client"

import React, {useState} from "react"
import {useNotes} from "@/contexts/notes/notes-context"
import {Button} from "@/components/ui/button"
import {ScrollArea} from "@/components/ui/scroll-area"
import {Plus as AddIcon} from "lucide-react"
import {DeletePageDialog} from "./delete-page-dialog"
import {SortablePageItem} from "./sortable-page-item"
import {
    closestCenter,
    DndContext,
    DragEndEvent,
    PointerSensor,
    useSensor,
    useSensors,
} from "@dnd-kit/core"
import {SortableContext, verticalListSortingStrategy} from "@dnd-kit/sortable"

export function PageSidebar() {
    const {pages, activePageId, addPage, setActivePage, editPageTitle, deletePage, movePage} = useNotes()
    const [renamingId, setRenamingId] = useState<string | null>(null)
    const [draftTitle, setDraftTitle] = useState("")
    const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null)

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {distance: 4},
        })
    )

    const startRename = (id: string, currentTitle: string) => {
        setRenamingId(id)
        setDraftTitle(currentTitle)
    }

    const commitRename = (id: string) => {
        const trimmed = draftTitle.trim()
        editPageTitle(id, trimmed || "Untitled")
        setRenamingId(null)
    }

    function handleDragEnd(event: DragEndEvent) {
        const {active, over} = event
        if (!over || active.id === over.id) return

        const fromIndex = pages.findIndex((p) => p.id === active.id)
        const toIndex = pages.findIndex((p) => p.id === over.id)
        if (fromIndex === -1 || toIndex === -1) return

        movePage(fromIndex, toIndex)
    }

    const pendingDeletePage = pages.find((p) => p.id === pendingDeleteId) ?? null

    return (
        <div className="flex h-dvh w-32 md:w-64 flex-col min-h-0 ml-6 mr-2 pb-25">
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
                <div className="flex flex-col gap-2 p-2">
                    {pages.length === 0 && (
                        <p className="px-2 py-4 text-center text-xs text-muted-foreground">
                            No pages yet. Create one to get started.
                        </p>
                    )}
                    <DndContext
                        id="pages-list-dnd-context"
                        sensors={sensors}
                        collisionDetection={closestCenter}
                        onDragEnd={handleDragEnd}
                    >
                        <SortableContext items={pages.map((p) => p.id)} strategy={verticalListSortingStrategy}>
                            {pages.map((page) => (
                                <SortablePageItem
                                    key={page.id}
                                    page={page}
                                    isActive={page.id === activePageId}
                                    isRenaming={renamingId === page.id}
                                    draftTitle={draftTitle}
                                    setDraftTitle={setDraftTitle}
                                    onSelect={setActivePage}
                                    onStartRename={startRename}
                                    onCommitRename={commitRename}
                                    onCancelRename={() => setRenamingId(null)}
                                    onRequestDelete={setPendingDeleteId}
                                />
                            ))}
                        </SortableContext>
                    </DndContext>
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