"use client"

import {useRef, useCallback, useSyncExternalStore} from "react"
import {
    Label,
    PolarAngleAxis,
    PolarGrid,
    PolarRadiusAxis,
    RadialBar,
    RadialBarChart,
} from "recharts"
import {
    ChartContainer,
    type ChartConfig,
} from "@/components/ui/chart"

const chartConfig = {
    secondsLeft: {
        label: "Seconds Left",
    },
    safari: {
        label: "Safari",
        color: "var(--color-primary)",
    },
} satisfies ChartConfig

const timer = {
    innerRadius: 150,
    outerRadius: 180,
    startAngle: -90,
    endAngle: 270,
}

const barThickness = timer.outerRadius - timer.innerRadius // 40
const barCornerRadius = barThickness / 2

function formatTime(totalSeconds: number) {
    const h = Math.floor(totalSeconds / 60**2)
    totalSeconds -= h * 60**2

    const m = Math.floor(totalSeconds / 60)
    const s = Math.floor(totalSeconds - m * 60)

    if (h) return `${h}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`
    return `${m}:${s.toString().padStart(2, "0")}`
}

const RADIAN = Math.PI / 180

function polarToCartesian(cx: number, cy: number, radius: number, angleDeg: number) {
    return {
        x: cx + radius * Math.cos(-RADIAN * angleDeg),
        y: cy + radius * Math.sin(-RADIAN * angleDeg),
    }
}

function useNow(active: boolean) {
    const timeRef = useRef<number | null>(null)

    const getSnapshot = useCallback(() => timeRef.current, [])

    const subscribe = useCallback((callback: () => void) => {
        if (!active) return () => {
        }
        let frame: number
        const loop = () => {
            timeRef.current = Date.now()
            callback()
            frame = requestAnimationFrame(loop)
        }
        loop()
        return () => cancelAnimationFrame(frame)
    }, [active])

    return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}

interface TimerProps {
    secondsLeft: number
    totalSeconds: number
    label: string
    isRunning: boolean
    phaseEndAt: number | null
    pausedRemainingMs: number | null
}

export default function Timer({secondsLeft, totalSeconds, label, isRunning, phaseEndAt, pausedRemainingMs}: TimerProps) {
    const idleDisplaySeconds = pausedRemainingMs !== null ? pausedRemainingMs / 1000 : secondsLeft

    const active = isRunning && phaseEndAt !== null
    const now = useNow(active)

    const displaySeconds =
        active && now !== null
            ? Math.max(0, (phaseEndAt - now) / 1000)
            : idleDisplaySeconds

    const fraction = totalSeconds > 0 ? displaySeconds / totalSeconds : 0
    const knobAngle = timer.startAngle + fraction * (timer.endAngle - timer.startAngle)
    const knobRadius = (timer.innerRadius + timer.outerRadius) / 2

    const minAngleDeg = 3
    const totalAngleSweep = Math.abs(timer.endAngle - timer.startAngle)
    const minVisibleSeconds = totalSeconds * (minAngleDeg / totalAngleSweep)

    const visibleSeconds = displaySeconds > 0
        ? Math.max(displaySeconds, minVisibleSeconds)
        : 0

    const fadeStartSeconds = minVisibleSeconds * 20
    const barOpacity = displaySeconds >= fadeStartSeconds ? 1 : Math.max(0, displaySeconds / fadeStartSeconds)
    const barOpacityPercent = Math.round(barOpacity * 100)

    const chartData = [
        {
            browser: "safari",
            secondsLeft: visibleSeconds,
            fill: `color-mix(in oklch, var(--color-safari) ${barOpacityPercent}%, transparent)`,
        },
    ]

    const knobSize = barCornerRadius
    const knobStrokeWidth = 4
    const knobStyling = "fill-sidebar-primary-foreground stroke-primary"

    return (
        <div className={"w-dvw"}>
            <ChartContainer
                config={chartConfig}
                className="mx-auto aspect-square max-h-100"
            >
                <RadialBarChart
                    data={chartData}
                    startAngle={timer.startAngle}
                    endAngle={timer.endAngle}
                    outerRadius={timer.outerRadius}
                    innerRadius={timer.innerRadius}
                >
                    <PolarAngleAxis
                        type="number"
                        domain={[0, totalSeconds]}
                        dataKey="secondsLeft"
                        tick={false}
                        axisLine={false}
                    />
                    <PolarGrid
                        gridType="circle"
                        radialLines={false}
                        stroke="none"
                        className="first:fill-muted last:fill-background"
                        polarRadius={[timer.outerRadius, timer.innerRadius]}
                    />
                    <RadialBar
                        dataKey="secondsLeft"
                        background
                        cornerRadius={barCornerRadius}
                        isAnimationActive={false}
                    />
                    <PolarRadiusAxis
                        tick={false}
                        tickLine={false}
                        axisLine={false}
                    >
                        <Label
                            content={({viewBox}) => {
                                if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                                    const cx = viewBox.cx ?? 0
                                    const cy = viewBox.cy ?? 0
                                    const knob = polarToCartesian(cx, cy, knobRadius, knobAngle)
                                    return (
                                        <>
                                            <text
                                                x={cx}
                                                y={cy}
                                                textAnchor="middle"
                                                dominantBaseline="middle"
                                            >
                                                <tspan
                                                    x={cx}
                                                    y={cy}
                                                    className="fill-foreground text-4xl font-bold"
                                                >
                                                    {formatTime(displaySeconds)}
                                                </tspan>
                                                <tspan
                                                    x={cx}
                                                    y={cy + 24}
                                                    className="fill-muted-foreground"
                                                >
                                                    {label}
                                                </tspan>
                                            </text>
                                            <circle
                                                cx={knob.x}
                                                cy={knob.y}
                                                r={knobSize}
                                                className={knobStyling}
                                                strokeWidth={knobStrokeWidth}
                                            />
                                        </>
                                    )
                                }
                            }}
                        />
                    </PolarRadiusAxis>
                </RadialBarChart>
            </ChartContainer>
        </div>
    )
}