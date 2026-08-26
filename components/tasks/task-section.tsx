"use client"

import React from "react"
import {
    DndContext,
    closestCenter,
    PointerSensor,
    useSensor,
    useSensors,
    DragEndEvent, DraggableSyntheticListeners,
} from "@dnd-kit/core"
import {
    SortableContext,
    verticalListSortingStrategy,
    useSortable,
} from "@dnd-kit/sortable"
import {CSS} from "@dnd-kit/utilities"
import {GripVertical as GripIcon, Trash2 as TrashIcon, Plus as PlusIcon, BookCheck as ClearCheckedIcon, CircleX as ClearIcon} from "lucide-react"
import {Card} from "@/components/ui/card"
import {Checkbox} from "@/components/ui/checkbox"
import {Field, FieldContent, FieldGroup, FieldLabel} from "@/components/ui/field"
import {useTasks} from "@/contexts/tasks/tasks-context"
import {Task} from "@/contexts/tasks/types"
import {Button} from "@/components/ui/button";

type DragHandleProps = {
    attributes: React.HTMLAttributes<HTMLButtonElement>
    listeners: DraggableSyntheticListeners
}

function DragHandle({attributes, listeners}: DragHandleProps) {
    return (
        <button
            type="button"
            className="flex cursor-grab touch-none items-center px-1 text-muted-foreground active:cursor-grabbing"
            {...attributes}
            {...listeners}
        >
            <GripIcon size={16}/>
        </button>
    )
}

type SortableTaskItemProps = {
    task: Task
    toggleTask: (id: string) => void
    editTask: (id: string, text: string) => void
    deleteTask: (id: string) => void
}

function SortableTaskItem({task, toggleTask, editTask, deleteTask}: SortableTaskItemProps) {
    const {attributes, listeners, setNodeRef, transform, transition, isDragging} =
        useSortable({id: task.id})

    const style: React.CSSProperties = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
    }

    const textareaRef = React.useRef<HTMLTextAreaElement>(null)

    React.useEffect(() => {
        const el = textareaRef.current
        if (!el) return
        el.style.height = "auto"
        el.style.height = `${el.scrollHeight}px`
    }, [task.text])

    return (
        <div ref={setNodeRef} style={style} className="group relative w-full">
            <div
                className="absolute top-1/2 -left-6 -translate-y-1/2 opacity-0 transition-opacity group-hover:opacity-100">
                <DragHandle attributes={attributes} listeners={listeners}/>
            </div>

            <FieldLabel className="w-full">
                <Field orientation="horizontal">
                    <Checkbox
                        checked={task.completed}
                        onCheckedChange={() => toggleTask(task.id)}
                    />
                    <FieldContent className="w-full">
                        <textarea
                            ref={textareaRef}
                            value={task.text}
                            onChange={(e) => editTask(task.id, e.target.value)}
                            placeholder="New task"
                            rows={1}
                            className={`w-full resize-none bg-transparent outline-none text-sm leading-snug ${
                                task.completed ? "line-through text-muted-foreground" : ""
                            }`}
                        />
                    </FieldContent>
                </Field>
            </FieldLabel>

            <button
                type="button"
                onClick={() => deleteTask(task.id)}
                className="absolute top-1/2 -right-5 -translate-y-1/2 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-opacity"
            >
                <TrashIcon size={14}/>
            </button>
        </div>
    )
}

export function TaskSection() {
    const {tasks, totalCount, completedCount, addTask, deleteTask, toggleTask, moveTask, editTask, clearCompletedTasks, clearTasks} = useTasks()
    const sensors = useSensors(useSensor(PointerSensor))

    function handleDragEnd(event: DragEndEvent) {
        const {active, over} = event
        if (!over || active.id === over.id) return
        const fromIndex = tasks.findIndex((t) => t.id === active.id)
        const toIndex = tasks.findIndex((t) => t.id === over.id)
        if (fromIndex === -1 || toIndex === -1) return
        moveTask(fromIndex, toIndex)
    }

    return (
        <Card
            className="flex flex-col min-w-lg md:min-w-70 lg:min-w-120 min-h-64 md:min-h-full max-h-128 items-stretch bg-background ring-0 shadow-none pl-8 pr-12 gap-2 overflow-y-auto">
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
                    <FieldGroup className="max-w-full gap-2">
                        {tasks.map((task) => (
                            <SortableTaskItem
                                key={task.id}
                                task={task}
                                toggleTask={toggleTask}
                                editTask={editTask}
                                deleteTask={deleteTask}
                            />
                        ))}
                    </FieldGroup>
                </SortableContext>
            </DndContext>

            <div className="flex flex-row justify-between w-full">
                <Button
                    variant="ghost"
                    onClick={() => addTask("")}
                    className="text-muted-foreground hover:text-foreground hover:bg-transparent!"
                >
                    <PlusIcon size={14} data-icon="inline-start" />
                    Add task
                </Button>
                <div className="flex flex-row">
                    <Button
                        variant="ghost"
                        size="icon"
                        disabled={completedCount === 0}
                        onClick={() => clearCompletedTasks()}
                        className="text-muted-foreground hover:text-foreground hover:bg-transparent!"
                    >
                        <ClearCheckedIcon size={14}/>
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        disabled={totalCount === 0}
                        onClick={() => clearTasks()}
                        className="text-muted-foreground hover:text-destructive hover:bg-transparent!"
                    >
                        <ClearIcon size={14}/>
                    </Button>
                </div>
            </div>
        </Card>
    )
}