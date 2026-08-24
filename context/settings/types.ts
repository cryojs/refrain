export interface SettingsState {
    iconsOnly: boolean
    removeTodo: boolean
    sfxVolume: number
}

export const DEFAULT_SETTINGS: SettingsState = {
    iconsOnly: false,
    removeTodo: false,
    sfxVolume: 1,
}