import {Card} from "@/components/ui/card";
import {Button} from "@/components/ui/button";
import {TimerPlan} from "@/contexts/timer/types";
import {Dispatch, SetStateAction} from "react";
import {Field, FieldGroup, FieldLabel} from "@/components/ui/field";
import {Input} from "@/components/ui/input";
import {Separator} from "@/components/ui/separator";

type PlanForm = Omit<TimerPlan, "id">

type PlanSettingsProps = {
    form: PlanForm,
    setForm: Dispatch<SetStateAction<PlanForm>>,
    save: () => void,
    editingId: string | null,
    cancel: () => void,
}

function toIntegerString(value: string) {
    return value.replace(/\D/g, "");
}

function clampToMin(value: number, min: number) {
    return Number.isNaN(value) || value < min ? min : value;
}

export function PlanSettings({form, setForm, save, editingId, cancel}: PlanSettingsProps) {
    return (
        <Card className="flex items-center">
            <FieldGroup className="grid px-6 grid-cols-2 gap-6">
                <Field className="col-span-2">
                    <FieldLabel> {editingId ? "Plan name" : "New plan name"} </FieldLabel>
                    <Input
                        value={form.name}
                        onChange={(e) => setForm({...form, name: e.target.value})}
                    />
                </Field>
                <Field>
                    <FieldLabel>Study period (minutes)</FieldLabel>
                    <Input
                        type="text"
                        inputMode="numeric"
                        value={form.studyMinutes}
                        onChange={(e) =>
                            setForm({...form, studyMinutes: Number(toIntegerString(e.target.value))})
                        }
                        onBlur={() =>
                            setForm({...form, studyMinutes: clampToMin(form.studyMinutes, 1)})
                        }
                    />
                </Field>
                <Field>
                    <FieldLabel>Short breaks until long</FieldLabel>
                    <Input
                        type="text"
                        inputMode="numeric"
                        value={form.shortBreaksUntilLong}
                        onChange={(e) =>
                            setForm({...form, shortBreaksUntilLong: Number(toIntegerString(e.target.value))})
                        }
                        onBlur={() =>
                            setForm({...form, shortBreaksUntilLong: clampToMin(form.shortBreaksUntilLong, 1)})
                        }
                    />
                </Field>
                <Field>
                    <FieldLabel>Short break (minutes)</FieldLabel>
                    <Input
                        type="text"
                        inputMode="numeric"
                        value={form.shortBreakMinutes}
                        onChange={(e) =>
                            setForm({...form, shortBreakMinutes: Number(toIntegerString(e.target.value))})
                        }
                        onBlur={() =>
                            setForm({...form, shortBreakMinutes: clampToMin(form.shortBreakMinutes, 1)})
                        }
                    />
                </Field>
                <Field>
                    <FieldLabel>Long break (minutes)</FieldLabel>
                    <Input
                        type="text"
                        inputMode="numeric"
                        value={form.longBreakMinutes}
                        onChange={(e) =>
                            setForm({...form, longBreakMinutes: Number(toIntegerString(e.target.value))})
                        }
                        onBlur={() =>
                            setForm({...form, longBreakMinutes: clampToMin(form.longBreakMinutes, 1)})
                        }
                    />
                </Field>
                <Separator className="col-span-2"/>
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