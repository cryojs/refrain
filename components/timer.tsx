"use client"

import {useEffect, useRef, useState} from "react"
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

// Timer Sizes
const timer = {
    innerRadius: 150,
    outerRadius: 180,
    startAngle: -90,
    endAngle: 270,
}

const barThickness = timer.outerRadius - timer.innerRadius // 40
const barCornerRadius = barThickness / 2

function formatTime(totalSeconds: number) {
    const m = Math.floor(totalSeconds / 60)
    const s = Math.floor(totalSeconds % 60)
    return `${m}:${s.toString().padStart(2, "0")}`
}

// Same conversion recharts uses internally to place elements on the ring
const RADIAN = Math.PI / 180

function polarToCartesian(cx: number, cy: number, radius: number, angleDeg: number) {
    return {
        x: cx + radius * Math.cos(-RADIAN * angleDeg),
        y: cy + radius * Math.sin(-RADIAN * angleDeg),
    }
}

interface TimerProps {
    secondsLeft: number
    totalSeconds: number
    label: string
    isRunning: boolean
}

export default function Timer({secondsLeft, totalSeconds, label, isRunning}: TimerProps) {
    const [displaySeconds, setDisplaySeconds] = useState(secondsLeft)
    const displayRef = useRef(secondsLeft)
    const syncRef = useRef({value: secondsLeft, time: performance.now()})

    function updateDisplay(value: number) {
        displayRef.current = value
        setDisplaySeconds(value)
    }

    // Resync whenever the real tick advances
    useEffect(() => {
        syncRef.current = {value: secondsLeft, time: performance.now()}
        updateDisplay(secondsLeft)
    }, [secondsLeft])

    // Interpolate between ticks while running
    useEffect(() => {
        if (!isRunning) return

        // Resume from exactly where the frozen display value was, timestamped now
        syncRef.current = {value: displayRef.current, time: performance.now()}

        let frame: number
        const step = () => {
            const elapsed = (performance.now() - syncRef.current.time) / 1000
            updateDisplay(Math.max(0, syncRef.current.value - elapsed))
            frame = requestAnimationFrame(step)
        }
        frame = requestAnimationFrame(step)
        return () => cancelAnimationFrame(frame)
    }, [isRunning])

    const chartData = [
        {
            browser: "safari",
            secondsLeft: displaySeconds,
            fill: "var(--color-safari)",
        },
    ]

    const fraction = totalSeconds > 0 ? displaySeconds / totalSeconds : 0
    const knobAngle = timer.startAngle + fraction * (timer.endAngle - timer.startAngle)
    const knobRadius = (timer.innerRadius + timer.outerRadius) / 2

    const knobSize = barCornerRadius // radius of the knob itself (above variable for positioning)
    const knobStrokeWidth = 4
    const knobStyling = "fill-sidebar-primary-foreground stroke-primary"

    return (
        <div className={"w-dvw"}>
            <ChartContainer
                config={chartConfig}
                className="mx-auto aspect-square max-h-[400px]"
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