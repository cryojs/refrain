"use client"

import {useEffect, useRef} from "react"
import confetti from "canvas-confetti"
import {useTimer} from "./timer-context"
import {useSettings} from "@/contexts/settings/settings-context";

const WORK_DONE_SOUND = "/sounds/work-done.mp3"
const BREAK_DONE_SOUND = "/sounds/break-done.mp3"

// Hardcoded colors for confetti (didn't want to deal with conversion)
const CONFETTI_COLORS = ["#005F5A", "#00A89F", "#8FE3DB"];

function playSound(src: string, volume: number) {
    const audio = new Audio(src)
    audio.volume = volume
    
    audio.play().catch(() => {
        // ignore, assumed audio plays
    })
}

export function PhaseCompleteEffects() {
    const {phaseJustEnded, lastEndedPhase} = useTimer()
    const prevJustEnded = useRef(phaseJustEnded)
    const isFirstRun = useRef(true)
    const {sfxVolume} = useSettings()

    useEffect(() => {
        if (isFirstRun.current) {
            isFirstRun.current = false
            prevJustEnded.current = phaseJustEnded
            return // never fire on page switch in
        }

        if (phaseJustEnded && !prevJustEnded.current) {
            if (lastEndedPhase === "study") {
                playSound(WORK_DONE_SOUND, sfxVolume)
                confetti({
                    particleCount: 100,
                    spread: 120,
                    origin: {y: 0.8},
                    colors: CONFETTI_COLORS,
                })
            } else if (lastEndedPhase === "short-break" || lastEndedPhase === "long-break") {
                playSound(BREAK_DONE_SOUND, sfxVolume)
            }
        }
        prevJustEnded.current = phaseJustEnded
    }, [phaseJustEnded, lastEndedPhase, sfxVolume])

    return null
}