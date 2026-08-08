import {Card} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { TimerPlan } from "@/lib/timer/types"
import {Dispatch, SetStateAction} from "react";

type PlanForm = Omit<TimerPlan, "id">

type PlanSettingsProps = {
    inputClass: string,
    form: PlanForm,
    setForm: Dispatch<SetStateAction<PlanForm>>,
    save: () => void,
    editingId: string | null,
    cancel: () => void,
}

export function PlanSettings({inputClass, form, setForm, save, editingId, cancel} : PlanSettingsProps) {
    const labelClass: string = "flex flex-col gap-1 text-sm"
    
    return (
        <Card className="gap-3 px-6">
            <label className={labelClass}>
                Plan name
                <input
                    className={inputClass}
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
            </label>
            <label className={labelClass}>
                Study period (minutes)
                <input
                    type="number"
                    min={1}
                    className={inputClass}
                    value={form.studyMinutes}
                    onChange={(e) => setForm({ ...form, studyMinutes: Number(e.target.value) })}
                />
            </label>
            <label className={labelClass}>
                Short break (minutes)
                <input
                    type="number"
                    min={1}
                    className={inputClass}
                    value={form.shortBreakMinutes}
                    onChange={(e) => setForm({ ...form, shortBreakMinutes: Number(e.target.value) })}
                />
            </label>
            <label className={labelClass}>
                Long break (minutes)
                <input
                    type="number"
                    min={1}
                    className={inputClass}
                    value={form.longBreakMinutes}
                    onChange={(e) => setForm({ ...form, longBreakMinutes: Number(e.target.value) })}
                />
            </label>
            <label className={labelClass}>
                Short breaks until next break is long
                <input
                    type="number"
                    min={1}
                    className={inputClass}
                    value={form.shortBreaksUntilLong}
                    onChange={(e) =>
                        setForm({ ...form, shortBreaksUntilLong: Number(e.target.value) })
                    }
                />
            </label>
            <div className="flex gap-2">
                <Button onClick={save}>{editingId ? "Save changes" : "Create plan"}</Button>
                <Button variant="outline" onClick={cancel}>
                    Cancel
                </Button>
            </div>
        </Card>
    )
}