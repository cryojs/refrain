import {TimerPlan} from "@/context/timer/types"

import {Card} from "@/components/ui/card";
import {Button} from "@/components/ui/button";

type PlanProps = {
    plan: TimerPlan,
    startEdit: (plan: TimerPlan) => void,
    deletePlan: (id: string) => void
};

export function Plan({plan, startEdit, deletePlan}: PlanProps) {
    return (
        <Card size="sm" className="flex-row items-center justify-between px-6">
            <div>
                <p className="font-medium">{plan.name}</p>
                <p className="text-sm text-muted-foreground">
                    {plan.studyMinutes}m study · {plan.shortBreakMinutes}m short break ·{" "}
                    {plan.longBreakMinutes}m long break · long break every{" "}
                    {plan.shortBreaksUntilLong} short breaks
                </p>
            </div>
            <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => startEdit(plan)}>
                    Edit
                </Button>
                <Button size="sm" variant="destructive" onClick={() => deletePlan(plan.id)}>
                    Delete
                </Button>
            </div>
        </Card>
    )
}