"use client"

import {useEffect, useRef} from "react"

const timer = {
    innerRadius: 150,
    outerRadius: 180,
    startAngle: -90,
    endAngle: 270,
}

const barThickness = timer.outerRadius - timer.innerRadius // 40
const barCornerRadius = barThickness / 2
const viewBoxSize = timer.outerRadius * 2 + barThickness
const center = viewBoxSize / 2
const progressRadius = (timer.innerRadius + timer.outerRadius) / 2
const circumference = 2 * Math.PI * progressRadius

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

function clamp(value: number, min: number, max: number) {
    return Math.min(Math.max(value, min), max)
}

function timerVisuals(displaySeconds: number, totalSeconds: number) {
    const fraction = totalSeconds > 0 ? clamp(displaySeconds / totalSeconds, 0, 1) : 0

    const minAngleDeg = 3
    const totalAngleSweep = Math.abs(timer.endAngle - timer.startAngle)
    const minVisibleSeconds = totalSeconds * (minAngleDeg / totalAngleSweep)
    const visibleSeconds = displaySeconds > 0
        ? Math.max(displaySeconds, minVisibleSeconds)
        : 0
    const visibleFraction = totalSeconds > 0 ? clamp(visibleSeconds / totalSeconds, 0, 1) : 0

    const fadeStartSeconds = minVisibleSeconds * 20
    const barOpacity = displaySeconds >= fadeStartSeconds
        ? 1
        : fadeStartSeconds > 0
            ? Math.max(0, displaySeconds / fadeStartSeconds)
            : 1

    const knobAngle = timer.startAngle + fraction * (timer.endAngle - timer.startAngle)
    const knob = polarToCartesian(center, center, progressRadius, knobAngle)

    return {
        // SVG circles draw their stroke clockwise, while the knob follows the
        // timer's counterclockwise polar sweep. Use the trailing dash segment
        // so the bar shrinks toward the same point as the knob.
        barOffset: -circumference * (1 - visibleFraction),
        barOpacity,
        knob,
    }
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
    // React only needs to render the text at the timer's normal tick rate. The
    // ring and knob are updated in-place so a running timer does not rebuild a
    // Recharts tree on every animation frame.
    const displaySeconds = active ? secondsLeft : idleDisplaySeconds
    const initialVisuals = timerVisuals(displaySeconds, totalSeconds)
    const progressRef = useRef<SVGCircleElement>(null)
    const knobRef = useRef<SVGCircleElement>(null)

    useEffect(() => {
        if (!active || phaseEndAt === null) return

        let frame: number | null = null
        let cancelled = false

        const update = () => {
            if (cancelled) return

            const remainingSeconds = Math.max(0, (phaseEndAt - Date.now()) / 1000)
            const visuals = timerVisuals(remainingSeconds, totalSeconds)

            if (progressRef.current) {
                progressRef.current.style.strokeDashoffset = String(visuals.barOffset)
                progressRef.current.style.opacity = String(visuals.barOpacity)
            }
            if (knobRef.current) {
                knobRef.current.setAttribute("cx", String(visuals.knob.x))
                knobRef.current.setAttribute("cy", String(visuals.knob.y))
            }

            frame = requestAnimationFrame(update)
        }

        update()

        return () => {
            cancelled = true
            if (frame !== null) cancelAnimationFrame(frame)
        }
    }, [active, phaseEndAt, totalSeconds])

    useEffect(() => {
        if (active && phaseEndAt !== null) return

        const visuals = timerVisuals(displaySeconds, totalSeconds)
        if (progressRef.current) {
            progressRef.current.style.strokeDashoffset = String(visuals.barOffset)
            progressRef.current.style.opacity = String(visuals.barOpacity)
        }
        if (knobRef.current) {
            knobRef.current.setAttribute("cx", String(visuals.knob.x))
            knobRef.current.setAttribute("cy", String(visuals.knob.y))
        }
    }, [active, phaseEndAt, displaySeconds, totalSeconds])

    return (
        <div className={"w-dvw"}>
            <div className="mx-auto aspect-square w-full max-w-100 max-h-100">
                <svg
                    viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
                    className="h-full w-full"
                    role="img"
                    aria-label={`${label}: ${formatTime(displaySeconds)}`}
                >
                    <circle
                        cx={center}
                        cy={center}
                        r={progressRadius}
                        fill="none"
                        stroke="var(--muted)"
                        strokeWidth={barThickness}
                    />
                    <circle
                        ref={progressRef}
                        cx={center}
                        cy={center}
                        r={progressRadius}
                        fill="none"
                        stroke="var(--primary)"
                        strokeWidth={barThickness}
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        strokeDashoffset={initialVisuals.barOffset}
                        opacity={initialVisuals.barOpacity}
                        transform={`rotate(90 ${center} ${center})`}
                    />
                    <text
                        x={center}
                        y={center}
                        textAnchor="middle"
                        dominantBaseline="middle"
                    >
                        <tspan
                            x={center}
                            y={center}
                            className="fill-foreground text-4xl font-bold"
                        >
                            {formatTime(displaySeconds)}
                        </tspan>
                        <tspan
                            x={center}
                            y={center + 24}
                            className="fill-muted-foreground"
                        >
                            {label}
                        </tspan>
                    </text>
                    <circle
                        ref={knobRef}
                        cx={initialVisuals.knob.x}
                        cy={initialVisuals.knob.y}
                        r={barCornerRadius}
                        className="fill-sidebar-primary-foreground stroke-primary"
                        strokeWidth={4}
                    />
                </svg>
            </div>
        </div>
    )
}
