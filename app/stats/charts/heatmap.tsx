"use client";

import { cloneElement, useEffect, useState, type SVGAttributes } from "react";
import { ActivityCalendar, type ThemeInput } from "react-activity-calendar";
import { Tooltip as ReactTooltip } from "react-tooltip";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { useStats } from "@/contexts/stats/stats-context";

const theme: ThemeInput = {
    light: [
        "var(--muted)",
        "color-mix(in srgb, var(--primary) 25%, var(--card))",
        "color-mix(in srgb, var(--primary) 50%, var(--card))",
        "color-mix(in srgb, var(--primary) 75%, var(--card))",
        "var(--primary)",
    ],
    dark: [
        "var(--muted)",
        "color-mix(in srgb, var(--primary) 25%, var(--card))",
        "color-mix(in srgb, var(--primary) 50%, var(--card))",
        "color-mix(in srgb, var(--primary) 75%, var(--card))",
        "var(--primary)",
    ],
};

/** Categorizes a day's hours relative to the year's busiest day */
function levelFromHours(hours: number, maxHours: number): number {
    if (hours <= 0 || maxHours <= 0) return 0;
    const ratio = hours / maxHours;
    if (ratio > 0.75) return 4;
    if (ratio > 0.5) return 3;
    if (ratio > 0.25) return 2;
    return 1;
}

const TOOLTIP_ID = "activity-heatmap-tooltip";

function tooltipContent(activity: { date: string; count: number }): string {
    const [y, m, d] = activity.date.split("-").map(Number);
    const date = new Date(y, m - 1, d);
    const dateLabel = date.toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
    });

    const hoursLabel =
        activity.count <= 0
            ? "No focus time"
            : activity.count < 1
                ? `${Math.round(activity.count * 60)}m focused`
                : `${activity.count.toFixed(1)}h focused`;

    return `${hoursLabel} on ${dateLabel}`;
}

/** Checks if vw is below Tailwind's md breakpoint (768px) */
function useIsMobile() {
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const mql = window.matchMedia("(max-width: 767px)");
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setIsMobile(mql.matches);

        const listener = (e: MediaQueryListEvent) => setIsMobile(e.matches);
        mql.addEventListener("change", listener);
        return () => mql.removeEventListener("change", listener);
    }, []);

    return isMobile;
}

function lastNWeeks<T extends { date: string }>(data: T[], weeks: number): T[] {
    const days = weeks * 7;
    return data.length > days ? data.slice(-days) : data;
}

export function ActivityHeatmap() {
    const { yearlyHeatmap, hydrated } = useStats();
    const isMobile = useIsMobile();

    const maxHours = yearlyHeatmap.reduce(
        (max, d) => Math.max(max, d.hours),
        0
    );

    const fullData = yearlyHeatmap.map((d) => ({
        date: d.date,
        count: Number(d.hours.toFixed(2)),
        level: levelFromHours(d.hours, maxHours),
    }));

    // Show half a year on mobile, full year otherwise
    const data = isMobile ? lastNWeeks(fullData, 26) : fullData;

    return (
        <Card>
            <CardHeader>
                <CardTitle>Activity in the Past Year</CardTitle>
            </CardHeader>
            <CardContent className="overflow-x-auto mx-auto -mt-2 text-muted-foreground">
                {hydrated ? (
                    <>
                        <ActivityCalendar
                            data={data}
                            theme={theme}
                            colorScheme="light"
                            blockSize={10}
                            blockMargin={2}
                            blockRadius={3}
                            fontSize={12}
                            showWeekdayLabels
                            labels={{
                                legend: { less: "Less", more: "More" },
                                totalCount: "{{count}} hours focused in the last year",
                            }}
                            renderBlock={(block, activity) =>
                                cloneElement(block, {
                                    "data-tooltip-id": TOOLTIP_ID,
                                    "data-tooltip-content": tooltipContent(activity),
                                } as SVGAttributes<SVGRectElement>)
                            }
                        />
                        <ReactTooltip
                            id={TOOLTIP_ID}
                            positionStrategy="fixed"
                            className="rounded-xl! border! border-border! bg-popover! text-xs! text-popover-foreground! shadow-sm! opacity-100!"
                            classNameArrow="!bg-popover"
                        />
                    </>
                ) : (
                    <div className="h-32 w-full animate-pulse rounded-md bg-muted" />
                )}
            </CardContent>
        </Card>
    );
}