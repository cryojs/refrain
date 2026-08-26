export interface FocusSession {
    id: string;
    date: string;
    timestamp: number;
    durationMinutes: number;
}

export interface StatsState {
    sessions: FocusSession[];
    hydrated: boolean;
}

export type StatsAction =
    | { type: "HYDRATE"; sessions: FocusSession[] }
    | { type: "ADD_SESSION"; session: FocusSession }
    | { type: "REMOVE_SESSION"; id: string }
    | { type: "CLEAR_SESSIONS" };

export interface DayHours {
    /** YYYY-MM-DD */
    date: string;
    hours: number;
}

export interface WeekHours {
    /** ISO date string of the Monday that starts the week */
    weekStart: string;
    hours: number;
}

export interface StatsContextValue {
    sessions: FocusSession[];
    hydrated: boolean;
    addSession: (durationMinutes: number, when?: Date) => void;
    removeSession: (id: string) => void;
    clearSessions: () => void;

    // Stats
    currentStreak: number;
    daysStudied: {
        week: number;
        month: number;
        year: number;
    };
    hoursStudied: {
        today: number;
        week: number;
        month: number;
        year: number;
    };

    // Focused time
    /** Hours per day, oldest first. */
    hoursByDay: DayHours[];
    /** Hours per week, oldest first. */
    hoursByWeek: WeekHours[];

    // Activity
    /** Hours per day for the last 365 days, oldest first. */
    yearlyHeatmap: DayHours[];

    // --- Records ------------------------------------------------------------
    records: {
        bestDay: DayHours | null;
        longestStreak: number;
        totalFocusedHours: number;
    };
}
