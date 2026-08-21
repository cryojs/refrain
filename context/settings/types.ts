export interface SettingsState {
    iconsOnly: boolean
    sfxVolume: number
}

export const DEFAULT_SETTINGS: SettingsState = {
    iconsOnly: false,
    sfxVolume: 1,
}