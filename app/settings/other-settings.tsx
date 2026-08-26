"use client"

import {Label} from "@/components/ui/label"
import {Slider} from "@/components/ui/slider"
import {useSettings} from "@/contexts/settings/settings-context"

export function OtherSettings() {
    const {sfxVolume, setSfxVolume, isHydrated} = useSettings()

    return (
        <div className="mx-auto grid w-full max-w-full gap-3">
            <div className="flex items-center justify-between gap-2">
                <Label htmlFor="sfx-volume-slider">Timer notification volume</Label>
                <span className="text-sm text-muted-foreground">
                    {Math.round(sfxVolume * 100)}%
                </span>
            </div>
            <Slider
                id="sfx-volume-slider"
                value={[sfxVolume]}
                onValueChange={(value) => {
                    setSfxVolume(Array.isArray(value) ? value[0] : value)
                }}
                min={0}
                max={1}
                step={0.01}
                disabled={!isHydrated}
            />
        </div>
    )
}