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

function formatDayLabel(dateKey: string): string {
    const [y, m, d] = dateKey.split("-").map(Number);
    const date = new Date(y, m - 1, d);
    return date.toLocaleDateString(undefined, { weekday: "short" });
}

export function HoursDayChart() {
    const { hoursByDay, hydrated } = useStats();

    const data = hoursByDay.map((d) => ({
        label: formatDayLabel(d.date),
        hours: Number(d.hours.toFixed(2)),
    }));

    return (
        <Card className="flex-1">
            <CardHeader>
                <CardTitle>Last 7 Days</CardTitle>
                <CardDescription>Hours focused per day</CardDescription>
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