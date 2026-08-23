"use client"

import React from "react";
import {Loading} from "@/components/loading";
import {TimerSection} from "@/components/timer/timer-section";
import {TaskSection} from "@/components/tasks/task-section";

export default function Home() {
    const [mounted, setMounted] = React.useState(false)

    React.useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setMounted(true)
    }, [])

    if (!mounted) return <Loading/>

    return (
        <div className="flex h-dvh mx-6 my-2 justify-center items-center">
            <div className="flex flex-row justify-center items-center gap-20">
                <TimerSection />
                <TaskSection />
            </div>
        </div>
    );
}