import {
    Field,
    FieldContent,
    FieldDescription,
    FieldLabel,
} from "@/components/ui/field"
import {Switch} from "@/components/ui/switch"
import {useTheme} from "next-themes"
import React from "react";
import {useSettings} from "@/context/settings/settings-context";

export function AppearanceSettings() {
    const {resolvedTheme, setTheme} = useTheme()
    const {iconsOnly, setIconsOnly} = useSettings()

    return (
        <>
            <Field orientation="horizontal" className="max-w">
                <FieldContent>
                    <FieldLabel htmlFor="switch-dark-mode">
                        Dark mode
                    </FieldLabel>
                </FieldContent>

                <Switch
                    id="switch-dark-mode"
                    checked={resolvedTheme === "dark"}
                    onCheckedChange={(checked: boolean) => {
                        setTheme(checked ? "dark" : "light")
                    }}
                />
            </Field>

            <Field orientation="horizontal" className="max-w">
                <FieldContent>
                    <FieldLabel htmlFor="switch-icon-only">
                        Only icons
                    </FieldLabel>
                    <FieldDescription>
                        Removes the text in the start, skip, and reset buttons for the timer, leaving only icons.
                    </FieldDescription>
                </FieldContent>
                <Switch
                    id="switch-icon-only"
                    checked={iconsOnly}
                    onCheckedChange={(checked: boolean) => {
                        setIconsOnly(checked)
                    }}
                />
            </Field>
        </>
    )
}