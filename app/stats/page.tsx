import {HoursWeekChart} from "@/app/stats/charts/hours-week-chart";
import {HoursDayChart} from "@/app/stats/charts/hours-day-chart";
import {BasicStats} from "@/app/stats/basic-stats";

export default function Home() {
    return (
        <div className={"mx-auto flex w-full max-w-2xl flex-col gap-6 p-6"}>
            <BasicStats />

            <h1>Focus Time</h1>
            <div className="flex flex-row gap-6">
                <HoursDayChart />
                <HoursWeekChart />
            </div>

            <h1>Activity (yearly heatmap)</h1>

            <h1>Records</h1>
            <p>best day, longest streak, total focused hours</p>
        </div>
    );
}