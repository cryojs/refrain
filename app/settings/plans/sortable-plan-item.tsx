import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { TimerPlan } from "@/contexts/timer/types"
import { Plan } from "./plan"
import { DragHandle } from "../../../components/drag-handle"
import React from "react";

type SortablePlanItemProps = {
    plan: TimerPlan
    startEdit: (plan: TimerPlan) => void
    deletePlan: (id: string) => void
}

export function SortablePlanItem({ plan, startEdit, deletePlan }: SortablePlanItemProps) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: plan.id })

    const style: React.CSSProperties = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
    }

    return (
        <div ref={setNodeRef} style={style} className="group relative">
            <div className="absolute top-1/2 -left-7 -translate-y-1/2 opacity-0 transition-opacity group-hover:opacity-100">
                <DragHandle attributes={attributes} listeners={listeners} />
            </div>
            <Plan plan={plan} startEdit={startEdit} deletePlan={deletePlan} />
        </div>
    )
}