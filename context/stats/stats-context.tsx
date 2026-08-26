"use client";

import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useReducer,
    type ReactNode,
} from "react";
import {FocusSession, StatsState, StatsAction, DayHours, WeekHours, StatsContextValue} from "./types"

const STORAGE_KEY = "refrain-stats-sessions";
const DAY_CHART_LENGTH = 7;
const WEEK_CHART_LENGTH = 12;
const HEATMAP_DAYS = 365;

/** Formats date into YYYY-MM-DD (local) */
function toDateKey(d: Date): string {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function startOfDay(d: Date): Date {
    const copy = new Date(d);
    copy.setHours(0, 0, 0, 0);
    return copy;
}

function addDays(d: Date, amount: number): Date {
    const copy = new Date(d);
    copy.setDate(copy.getDate() + amount);
    return copy;
}

/** Monday-start week key, as the date string of that week's Monday */
function startOfWeek(d: Date): Date {
    const copy = startOfDay(d);
    const day = copy.getDay(); // 0 = Sunday
    const diff = day === 0 ? -6 : 1 - day; // shift back to Monday
    return addDays(copy, diff);
}

function startOfMonth(d: Date): Date {
    return new Date(d.getFullYear(), d.getMonth(), 1);
}

function startOfYear(d: Date): Date {
    return new Date(d.getFullYear(), 0, 1);
}

function readFromStorage(): FocusSession[] {
    if (typeof window === "undefined") return [];
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw) as FocusSession[];
        if (!Array.isArray(parsed)) return [];
        return parsed;
    } catch {
        return [];
    }
}

function writeToStorage(sessions: FocusSession[]) {
    if (typeof window === "undefined") return;
    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
    } catch {
        // ignore
    }
}

function generateId(): string {
    if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
        return crypto.randomUUID();
    }
    return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function statsReducer(state: StatsState, action: StatsAction): StatsState {
    switch (action.type) {
        case "HYDRATE":
            return { sessions: action.sessions, hydrated: true };
        case "ADD_SESSION":
            return { ...state, sessions: [...state.sessions, action.session] };
        case "REMOVE_SESSION":
            return {
                ...state,
                sessions: state.sessions.filter((s) => s.id !== action.id),
            };
        case "CLEAR_SESSIONS":
            return { ...state, sessions: [] };
        default:
            return state;
    }
}

const StatsContext = createContext<StatsContextValue | undefined>(undefined);

export function StatsProvider({ children }: { children: ReactNode }) {
    const [state, dispatch] = useReducer(statsReducer, {
        sessions: [],
        hydrated: false,
    });

    useEffect(() => {
        dispatch({ type: "HYDRATE", sessions: readFromStorage() });
    }, []);

    useEffect(() => {
        if (!state.hydrated) return;
        writeToStorage(state.sessions);
    }, [state.sessions, state.hydrated]);

    const addSession = useCallback((durationMinutes: number, when?: Date) => {
        const date = when ?? new Date();
        dispatch({
            type: "ADD_SESSION",
            session: {
                id: generateId(),
                date: toDateKey(date),
                timestamp: date.getTime(),
                durationMinutes,
            },
        });
    }, []);

    const removeSession = useCallback((id: string) => {
        dispatch({ type: "REMOVE_SESSION", id });
    }, []);

    const clearSessions = useCallback(() => {
        dispatch({ type: "CLEAR_SESSIONS" });
    }, []);

    // Stats from sessions
    const derived = useMemo(() => {
        const { sessions } = state;

        // Get total minutes studied on certain date
        const minutesByDate = new Map<string, number>();
        for (const s of sessions) {
            minutesByDate.set(
                s.date,
                (minutesByDate.get(s.date) ?? 0) + s.durationMinutes
            );
        }

        const now = new Date();
        const todayKey = toDateKey(now);
        const weekStartKey = toDateKey(startOfWeek(now));
        const monthStartKey = toDateKey(startOfMonth(now));
        const yearStartKey = toDateKey(startOfYear(now));

        const minutesInRange = (fromKey: string): number => {
            let total = 0;
            for (const [date, minutes] of minutesByDate) {
                if (date >= fromKey) total += minutes;
            }
            return total;
        };

        const daysInRange = (fromKey: string): number => {
            let count = 0;
            for (const date of minutesByDate.keys()) {
                if (date >= fromKey) count += 1;
            }
            return count;
        };

        const hoursStudied = {
            today: (minutesByDate.get(todayKey) ?? 0) / 60,
            week: minutesInRange(weekStartKey) / 60,
            month: minutesInRange(monthStartKey) / 60,
            year: minutesInRange(yearStartKey) / 60,
        };

        const daysStudied = {
            week: daysInRange(weekStartKey),
            month: daysInRange(monthStartKey),
            year: daysInRange(yearStartKey),
        };

        // Streaks
        const studiedDates = new Set(minutesByDate.keys());

        let currentStreak = 0;
        {
            const cursorStart = studiedDates.has(todayKey)
                ? startOfDay(now)
                : addDays(startOfDay(now), -1);
            let cursor = cursorStart;
            while (studiedDates.has(toDateKey(cursor))) {
                currentStreak += 1;
                cursor = addDays(cursor, -1);
            }
        }

        let longestStreak = 0;
        {
            const sortedDates = Array.from(studiedDates).sort();
            let running = 0;
            let prev: Date | null = null;
            for (const key of sortedDates) {
                const [y, m, d] = key.split("-").map(Number);
                const current = new Date(y, m - 1, d);
                if (prev && addDays(prev, 1).getTime() === current.getTime()) {
                    running += 1;
                } else {
                    running = 1;
                }
                longestStreak = Math.max(longestStreak, running);
                prev = current;
            }
        }

        // Focused time
        const hoursByDay: DayHours[] = [];
        for (let i = DAY_CHART_LENGTH - 1; i >= 0; i--) {
            const d = addDays(startOfDay(now), -i);
            const key = toDateKey(d);
            hoursByDay.push({
                date: key,
                hours: (minutesByDate.get(key) ?? 0) / 60,
            });
        }

        const hoursByWeek: WeekHours[] = [];
        for (let i = WEEK_CHART_LENGTH - 1; i >= 0; i--) {
            const weekStart = addDays(startOfWeek(now), -7 * i);
            let minutes = 0;
            for (let d = 0; d < 7; d++) {
                minutes += minutesByDate.get(toDateKey(addDays(weekStart, d))) ?? 0;
            }
            hoursByWeek.push({
                weekStart: toDateKey(weekStart),
                hours: minutes / 60,
            });
        }

        // Yearly activity
        const yearlyHeatmap: DayHours[] = [];
        for (let i = HEATMAP_DAYS - 1; i >= 0; i--) {
            const d = addDays(startOfDay(now), -i);
            const key = toDateKey(d);
            yearlyHeatmap.push({
                date: key,
                hours: (minutesByDate.get(key) ?? 0) / 60,
            });
        }

        // Records
        let bestDay: DayHours | null = null;
        for (const [date, minutes] of minutesByDate) {
            const hours = minutes / 60;
            if (!bestDay || hours > bestDay.hours) {
                bestDay = { date, hours };
            }
        }

        const totalFocusedHours =
            Array.from(minutesByDate.values()).reduce((a, b) => a + b, 0) / 60;

        return {
            currentStreak,
            daysStudied,
            hoursStudied,
            hoursByDay,
            hoursByWeek,
            yearlyHeatmap,
            records: {
                bestDay,
                longestStreak,
                totalFocusedHours,
            },
        };
    }, [state]);

    const value: StatsContextValue = useMemo(
        () => ({
            sessions: state.sessions,
            hydrated: state.hydrated,
            addSession,
            removeSession,
            clearSessions,
            ...derived,
        }),
        [state.sessions, state.hydrated, addSession, removeSession, clearSessions, derived]
    );

    return (
        <StatsContext.Provider value={value}>{children}</StatsContext.Provider>
    );
}

export function useStats(): StatsContextValue {
    const ctx = useContext(StatsContext);
    if (!ctx) {
        throw new Error("useStats must be used within a StatsProvider");
    }
    return ctx;
}