"use client"

import React from "react";
import {Loading} from "@/components/loading";
import {TimerSection} from "@/components/timer/timer-section";
import {TaskSection} from "@/components/tasks/task-section";
import {useSettings} from "@/contexts/settings/settings-context";
import {checkLocalStorage} from "@/lib/storage"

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