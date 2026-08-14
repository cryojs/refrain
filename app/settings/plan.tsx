import {TimerPlan} from "@/context/timer/types"
import {Card} from "@/components/ui/card";
import {Button} from "@/components/ui/button";
import {SquarePen as EditIcon, Trash2 as DeleteIcon} from "lucide-react";

type PlanProps = {
    plan: TimerPlan,
    startEdit: (plan: TimerPlan) => void,
    deletePlan: (id: string) => void
};

export function Plan({plan, startEdit, deletePlan}: PlanProps) {
    return (
        <Card size="sm" className="flex-row items-center justify-between px-6">
            <div>
                <p className="font-medium mb-1">{plan.name}</p>
                <p className="text-sm text-muted-foreground">
                    {plan.studyMinutes}m study · {plan.shortBreakMinutes}m short break ·{" "}
                    {plan.longBreakMinutes}m long break · long break every{" "}
                    {plan.shortBreaksUntilLong} short breaks
                </p>
            </div>
            <div className="flex flex-col gap-2">
                <Button size="sm" variant="outline" onClick={() => startEdit(plan)}>
                    <EditIcon />
                </Button>
                <Button size="sm" variant="destructive" onClick={() => deletePlan(plan.id)}>
                    <DeleteIcon />
                </Button>
            </div>
        </Card>
    )
}