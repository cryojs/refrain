"use client"

import React from "react";
import {Loading} from "@/components/loading";
import {TimerSection} from "@/components/timer/timer-section";
import {TaskSection} from "@/components/tasks/task-section";
import {useSettings} from "@/context/settings/settings-context";

async function checkLocalStorage() {
    const estimate = await navigator.storage.estimate()
    if (!estimate.usage || !estimate.quota) return

    const total = estimate.usage + estimate.quota;

    const formatBytes = (bytes: number = 0) => {
        if (bytes < 1024) return `${bytes} B`
        if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(2)} KB`
        if (bytes < 1024 ** 3) return `${(bytes / 1024 ** 2).toFixed(2)} MB`
        return `${(bytes / 1024 ** 3).toFixed(2)} GB`
    }

    console.log("%c━━━━ Storage ━━━━", "font-weight: bold; color: #3b82f6;")
    console.log("%cUsed: " + formatBytes(estimate.usage), "color: #3b82f6;")
    console.log("%cQuota: " + formatBytes(estimate.quota), "color: #3b82f6;")
    if (total > 0) console.log("%cUsage: " + (estimate.usage / total).toFixed(2) + "%", "color: #3b82f6;")
}

export default function Home() {
    const [mounted, setMounted] = React.useState(false)
    const {removeTodo} = useSettings()

    React.useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setMounted(true)

        // Display used storage on first mount (no return)
        checkLocalStorage().then()
    }, [])

    if (!mounted) return <Loading/>

    return (
        <div className="flex min-h-130 h-dvh mx-6 my-2 justify-center md:items-center">
            <div
                className="pb-8 flex flex-col md:flex-row justify-center items-center gap-10 md:gap-[clamp(0px,calc(30dvw-300px),5rem)]">
                <TimerSection/>
                {!removeTodo && <TaskSection/>}
            </div>
        </div>
    );
}