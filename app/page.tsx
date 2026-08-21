"use client"

import {useTimer} from "@/context/timer/timer-context"
import {PHASE_LABELS, phaseSeconds} from "@/context/timer/types"
import Timer from "@/components/timer"
import {Button} from "@/components/ui/button"
import {Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue} from "@/components/ui/select"
import {PhaseCompleteEffects} from "@/context/timer/phase-complete-effects"
import {ButtonGroup} from "@/components/ui/button-group";
import {
    Play as PlayIcon,
    Pause as PauseIcon,
    SkipForward as SkipIcon,
    RotateCcw as ResetIcon,
    TimerReset as HardResetIcon,
} from "lucide-react";
import {useSettings} from "@/context/settings/settings-context";
import React from "react";
import {Loading} from "@/components/loading";

export default function Home() {
    const {
        plans,
        activePlanId,
        activePlan,
        phase,
        secondsLeft,
        phaseEndAt,
        pausedRemainingMs,
        isRunning,
        selectPlan,
        start,
        pause,
        reset,
        hardReset,
        skip,
    } = useTimer()
    const totalSeconds = activePlan ? phaseSeconds(activePlan, phase) : 0
    const appClassName = "flex flex-col h-dvh justify-center items-center mx-6 my-2 gap-2"
    const {iconsOnly} = useSettings()
    const [mounted, setMounted] = React.useState(false)

    React.useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setMounted(true)
    }, [])

    if (plans.length === 0) return (
        <div className={appClassName}>
            <p className="text-muted-foreground">
                Create a plan in Settings to get started.
            </p>
        </div>
    )

    if (!mounted) return <Loading />

    return (
        <div className={appClassName}>
            <Select
                items={plans.map((plan) => ({ label: plan.name, value: plan.id }))}
                value={activePlanId}
                onValueChange={(planId: string | null) => {
                    if (planId) selectPlan(planId)
                }}
            >
                <SelectTrigger className="w-full max-w-48">
                    <SelectValue placeholder="Select a plan" />
                </SelectTrigger>
                <SelectContent>
                    <SelectGroup>
                        <SelectLabel>Timer Plans</SelectLabel>
                        {plans.map((plan) => (
                            <SelectItem key={plan.id} value={plan.id}>
                                {plan.name}
                            </SelectItem>
                        ))}
                    </SelectGroup>
                </SelectContent>
            </Select>

            <Timer
                secondsLeft={secondsLeft}
                totalSeconds={totalSeconds}
                label={PHASE_LABELS[phase]}
                isRunning={isRunning}
                phaseEndAt={phaseEndAt}
                pausedRemainingMs={pausedRemainingMs}
            />

            <div className="flex gap-2">
                {isRunning ? (
                    <Button onClick={pause}>
                        <PauseIcon />
                        {!iconsOnly && "Pause"}
                    </Button>
                ) : (
                    <Button onClick={start} disabled={!activePlan}>
                        <PlayIcon />
                        {!iconsOnly && "Start"}
                    </Button>
                )}

                <ButtonGroup>
                    <Button variant="outline" onClick={skip} disabled={!activePlan}>
                        <SkipIcon />
                        {!iconsOnly && "Skip"}
                    </Button>
                    <Button variant="outline" onClick={reset} disabled={!activePlan}>
                        <ResetIcon />
                        {!iconsOnly && "Reset"}
                    </Button>
                    <Button variant="destructive" onClick={hardReset} disabled={!activePlan}>
                        <HardResetIcon />
                        {!iconsOnly && "Hard Reset"}
                    </Button>
                </ButtonGroup>
            </div>

            <PhaseCompleteEffects />
        </div>
    );
}