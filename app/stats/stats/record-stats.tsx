"use client";

import {useStats} from "@/contexts/stats/stats-context";
import {Card, CardContent, CardHeader, CardTitle} from "@/components/ui/card";
import {Trophy as RecordIcon, CalendarClock as BestDayIcon, Flame as StreakIcon, Hourglass as TotalHoursIcon} from "lucide-react";

export function RecordStats() {
    const { records, hydrated } = useStats();
    const statGroupClasses = "flex items-start gap-1.5";
    const iconClasses = "mt-0.5 h-4 w-4 shrink-0";

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>
                    <div className="flex flex-row gap-2 items-center">
                        <RecordIcon className="text-primary w-4 h-4" />
                        Your Records
                    </div>
                </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-row justify-between gap-4 text-muted-foreground">
                <div className={statGroupClasses}>
                    <BestDayIcon className={iconClasses} />
                    <div className="text-foreground">
                        {hydrated ? String(records.bestDay?.hours.toFixed(2)) : "–"}
                    </div>
                    {" hours studied in a day"}
                </div>
                <div className={statGroupClasses}>
                    <StreakIcon className={iconClasses} />
                    <div className="text-foreground">
                        {hydrated ? String(Math.round(records.longestStreak)) : "–"}
                    </div>
                    {"day streak"}
                </div>
                <div className={statGroupClasses}>
                    <TotalHoursIcon className={iconClasses} />
                    <div className="text-foreground">
                        {hydrated ? String(records.totalFocusedHours.toFixed(2)) : "–"}
                    </div>
                    {"total focused hours"}
                </div>
            </CardContent>
        </Card>
    );
}