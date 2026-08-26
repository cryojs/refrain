import {HoursWeekChart} from "@/app/stats/charts/hours-week-chart";
import {HoursDayChart} from "@/app/stats/charts/hours-day-chart";
import {BasicStats} from "@/app/stats/basic-stats";
import {ActivityHeatmap} from "@/app/stats/charts/heatmap";

export default function Home() {
    return (
        <div className={"mx-auto flex w-3xl flex-col gap-6 p-6"}>
            <BasicStats />

            <div className="flex flex-row gap-6">
                <HoursDayChart />
                <HoursWeekChart />
            </div>

            <ActivityHeatmap />

            <h1>Records</h1>
            <p>best day, longest streak, total focused hours</p>
        </div>
    );
}