import {useTimer} from "@/contexts/timer/timer-context";
import {PHASE_LABELS, phaseSeconds} from "@/contexts/timer/types";
import {useSettings} from "@/contexts/settings/settings-context";
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select";
import Timer from "@/components/timer/timer";
import {Button} from "@/components/ui/button";
import {
    Pause as PauseIcon,
    Play as PlayIcon,
    RotateCcw as ResetIcon,
    SkipForward as SkipIcon,
    TimerReset as HardResetIcon
} from "lucide-react";
import {ButtonGroup} from "@/components/ui/button-group";
import {PhaseCompleteEffects} from "@/contexts/timer/phase-complete-effects";
import React from "react";

export function TimerSection() {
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
    const {iconsOnly} = useSettings()
    const appClassName = "flex flex-col max-w-48 pt-70 md:pt-0 justify-center items-center gap-2 mx-40"
    const buttonSize = iconsOnly ? "icon" : "default";

    if (plans.length === 0) return (
        <div className={appClassName}>
            <p className="text-muted-foreground">
                Create a plan in Settings to get started.
            </p>
        </div>
    )

    return (
        <div className={appClassName}>
            <Select
                items={plans.map((plan) => ({label: plan.name, value: plan.id}))}
                value={activePlanId}
                onValueChange={(planId: string | null) => {
                    if (planId) selectPlan(planId)
                }}
            >
                <SelectTrigger className="w-full max-w-full">
                    <SelectValue placeholder="Select a plan"/>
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
                    <Button size={buttonSize} onClick={pause}>
                        <PauseIcon/>
                        {!iconsOnly && "Pause"}
                    </Button>
                ) : (
                    <Button size={buttonSize} disabled={!activePlan} onClick={start}>
                        <PlayIcon/>
                        {!iconsOnly && "Start"}
                    </Button>
                )}

                <ButtonGroup>
                    <Button variant="outline" size={buttonSize} disabled={!activePlan} onClick={skip}>
                        <SkipIcon/>
                        {!iconsOnly && "Skip"}
                    </Button>
                    <Button variant="outline" size={buttonSize} disabled={!activePlan} onClick={reset}>
                        <ResetIcon/>
                        {!iconsOnly && "Reset"}
                    </Button>
                    <Button variant="destructive" size={buttonSize} disabled={!activePlan} onClick={hardReset}>
                        <HardResetIcon/>
                        {!iconsOnly && "Hard Reset"}
                    </Button>
                </ButtonGroup>
            </div>

            <PhaseCompleteEffects/>
        </div>
    )
}