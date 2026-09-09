"use client"

import React, {createContext, useContext, useEffect, useMemo, useReducer, useRef} from "react"
import {DEFAULT_PLAN, phaseSeconds, TimerPhase, TimerPlan} from "./types"
import { arrayMove } from "@dnd-kit/sortable"
import { useStats } from "@/contexts/stats/stats-context"

const STORAGE_KEY = "refrain-timer-state"

interface TimerState {
    plans: TimerPlan[]
    activePlanId: string | null
    phase: TimerPhase
    secondsLeft: number
    phaseEndAt: number | null // ms
    pausedRemainingMs: number | null
    isRunning: boolean
    completedShortBreaks: number
    cycleCount: number
    phaseJustEnded: boolean
    lastEndedPhase: TimerPhase | null
    /** Minutes of a study phase that just finished (not skipped), null when nothing to log */
    lastCompletedFocusMinutes: number | null
}

function makeId() {
    return typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : Math.random().toString(36).slice(2)
}

function initialState(): TimerState {
    const id = makeId()
    const plan: TimerPlan = {id, ...DEFAULT_PLAN}
    return {
        plans: [plan],
        activePlanId: id,
        phase: "study",
        secondsLeft: phaseSeconds(plan, "study"),
        phaseEndAt: null,
        pausedRemainingMs: null,
        isRunning: false,
        completedShortBreaks: 0,
        cycleCount: 0,
        phaseJustEnded: false,
        lastEndedPhase: null,
        lastCompletedFocusMinutes: null,
    }
}

function advancePhase(
    state: TimerState,
    plan: TimerPlan
): Pick<TimerState, "phase" | "secondsLeft" | "completedShortBreaks" | "cycleCount"> {
    if (state.phase === "study") {
        const willBeLong = state.completedShortBreaks + 1 >= plan.shortBreaksUntilLong
        const nextPhase: TimerPhase = willBeLong ? "long-break" : "short-break"
        return {
            phase: nextPhase,
            secondsLeft: phaseSeconds(plan, nextPhase),
            completedShortBreaks: state.completedShortBreaks,
            cycleCount: state.cycleCount + 1,
        }
    }
    if (state.phase === "short-break") {
        return {
            phase: "study",
            secondsLeft: phaseSeconds(plan, "study"),
            completedShortBreaks: state.completedShortBreaks + 1,
            cycleCount: state.cycleCount,
        }
    }
    return {
        phase: "study",
        secondsLeft: phaseSeconds(plan, "study"),
        completedShortBreaks: 0,
        cycleCount: state.cycleCount,
    }
}

type Action =
    | { type: "ADD_PLAN"; plan: Omit<TimerPlan, "id"> }
    | { type: "UPDATE_PLAN"; id: string; plan: Omit<TimerPlan, "id"> }
    | { type: "DELETE_PLAN"; id: string }
    | { type: "REORDER_PLANS"; fromIndex: number; toIndex: number }
    | { type: "SELECT_PLAN"; id: string }
    | { type: "START" }
    | { type: "PAUSE" }
    | { type: "RESET" }
    | { type: "HARD_RESET" }
    | { type: "SKIP" }
    | { type: "TICK" }
    | { type: "HYDRATE"; state: TimerState }
    | { type: "ACK_FOCUS_LOGGED" }

function activePlanOf(state: TimerState): TimerPlan | null {
    return state.plans.find((p) => p.id === state.activePlanId) ?? null
}

function isCountdownOnlyChange(previous: TimerState, current: TimerState) {
    return previous.isRunning &&
        current.isRunning &&
        previous.plans === current.plans &&
        previous.activePlanId === current.activePlanId &&
        previous.phase === current.phase &&
        previous.phaseEndAt === current.phaseEndAt &&
        previous.pausedRemainingMs === current.pausedRemainingMs &&
        previous.completedShortBreaks === current.completedShortBreaks &&
        previous.cycleCount === current.cycleCount &&
        previous.phaseJustEnded === current.phaseJustEnded &&
        previous.lastEndedPhase === current.lastEndedPhase &&
        previous.lastCompletedFocusMinutes === current.lastCompletedFocusMinutes &&
        previous.secondsLeft !== current.secondsLeft
}

function reducer(state: TimerState, action: Action): TimerState {
    switch (action.type) {
        case "HYDRATE":
            return action.state

        case "ADD_PLAN": {
            const id = makeId()
            const plans = [...state.plans, {id, ...action.plan}]
            if (!state.activePlanId) {
                return {
                    ...state,
                    plans,
                    activePlanId: id,
                    phase: "study",
                    secondsLeft: phaseSeconds({id, ...action.plan}, "study"),
                }
            }
            return {...state, plans}
        }

        case "UPDATE_PLAN": {
            const plans = state.plans.map((p) =>
                p.id === action.id ? {id: action.id, ...action.plan} : p
            )
            if (state.activePlanId === action.id && !state.isRunning) {
                const updated = plans.find((p) => p.id === action.id)!
                return {...state, plans, secondsLeft: phaseSeconds(updated, state.phase)}
            }
            return {...state, plans}
        }

        case "DELETE_PLAN": {
            const plans = state.plans.filter((p) => p.id !== action.id)
            if (state.activePlanId !== action.id) return {...state, plans}
            const next = plans[0] ?? null
            return {
                ...state,
                plans,
                activePlanId: next?.id ?? null,
                phase: "study",
                secondsLeft: next ? phaseSeconds(next, "study") : 0,
                phaseEndAt: null,
                isRunning: false,
                completedShortBreaks: 0,
                cycleCount: 0,
            }
        }

        case "REORDER_PLANS": {
            const plans = arrayMove(state.plans, action.fromIndex, action.toIndex)
            return {...state, plans}
        }

        case "SELECT_PLAN": {
            const plan = state.plans.find((p) => p.id === action.id)
            if (!plan) return state
            return {
                ...state,
                activePlanId: action.id,
                phase: "study",
                secondsLeft: phaseSeconds(plan, "study"),
                phaseEndAt: null,
                isRunning: false,
                completedShortBreaks: 0,
                cycleCount: 0,
                phaseJustEnded: false,
            }
        }

        case "START": {
            if (!state.activePlanId) return state
            const remainingMs = state.pausedRemainingMs ?? state.secondsLeft * 1000
            return {
                ...state,
                isRunning: true,
                phaseJustEnded: false,
                phaseEndAt: Date.now() + remainingMs,
                pausedRemainingMs: null,
            }
        }

        case "PAUSE": {
            if (!state.isRunning || state.phaseEndAt === null) return {...state, isRunning: false}
            const remainingMs = Math.max(0, state.phaseEndAt - Date.now())
            return {
                ...state,
                isRunning: false,
                secondsLeft: Math.floor(remainingMs / 1000),
                pausedRemainingMs: remainingMs,
                phaseEndAt: null,
            }
        }

        case "RESET": {
            const plan = activePlanOf(state)
            if (!plan) return state
            return {
                ...state,
                isRunning: false,
                phaseEndAt: null,
                pausedRemainingMs: null,
                secondsLeft: phaseSeconds(plan, state.phase)
            }
        }

        case "HARD_RESET": {
            const plan = activePlanOf(state)
            if (!plan) return state
            return {
                ...state,
                isRunning: false,
                phase: "study",
                phaseEndAt: null,
                pausedRemainingMs: null,
                secondsLeft: phaseSeconds(plan, "study"),
                completedShortBreaks: 0,
                cycleCount: 0,
                phaseJustEnded: false,
            }
        }

        case "TICK": {
            if (state.phaseEndAt === null) return state
            const remainingMs = state.phaseEndAt - Date.now()

            if (remainingMs > 0) {
                const secondsLeft = Math.floor(remainingMs / 1000)
                if (secondsLeft === state.secondsLeft) return state
                return {...state, secondsLeft}
            }

            const plan = activePlanOf(state)
            if (!plan) return {...state, isRunning: false, phaseEndAt: null}

            // Only a naturally-finished study phase counts as focused time
            const completedFocusMinutes = state.phase === "study" ? phaseSeconds(plan, "study") / 60 : null

            return {
                ...state,
                ...advancePhase(state, plan),
                isRunning: false,
                phaseEndAt: null,
                phaseJustEnded: true,
                lastEndedPhase: state.phase,
                lastCompletedFocusMinutes: completedFocusMinutes,
            }
        }

        case "SKIP": {
            const plan = activePlanOf(state)
            if (!plan) return state
            // Skipped phases are not logged as focused time
            return {
                ...state,
                ...advancePhase(state, plan),
                isRunning: false,
                phaseEndAt: null,
                pausedRemainingMs: null,
                phaseJustEnded: true,
                lastEndedPhase: state.phase,
            }
        }

        case "ACK_FOCUS_LOGGED":
            return {...state, lastCompletedFocusMinutes: null}

        default:
            return state
    }
}

interface TimerContextValue extends TimerState {
    activePlan: TimerPlan | null
    addPlan: (plan: Omit<TimerPlan, "id">) => void
    updatePlan: (id: string, plan: Omit<TimerPlan, "id">) => void
    deletePlan: (id: string) => void
    reorderPlans: (fromIndex: number, toIndex: number) => void
    selectPlan: (id: string) => void
    start: () => void
    pause: () => void
    reset: () => void
    hardReset: () => void
    skip: () => void
}

const TimerContext = createContext<TimerContextValue | null>(null)

export function TimerProvider({children}: { children: React.ReactNode }) {
    const [state, dispatch] = useReducer(reducer, undefined, initialState)
    const hydrated = useRef(false)
    const lastPersistedState = useRef<TimerState | null>(null)
    const { addSession } = useStats()

    useEffect(() => {
        if (hydrated.current) return
        hydrated.current = true
        try {
            const raw = window.localStorage.getItem(STORAGE_KEY)
            if (raw) {
                const saved = JSON.parse(raw) as TimerState
                dispatch({
                    type: "HYDRATE",
                    state: {
                        ...saved,
                        isRunning: false,
                        phaseJustEnded: false,
                        lastCompletedFocusMinutes: null,
                    },
                })
            }
        } catch {
            // ignore corrupt storage
        }
    }, [])

    useEffect(() => {
        if (lastPersistedState.current && isCountdownOnlyChange(lastPersistedState.current, state)) {
            return
        }

        lastPersistedState.current = state
        try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
        } catch {
            // ignore quota errors
        }
    }, [state])

    useEffect(() => {
        if (!state.isRunning || state.phaseEndAt === null) return

        const phaseEndAt = state.phaseEndAt
        let timeoutId: number | null = null
        let cancelled = false

        const scheduleNextTick = () => {
            if (cancelled) return

            const remainingMs = Math.max(0, phaseEndAt - Date.now())
            timeoutId = window.setTimeout(() => {
                if (cancelled) return
                dispatch({type: "TICK"})
                scheduleNextTick()
            }, Math.min(1000, remainingMs))
        }

        scheduleNextTick()

        return () => {
            cancelled = true
            if (timeoutId !== null) window.clearTimeout(timeoutId)
        }
    }, [state.isRunning, state.phaseEndAt])

    useEffect(() => {
        if (state.lastCompletedFocusMinutes == null) return
        addSession(state.lastCompletedFocusMinutes)
        dispatch({type: "ACK_FOCUS_LOGGED"})
    }, [state.lastCompletedFocusMinutes, addSession])

    const value = useMemo<TimerContextValue>(
        () => ({
            ...state,
            activePlan: activePlanOf(state),
            addPlan: (plan) => dispatch({type: "ADD_PLAN", plan}),
            updatePlan: (id, plan) => dispatch({type: "UPDATE_PLAN", id, plan}),
            deletePlan: (id) => dispatch({type: "DELETE_PLAN", id}),
            reorderPlans: (fromIndex, toIndex) => dispatch({type: "REORDER_PLANS", fromIndex, toIndex}),
            selectPlan: (id) => dispatch({type: "SELECT_PLAN", id}),
            start: () => dispatch({type: "START"}),
            pause: () => dispatch({type: "PAUSE"}),
            reset: () => dispatch({type: "RESET"}),
            hardReset: () => dispatch({type: "HARD_RESET"}),
            skip: () => dispatch({type: "SKIP"}),
        }),
        [state]
    )

    return <TimerContext.Provider value={value}>{children}</TimerContext.Provider>
}

export function useTimer() {
    const ctx = useContext(TimerContext)
    if (!ctx) throw new Error("useTimer must be used within a TimerProvider")
    return ctx
}
