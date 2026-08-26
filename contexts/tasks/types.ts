export interface Task {
    id: string
    text: string
    completed: boolean
}

export interface TasksState {
    tasks: Task[]
}

export const DEFAULT_TASKS: TasksState = {
    tasks: [
        {
            id: "default-1",
            text: "Record any tasks you want to complete to help yourself stay on track.",
            completed: false,
        },
        {
            id: "default-2",
            text: "Get started by creating one below!",
            completed: false,
        },
    ],
}