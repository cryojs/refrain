"use client"

import {useState} from "react"
import {Button} from "@/components/ui/button"
import {useTimer} from "@/context/timer/timer-context"
import {DEFAULT_PLAN, TimerPlan} from "@/context/timer/types"

import {PlanSettings} from "./plan-settings"
import {Plan} from './plan'

type PlanForm = Omit<TimerPlan, "id">

function emptyForm(): PlanForm {
    return {...DEFAULT_PLAN, name: ""}
}

const inputClass = "rounded-md border border-border bg-background px-3 py-2 text-sm"

export default function Settings() {
    const {plans, addPlan, updatePlan, deletePlan} = useTimer()
    const [editingId, setEditingId] = useState<string | null>(null)
    const [isCreating, setIsCreating] = useState(false)
    const [form, setForm] = useState<PlanForm>(emptyForm())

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
        <div className="mx-auto flex w-full max-w-lg flex-col gap-6 px-6 py-6">
            <h1 className="text-2xl font-bold">Timer Plans</h1>

            <div className="flex flex-col gap-3">
                {plans.map((plan) => (
                    (!isCreating && editingId === plan.id) ? (
                        <PlanSettings
                            key={plan.id}
                            inputClass={inputClass}
                            form={form}
                            setForm={setForm}
                            save={save}
                            editingId={editingId}
                            cancel={cancel}
                        />
                    ) : (
                        <Plan
                            key={plan.id}
                            plan={plan}
                            startEdit={startEdit}
                            deletePlan={deletePlan}
                        />
                    )
                ))}
                {plans.length === 0 && (
                    <p className="text-sm text-muted-foreground">No plans yet, create one below to get started.</p>
                )}
            </div>

            {isCreating ? (
                <PlanSettings
                    inputClass={inputClass}
                    form={form}
                    setForm={setForm}
                    save={save}
                    editingId={editingId}
                    cancel={cancel}
                />
            ) : (
                <Button variant="outline" onClick={startCreate}>
                    + New plan
                </Button>
            )}
        </div>
    )
}
