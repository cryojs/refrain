"use client"

import React, { useState } from "react";
import { useTimer } from "@/contexts/timer/timer-context";
import {closestCenter, DndContext, DragEndEvent, PointerSensor, useSensor, useSensors} from "@dnd-kit/core";
import {SortableContext, verticalListSortingStrategy} from "@dnd-kit/sortable";
import {Plus as PlusIcon} from "lucide-react";

import {PlanSettings} from "@/app/settings/plans/plan-settings";
import {SortablePlanItem} from "@/app/settings/plans/sortable-plan-item";
import {Button} from "@/components/ui/button";
import {DEFAULT_PLAN, TimerPlan} from "@/contexts/timer/types";

type PlanForm = Omit<TimerPlan, "id">

function emptyForm(): PlanForm {
    return { ...DEFAULT_PLAN, name: "" }
}

export function PlansSettings() {
    const { plans, addPlan, updatePlan, deletePlan, reorderPlans } = useTimer()
    const [editingId, setEditingId] = useState<string | null>(null)
    const [isCreating, setIsCreating] = useState(false)
    const [form, setForm] = useState<PlanForm>(emptyForm())

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: { distance: 4 },
        })
    )

    function handleDragEnd(event: DragEndEvent) {
        const { active, over } = event
        if (!over || active.id === over.id) return

        const fromIndex = plans.findIndex((p) => p.id === active.id)
        const toIndex = plans.findIndex((p) => p.id === over.id)
        if (fromIndex === -1 || toIndex === -1) return

        reorderPlans(fromIndex, toIndex)
    }

    function startEdit(plan: TimerPlan) {
        setEditingId(plan.id)
        setIsCreating(false)
        setForm({
            name: plan.name,
            studyMinutes: plan.studyMinutes,
            shortBreakMinutes: plan.shortBreakMinutes,
            longBreakMinutes: plan.longBreakMinutes,
            shortBreaksUntilLong: plan.shortBreaksUntilLong,
        })
    }

    function startCreate() {
        setEditingId(null)
        setIsCreating(true)
        setForm(emptyForm())
    }

    function cancel() {
        setEditingId(null)
        setIsCreating(false)
        setForm(emptyForm())
    }

    function save() {
        if (!form.name.trim()) return
        if (editingId) updatePlan(editingId, form)
        else addPlan(form)
        cancel()
    }

    return (
        <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-4">
                <DndContext
                    id="plans-list-dnd-context"
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    onDragEnd={handleDragEnd}
                >
                    <SortableContext
                        items={plans.map((p) => p.id)}
                        strategy={verticalListSortingStrategy}
                    >
                        {plans.map((plan) => (
                            (!isCreating && editingId === plan.id) ? (
                                <PlanSettings
                                    key={plan.id}
                                    form={form}
                                    setForm={setForm}
                                    save={save}
                                    editingId={editingId}
                                    cancel={cancel}
                                />
                            ) : (
                                <SortablePlanItem
                                    key={plan.id}
                                    plan={plan}
                                    startEdit={startEdit}
                                    deletePlan={deletePlan}
                                />
                            )
                        ))}
                    </SortableContext>
                </DndContext>

                {plans.length === 0 && (
                    <p className="text-sm text-muted-foreground">No plans yet, create one below to get started.</p>
                )}
            </div>

            {isCreating ? (
                <PlanSettings
                    form={form}
                    setForm={setForm}
                    save={save}
                    editingId={editingId}
                    cancel={cancel}
                />
            ) : (
                <Button variant="outline" onClick={startCreate}>
                    <PlusIcon /> New plan
                </Button>
            )}
        </div>
    )
}