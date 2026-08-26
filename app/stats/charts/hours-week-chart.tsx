"use client";

import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    type ChartConfig,
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
} from "@/components/ui/chart";
import { useStats } from "@/contexts/stats/stats-context";

const chartConfig = {
    hours: {
        label: "Hours",
        color: "var(--primary)",
    },
} satisfies ChartConfig;

function formatWeekLabel(weekStartKey: string): string {
    const [y, m, d] = weekStartKey.split("-").map(Number);
    const date = new Date(y, m - 1, d);
    return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export function HoursWeekChart() {
    const { hoursByWeek, hydrated } = useStats();

    const data = hoursByWeek.map((w) => ({
        label: formatWeekLabel(w.weekStart),
        hours: Number(w.hours.toFixed(2)),
    }));

    return (
        <Card className="flex-1">
            <CardHeader>
                <CardTitle>Last 6 Weeks</CardTitle>
                <CardDescription>Hours focused per week</CardDescription>
            </CardHeader>
            <CardContent>
                {hydrated ? (
                    <ChartContainer config={chartConfig} className="h-[200px] w-full">
                        <BarChart data={data}>
                            <CartesianGrid vertical={false} />
                            <XAxis
                                dataKey="label"
                                tickLine={false}
                                axisLine={false}
                                tickMargin={8}
                            />
                            <ChartTooltip
                                cursor={false}
                                content={<ChartTooltipContent indicator="line" />}
                            />
                            <Bar dataKey="hours" fill="var(--color-hours)" radius={4} />
                        </BarChart>
                    </ChartContainer>
                ) : (
                    <div className="h-[200px] w-full animate-pulse rounded-md bg-muted" />
                )}
            </CardContent>
        </Card>
    );
}