"use client"

import {useEffect, useRef, type MutableRefObject} from "react"
import confetti from "canvas-confetti"
import {useTimer} from "./timer-context"
import {useSettings} from "@/contexts/settings/settings-context";

const WORK_DONE_SOUND = "/sounds/work-done.mp3"
const BREAK_DONE_SOUND = "/sounds/break-done.mp3"

// Hardcoded colors for confetti (didn't want to deal with conversion)
const CONFETTI_COLORS = ["#005F5A", "#00A89F", "#8FE3DB"];

function disposeAudio(audio: HTMLAudioElement) {
    audio.pause()
    audio.removeAttribute("src")
    audio.load()
}

function playSound(src: string, volume: number, audioRef: MutableRefObject<HTMLAudioElement | null>) {
    if (audioRef.current) {
        disposeAudio(audioRef.current)
        audioRef.current = null
    }

    const audio = new Audio(src)
    audio.volume = volume
    audioRef.current = audio

    const cleanup = () => {
        if (audioRef.current !== audio) return
        audioRef.current = null
        audio.removeEventListener("ended", cleanup)
        audio.removeEventListener("error", cleanup)
        disposeAudio(audio)
    }

    audio.addEventListener("ended", cleanup)
    audio.addEventListener("error", cleanup)
    void audio.play().catch(cleanup)
}

export function PhaseCompleteEffects() {
    const {phaseJustEnded, lastEndedPhase} = useTimer()
    const prevJustEnded = useRef(phaseJustEnded)
    const isFirstRun = useRef(true)
    const audioRef = useRef<HTMLAudioElement | null>(null)
    const {sfxVolume} = useSettings()

    useEffect(() => {
        return () => {
            if (audioRef.current) {
                disposeAudio(audioRef.current)
                audioRef.current = null
            }
            confetti.reset()
        }
    }, [])

    useEffect(() => {
        if (isFirstRun.current) {
            isFirstRun.current = false
            prevJustEnded.current = phaseJustEnded
            return // never fire on page switch in
        }

        if (phaseJustEnded && !prevJustEnded.current) {
            if (lastEndedPhase === "study") {
                playSound(WORK_DONE_SOUND, sfxVolume, audioRef)
                confetti({
                    particleCount: 100,
                    spread: 120,
                    origin: {y: 0.8},
                    colors: CONFETTI_COLORS,
                })
            } else if (lastEndedPhase === "short-break" || lastEndedPhase === "long-break") {
                playSound(BREAK_DONE_SOUND, sfxVolume, audioRef)
            }
        }
        prevJustEnded.current = phaseJustEnded
    }, [phaseJustEnded, lastEndedPhase, sfxVolume])

    return null
}
