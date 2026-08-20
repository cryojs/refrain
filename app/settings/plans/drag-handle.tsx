import { GripVertical as GripIcon } from "lucide-react"

type DragHandleProps = {
    attributes: React.HTMLAttributes<HTMLButtonElement>
    listeners: Record<string, Function> | undefined
}

export function DragHandle({ attributes, listeners }: DragHandleProps) {
    return (
        <button
            type="button"
            className="flex cursor-grab touch-none items-center px-1 text-muted-foreground active:cursor-grabbing"
            {...attributes}
            {...listeners}
        >
            <GripIcon size={18} />
        </button>
    )
}