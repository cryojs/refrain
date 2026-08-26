"use client";

import {Flame as StreakIcon, CalendarCheck as DaysStudiedIcon, Clock as HoursStudiedIcon} from "lucide-react";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {useStats} from "@/contexts/stats/stats-context";

function formatHours(hours: number): string {
    if (hours === 0) return "0h";
    if (hours < 1) return `${Math.round(hours * 60)}m`;
    return `${hours.toFixed(1)}h`;
}

interface StatRowProps {
    label: string;
    today?: string;
    week: string;
    month: string;
    year: string;
}

function StatRow({label, today, week, month, year}: StatRowProps) {
    return (
        <div className="flex flex-col gap-2 md:gap-8 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-sm text-muted-foreground">{label}</span>
            <div className="flex gap-6 text-sm">
                {today !== undefined && (
                    <span>
                        <span className="font-medium">{today}</span>{" "}
                        <span className="text-muted-foreground">today</span>
                    </span>
                )}
                <span>
                    <span className="font-medium">{week}</span>{" "}
                    <span className="text-muted-foreground">wk</span>
                </span>
                <span>
                    <span className="font-medium">{month}</span>{" "}
                    <span className="text-muted-foreground">mo</span>
                </span>
                <span>
                    <span className="font-medium">{year}</span>{" "}
                    <span className="text-muted-foreground">yr</span>
                </span>
            </div>
        </div>
    );
}

export function BasicStats() {
    const {currentStreak, daysStudied, hoursStudied, hydrated} = useStats();

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Your Stats</CardTitle>
                <div className="flex items-center gap-1.5 text-sm font-medium">
                    <StreakIcon className="h-4 w-4 text-primary"/>
                    {hydrated ? currentStreak : "–"}
                    <span className="font-normal text-muted-foreground">
                        day streak
                    </span>
                </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
                <div className="flex items-start gap-3">
                    <DaysStudiedIcon className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground"/>
                    <StatRow
                        label="Days studied"
                        week={hydrated ? String(daysStudied.week) : "–"}
                        month={hydrated ? String(daysStudied.month) : "–"}
                        year={hydrated ? String(daysStudied.year) : "–"}
                    />
                </div>
                <div className="flex items-start gap-3">
                    <HoursStudiedIcon className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground"/>
                    <StatRow
                        label="Hours studied"
                        today={hydrated ? formatHours(hoursStudied.today) : "–"}
                        week={hydrated ? formatHours(hoursStudied.week) : "–"}
                        month={hydrated ? formatHours(hoursStudied.month) : "–"}
                        year={hydrated ? formatHours(hoursStudied.year) : "–"}
                    />
                </div>
            </CardContent>
        </Card>
    );
}