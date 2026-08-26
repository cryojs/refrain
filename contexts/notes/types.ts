export interface Page {
    id: string
    title: string
    content: string // markdown source
    createdAt: string // ISO timestamp
    updatedAt: string // ISO timestamp
}

export interface NotesState {
    pages: Page[]
    activePageId: string | null
}

export const DEFAULT_NOTES: NotesState = {
    pages: [],
    activePageId: null,
}