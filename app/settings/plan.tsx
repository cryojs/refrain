import { TimerPlan } from "@/lib/timer/types"

import {Card} from "@/components/ui/card";
import {Button} from "@/components/ui/button";

type PlanProps = {
    p: TimerPlan,
    startEdit: (plan: TimerPlan) => void,
    deletePlan: (id: string) => void
};

export function Plan({p, startEdit, deletePlan}: PlanProps) {
    return (
        <Card size="sm" className="flex-row items-center justify-between px-6">
            <div>
                <p className="font-medium">{p.name}</p>
                <p className="text-sm text-muted-foreground">
                    {p.studyMinutes}m study · {p.shortBreakMinutes}m short break ·{" "}
                    {p.longBreakMinutes}m long break · long break every{" "}
                    {p.shortBreaksUntilLong} short breaks
                </p>
            </div>
            <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => startEdit(p)}>
                    Edit
                </Button>
                <Button size="sm" variant="destructive" onClick={() => deletePlan(p.id)}>
                    Delete
                </Button>
            </div>
        </Card>
    )
}