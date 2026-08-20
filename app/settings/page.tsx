"use client"

import { PlansSettings } from "./plans/plans-settings";

export default function Settings() {
    return (
        <div className="mx-auto flex w-full max-w-lg flex-col gap-6 px-6 py-6">
            <h1 className="text-2xl font-bold">Timer Plans</h1>
            <PlansSettings />
        </div>
    )
}