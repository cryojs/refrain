import {HoursWeekChart} from "@/app/stats/charts/hours-week-chart";
import {HoursDayChart} from "@/app/stats/charts/hours-day-chart";
import {BasicStats} from "@/app/stats/stats/basic-stats";
import {ActivityHeatmap} from "@/app/stats/charts/heatmap";
import {RecordStats} from "@/app/stats/stats/record-stats";

export default function Home() {
    return (
        <div className={"mx-auto flex w-full md:w-3xl flex-col gap-6 p-6"}>
            <BasicStats />
            <div className="flex flex-row gap-6">
                <HoursDayChart />
                <HoursWeekChart />
            </div>
            <ActivityHeatmap />
            <RecordStats />
        </div>
    );
}