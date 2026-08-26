"use client"

import React, {createContext, useContext, useEffect, useMemo, useReducer, useRef, useState} from "react"
import {Task, TasksState, DEFAULT_TASKS} from "./types";

const STORAGE_KEY = "refrain-tasks"

type Action =
    | { type: "HYDRATE"; state: TasksState }
    | { type: "ADD_TASK"; value: string }
    | { type: "EDIT_TASK"; id: string; text: string }
    | { type: "DELETE_TASK"; id: string }
    | { type: "TOGGLE_TASK"; id: string }
    | { type: "MOVE_TASK"; fromIndex: number; toIndex: number }
    | { type: "CLEAR_COMPLETED_TASKS" }
    | { type: "CLEAR_TASKS" }

function reducer(state: TasksState, action: Action): TasksState {
    switch (action.type) {
        case "HYDRATE":
            return action.state

        case "ADD_TASK": {
            const newTask: Task = {
                id: crypto.randomUUID(),
                text: action.value,
                completed: false,
            }
            return {...state, tasks: [...state.tasks, newTask]}
        }

        case "EDIT_TASK":
            return {
                ...state,
                tasks: state.tasks.map((t) =>
                    t.id === action.id ? {...t, text: action.text} : t
                ),
            }

        case "DELETE_TASK":
            return {...state, tasks: state.tasks.filter((t) => t.id !== action.id)}

        case "TOGGLE_TASK":
            return {
                ...state,
                tasks: state.tasks.map((t) =>
                    t.id === action.id ? {...t, completed: !t.completed} : t
                ),
            }

        case "MOVE_TASK": {
            const tasks = [...state.tasks]
            const [moved] = tasks.splice(action.fromIndex, 1)
            tasks.splice(action.toIndex, 0, moved)
            return {...state, tasks}
        }

        case "CLEAR_COMPLETED_TASKS":
            return {...state, tasks: state.tasks.filter((t) => !t.completed)}

        case "CLEAR_TASKS":
            return {...state, tasks: []}

        default:
            return state
    }
}

interface TasksContextValue extends TasksState {
    isHydrated: boolean
    totalCount: number
    completedCount: number
    addTask: (value: string) => void
    editTask: (id: string, text: string) => void
    deleteTask: (id: string) => void
    toggleTask: (id: string) => void
    moveTask: (fromIndex: number, toIndex: number) => void
    clearCompletedTasks: () => void
    clearTasks: () => void
}

const TasksContext = createContext<TasksContextValue | null>(null)

export function TasksProvider({children}: { children: React.ReactNode }) {
    const [state, dispatch] = useReducer(reducer, DEFAULT_TASKS)
    const [isHydrated, setIsHydrated] = useState(false)
    const hydrated = useRef(false)

    useEffect(() => {
        if (hydrated.current) return
        hydrated.current = true
        try {
            const raw = window.localStorage.getItem(STORAGE_KEY)
            if (raw) {
                const saved = JSON.parse(raw) as Partial<TasksState>
                dispatch({
                    type: "HYDRATE",
                    state: {...DEFAULT_TASKS, ...saved},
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

    const value = useMemo<TasksContextValue>(
        () => ({
            ...state,
            isHydrated,
            totalCount: state.tasks.length,
            completedCount: state.tasks.filter((t) => t.completed).length,
            addTask: (value) => dispatch({type: "ADD_TASK", value}),
            editTask: (id, text) => dispatch({type: "EDIT_TASK", id, text}),
            deleteTask: (id) => dispatch({type: "DELETE_TASK", id}),
            toggleTask: (id) => dispatch({type: "TOGGLE_TASK", id}),
            moveTask: (fromIndex, toIndex) => dispatch({type: "MOVE_TASK", fromIndex, toIndex}),
            clearCompletedTasks: () => dispatch({type: "CLEAR_COMPLETED_TASKS"}),
            clearTasks: () => dispatch({type: "CLEAR_TASKS"}),
        }),
        [state, isHydrated]
    )

    return <TasksContext.Provider value={value}>{children}</TasksContext.Provider>
}

export function useTasks() {
    const ctx = useContext(TasksContext)
    if (!ctx) throw new Error("useTasks must be used within a TasksProvider")
    return ctx
}