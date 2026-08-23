"use client"

import { PlansSettings } from "./plans/plans-settings";
import {AppearanceSettings} from "@/app/settings/appearance-settings";
import React from "react";
import {Loading} from "@/components/loading";
import {OtherSettings} from "@/app/settings/other-settings";

function heading(text: string) {
    return (
        <h1 className="text-2xl font-bold mt-4">{text}</h1>
    )
}

export default function Settings() {
    const [mounted, setMounted] = React.useState(false)

    React.useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setMounted(true)
    }, [])

    if (!mounted) return <Loading />

    return (
        <div className="mx-auto flex w-full max-w-lg flex-col gap-6 px-6 py-6">
            {heading("Timer Plans")}
            <PlansSettings />

            {heading("Appearance")}
            <AppearanceSettings />

            {heading("Other")}
            <OtherSettings />

            <div className="mt-10" />
        </div>
    )
}