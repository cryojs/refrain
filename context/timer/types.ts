export interface TimerPlan {
  id: string
  name: string
  /** Length of a study period (minutes) */
  studyMinutes: number
  /** Length of a short break (minutes) */
  shortBreakMinutes: number
  /** Length of a long break (minutes) */
  longBreakMinutes: number
  /** How many short breaks happen before the next break is a long break */
  shortBreaksUntilLong: number
}

export type TimerPhase = "study" | "short-break" | "long-break"

export const DEFAULT_PLAN: Omit<TimerPlan, "id"> = {
  name: "Classic Pomodoro",
  studyMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 30,
  shortBreaksUntilLong: 4,
}

export function phaseSeconds(plan: TimerPlan, phase: TimerPhase): number {
  switch (phase) {
    case "study":
      return plan.studyMinutes * 60
    case "short-break":
      return plan.shortBreakMinutes * 60
    case "long-break":
      return plan.longBreakMinutes * 60
  }
}

export const PHASE_LABELS: Record<TimerPhase, string> = {
  study: "Focus",
  "short-break": "Short Break",
  "long-break": "Long Break",
}
