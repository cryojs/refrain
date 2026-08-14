import {Card} from "@/components/ui/card"
import {Button} from "@/components/ui/button"
import {TimerPlan} from "@/context/timer/types"
import {Dispatch, SetStateAction} from "react";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"

type PlanForm = Omit<TimerPlan, "id">

type PlanSettingsProps = {
    form: PlanForm,
    setForm: Dispatch<SetStateAction<PlanForm>>,
    save: () => void,
    editingId: string | null,
    cancel: () => void,
}

export function PlanSettings({form, setForm, save, editingId, cancel}: PlanSettingsProps) {
    return (
        <Card className="flex items-center">
            <FieldGroup className="grid px-6 grid-cols-2 gap-6">
                <Field className="col-span-2">
                    <FieldLabel>Plan name</FieldLabel>
                    <Input
                        value={form.name}
                        onChange={(e) => setForm({...form, name: e.target.value})}
                    />
                </Field>
                <Field>
                    <FieldLabel>Study period (min.)</FieldLabel>
                    <Input
                        type="number"
                        min={1}
                        value={form.studyMinutes}
                        onChange={(e) => setForm({...form, studyMinutes: Number(e.target.value)})}
                    />
                </Field>
                <Field>
                    <FieldLabel>Short breaks until long</FieldLabel>
                    <Input
                        type="number"
                        min={1}
                        value={form.shortBreaksUntilLong}
                        onChange={(e) => setForm({...form, shortBreaksUntilLong: Number(e.target.value)})}
                    />
                </Field>
                <Field>
                    <FieldLabel>Short break (min.)</FieldLabel>
                    <Input
                        type="number"
                        min={1}
                        value={form.shortBreakMinutes}
                        onChange={(e) => setForm({...form, shortBreakMinutes: Number(e.target.value)})}
                    />
                </Field>
                <Field>
                    <FieldLabel>Long break (min.)</FieldLabel>
                    <Input
                        type="number"
                        min={1}
                        value={form.longBreakMinutes}
                        onChange={(e) => setForm({...form, longBreakMinutes: Number(e.target.value)})}
                    />
                </Field>
                <Separator className="col-span-2" />
                <Field>
                    <Button onClick={save}>
                        {editingId ? "Save changes" : "Create plan"}
                    </Button>
                </Field>
                <Field>
                    <Button variant="outline" onClick={cancel}>
                        Cancel
                    </Button>
                </Field>
            </FieldGroup>
        </Card>
    )
}