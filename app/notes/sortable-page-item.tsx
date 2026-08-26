"use client"

import React from "react"
import {useSortable} from "@dnd-kit/sortable"
import {CSS} from "@dnd-kit/utilities"
import {Card} from "@/components/ui/card"
import {Button} from "@/components/ui/button"
import {Input} from "@/components/ui/input"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
    FileText as FileIcon,
    EllipsisVertical as OptionsIcon,
    Pencil as RenameIcon,
    Trash2 as DeleteIcon,
} from "lucide-react"
import {cn} from "@/lib/utils"
import {DragHandle} from "@/components/drag-handle"
import {Page} from "@/contexts/notes/types"

type SortablePageItemProps = {
    page: Page
    isActive: boolean
    isRenaming: boolean
    draftTitle: string
    setDraftTitle: (title: string) => void
    onSelect: (id: string) => void
    onStartRename: (id: string, currentTitle: string) => void
    onCommitRename: (id: string) => void
    onCancelRename: () => void
    onRequestDelete: (id: string) => void
}

export function SortablePageItem({
                                     page,
                                     isActive,
                                     isRenaming,
                                     draftTitle,
                                     setDraftTitle,
                                     onSelect,
                                     onStartRename,
                                     onCommitRename,
                                     onCancelRename,
                                     onRequestDelete,
                                 }: SortablePageItemProps) {
    const {attributes, listeners, setNodeRef, transform, transition, isDragging} =
        useSortable({id: page.id})

    const style: React.CSSProperties = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
    }

    return (
        <Card
            ref={setNodeRef}
            style={style}
            className={cn(
                "group flex flex-row items-center gap-1 pl-1 pr-1 py-1.5 text-sm cursor-pointer bg-transparent",
                isActive
                    ? "bg-accent text-accent-foreground"
                    : "hover:bg-accent/50"
            )}
            onClick={() => onSelect(page.id)}
        >
            <div className="relative flex h-6 w-6 shrink-0 items-center justify-center">
                <FileIcon className="h-3.5 w-3.5 text-muted-foreground group-hover:opacity-0" />
                <span
                    className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100"
                    onClick={(e) => e.stopPropagation()}
                >
                    <DragHandle attributes={attributes} listeners={listeners} />
                </span>
            </div>

            {isRenaming ? (
                <Input
                    autoFocus
                    value={draftTitle}
                    onChange={(e) => setDraftTitle(e.target.value)}
                    onClick={(e) => e.stopPropagation()}
                    onBlur={() => onCommitRename(page.id)}
                    onKeyDown={(e) => {
                        if (e.key === "Enter") onCommitRename(page.id)
                        if (e.key === "Escape") onCancelRename()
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
                            className="h-6 w-6 opacity-50 group-hover:opacity-100"
                        />
                    }
                    onClick={(e) => e.stopPropagation()}
                    aria-label="Page options"
                >
                    <OptionsIcon className="h-3.5 w-3.5" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
                    <DropdownMenuItem onClick={() => onStartRename(page.id, page.title)}>
                        <RenameIcon className="mr-2 h-3.5 w-3.5" />
                        Rename
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        className="text-destructive focus:text-destructive"
                        onClick={() => onRequestDelete(page.id)}
                    >
                        <DeleteIcon className="mr-2 h-3.5 w-3.5" />
                        Delete
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </Card>
    )
}