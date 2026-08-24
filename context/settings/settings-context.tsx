"use client"

import React, {createContext, useContext, useEffect, useMemo, useReducer, useRef, useState} from "react"
import {DEFAULT_SETTINGS, SettingsState} from "./types"

const STORAGE_KEY = "refrain-settings"

type Action =
    | { type: "HYDRATE"; state: SettingsState }
    | { type: "SET_ICONS_ONLY"; iconsOnly: boolean }
    | { type: "SET_REMOVE_TODO"; removeTodo: boolean }
    | { type: "SET_SFX_VOLUME"; sfxVolume: number }

function reducer(state: SettingsState, action: Action): SettingsState {
    switch (action.type) {
        case "HYDRATE":
            return action.state
        case "SET_ICONS_ONLY":
            return {...state, iconsOnly: action.iconsOnly}
        case "SET_REMOVE_TODO":
            return {...state, removeTodo: action.removeTodo}
        case "SET_SFX_VOLUME":
            return {...state, sfxVolume: action.sfxVolume}
        default:
            return state
    }
}

interface SettingsContextValue extends SettingsState {
    isHydrated: boolean
    setIconsOnly: (iconsOnly: boolean) => void
    setRemoveTodo: (removeTodo: boolean) => void
    setSfxVolume: (sfxVolume: number) => void
}

const SettingsContext = createContext<SettingsContextValue | null>(null)

export function SettingsProvider({children}: { children: React.ReactNode }) {
    const [state, dispatch] = useReducer(reducer, DEFAULT_SETTINGS)
    const [isHydrated, setIsHydrated] = useState(false)
    const hydrated = useRef(false)

    useEffect(() => {
        if (hydrated.current) return
        hydrated.current = true
        try {
            const raw = window.localStorage.getItem(STORAGE_KEY)
            if (raw) {
                const saved = JSON.parse(raw) as Partial<SettingsState>
                dispatch({
                    type: "HYDRATE",
                    state: {...DEFAULT_SETTINGS, ...saved},
                })
            }
        } catch {
            // ignore corrupt storage
        }
        setIsHydrated(true)
    }, [])

    useEffect(() => {
        if (!isHydrated) return
        try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
        } catch {
            // ignore quota errors
        }
    }, [state, isHydrated])

    const value = useMemo<SettingsContextValue>(
        () => ({
            ...state,
            isHydrated,
            setIconsOnly: (iconsOnly) => dispatch({type: "SET_ICONS_ONLY", iconsOnly}),
            setRemoveTodo: (removeTodo) => dispatch({type: "SET_REMOVE_TODO", removeTodo}),
            setSfxVolume: (sfxVolume) => dispatch({type: "SET_SFX_VOLUME", sfxVolume}),
        }),
        [state, isHydrated]
    )

    return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}

export function useSettings() {
    const ctx = useContext(SettingsContext)
    if (!ctx) throw new Error("useSettings must be used within a SettingsProvider")
    return ctx
}