"use client"

import Timer from "@/components/timer"
import { Button } from "@/components/ui/button"
import { useTimer } from "@/lib/timer/timer-context"
import { PHASE_LABELS, phaseSeconds } from "@/lib/timer/types"

export default function Home() {
    const {
        plans,
        activePlanId,
        activePlan,
        phase,
        secondsLeft,
        isRunning,
        selectPlan,
        start,
        pause,
        reset,
        hardReset,
    } = useTimer()

    const totalSeconds = activePlan ? phaseSeconds(activePlan, phase) : 0

    return (
        <div className={"flex flex-col h-dvh justify-center items-center mx-6 my-2 gap-6"}>
            <select
                className="rounded-md border border-border bg-background px-3 py-2 text-sm"
                value={activePlanId ?? ""}
                onChange={(e) => selectPlan(e.target.value)}
            >
                <option value="" disabled>
                    Select a plan
                </option>
                {plans.map((p) => (
                    <option key={p.id} value={p.id}>
                        {p.name}
                    </option>
                ))}
            </select>

            {activePlan ? (
                <Timer
                    secondsLeft={secondsLeft}
                    totalSeconds={totalSeconds}
                    label={PHASE_LABELS[phase]}
                />
            ) : (
                <p className="text-muted-foreground">
                    Create a plan in Settings to get started.
                </p>
            )}

            <div className="flex gap-2">
                {isRunning ? (
                    <Button onClick={pause}>Pause</Button>
                ) : (
                    <Button onClick={start} disabled={!activePlan}>
                        Start
                    </Button>
                )}
                <Button variant="outline" onClick={reset} disabled={!activePlan}>
                    Reset
                </Button>
                <Button variant="destructive" onClick={hardReset} disabled={!activePlan}>
                    Hard Reset
                </Button>
            </div>
        </div>
    );
}
