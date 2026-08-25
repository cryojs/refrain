"use client"

import React, {createContext, useContext, useEffect, useMemo, useReducer, useRef, useState} from "react"
import {Page, NotesState, DEFAULT_NOTES} from "./types"

const STORAGE_KEY = "refrain-notes"

type Action =
    | { type: "HYDRATE"; state: NotesState }
    | { type: "ADD_PAGE"; title?: string }
    | { type: "EDIT_PAGE_TITLE"; id: string; title: string }
    | { type: "EDIT_PAGE_CONTENT"; id: string; content: string }
    | { type: "DELETE_PAGE"; id: string }
    | { type: "SET_ACTIVE_PAGE"; id: string | null }
    | { type: "MOVE_PAGE"; fromIndex: number; toIndex: number }
    | { type: "CLEAR_PAGES" }

function nowISO() {
    return new Date().toISOString()
}

function reducer(state: NotesState, action: Action): NotesState {
    switch (action.type) {
        case "HYDRATE":
            return action.state

        case "ADD_PAGE": {
            const timestamp = nowISO()
            const newPage: Page = {
                id: crypto.randomUUID(),
                title: action.title?.trim() || "Untitled",
                content: "",
                createdAt: timestamp,
                updatedAt: timestamp,
            }
            return {
                ...state,
                pages: [newPage, ...state.pages],
                activePageId: newPage.id,
            }
        }

        case "EDIT_PAGE_TITLE":
            return {
                ...state,
                pages: state.pages.map((p) =>
                    p.id === action.id ? {...p, title: action.title, updatedAt: nowISO()} : p
                ),
            }

        case "EDIT_PAGE_CONTENT":
            return {
                ...state,
                pages: state.pages.map((p) =>
                    p.id === action.id ? {...p, content: action.content, updatedAt: nowISO()} : p
                ),
            }

        case "DELETE_PAGE": {
            const pages = state.pages.filter((p) => p.id !== action.id)
            const activePageId =
                state.activePageId === action.id
                    ? pages[0]?.id ?? null
                    : state.activePageId
            return {...state, pages, activePageId}
        }

        case "SET_ACTIVE_PAGE":
            return {...state, activePageId: action.id}

        case "MOVE_PAGE": {
            const pages = [...state.pages]
            const [moved] = pages.splice(action.fromIndex, 1)
            pages.splice(action.toIndex, 0, moved)
            return {...state, pages}
        }

        case "CLEAR_PAGES":
            return {...state, pages: [], activePageId: null}

        default:
            return state
    }
}

interface NotesContextValue extends NotesState {
    isHydrated: boolean
    activePage: Page | null
    totalCount: number
    addPage: (title?: string) => void
    editPageTitle: (id: string, title: string) => void
    editPageContent: (id: string, content: string) => void
    deletePage: (id: string) => void
    setActivePage: (id: string | null) => void
    movePage: (fromIndex: number, toIndex: number) => void
    clearPages: () => void
}

const NotesContext = createContext<NotesContextValue | null>(null)

export function NotesProvider({children}: { children: React.ReactNode }) {
    const [state, dispatch] = useReducer(reducer, DEFAULT_NOTES)
    const [isHydrated, setIsHydrated] = useState(false)
    const hydrated = useRef(false)

    useEffect(() => {
        if (hydrated.current) return
        hydrated.current = true
        try {
            const raw = window.localStorage.getItem(STORAGE_KEY)
            if (raw) {
                const saved = JSON.parse(raw) as Partial<NotesState>
                dispatch({
                    type: "HYDRATE",
                    state: {...DEFAULT_NOTES, ...saved},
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

    const value = useMemo<NotesContextValue>(
        () => ({
            ...state,
            isHydrated,
            activePage: state.pages.find((p) => p.id === state.activePageId) ?? null,
            totalCount: state.pages.length,
            addPage: (title) => dispatch({type: "ADD_PAGE", title}),
            editPageTitle: (id, title) => dispatch({type: "EDIT_PAGE_TITLE", id, title}),
            editPageContent: (id, content) => dispatch({type: "EDIT_PAGE_CONTENT", id, content}),
            deletePage: (id) => dispatch({type: "DELETE_PAGE", id}),
            setActivePage: (id) => dispatch({type: "SET_ACTIVE_PAGE", id}),
            movePage: (fromIndex, toIndex) => dispatch({type: "MOVE_PAGE", fromIndex, toIndex}),
            clearPages: () => dispatch({type: "CLEAR_PAGES"}),
        }),
        [state, isHydrated]
    )

    return <NotesContext.Provider value={value}>{children}</NotesContext.Provider>
}

export function useNotes() {
    const ctx = useContext(NotesContext)
    if (!ctx) throw new Error("useNotes must be used within a NotesProvider")
    return ctx
}