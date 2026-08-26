import type {Metadata} from "next";
import {Geist, Geist_Mono, Inter} from "next/font/google";
import "./globals.css";
import {cn} from "@/lib/utils";
import Navbar from "@/components/navbar";
import {TimerProvider} from "@/contexts/timer/timer-context";
import {ThemeProvider} from "@/components/theme-provider"
import {SettingsProvider} from "@/contexts/settings/settings-context"
import {TasksProvider} from "@/contexts/tasks/tasks-context";
import {StatsProvider} from "@/contexts/stats/stats-context";

const inter = Inter({subsets: ['latin'], variable: '--font-sans'});

const geistSans = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin"],
});

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
});

export const metadata: Metadata = {
    title: "Refrain",
    description: "When sound meets productivity.",
};

export default function RootLayout({children}: Readonly<{ children: React.ReactNode }>) {
    return (
        <html
            lang="en"
            className={cn("h-full", "antialiased", geistSans.variable, geistMono.variable, "font-sans", inter.variable)}
            suppressHydrationWarning
        >
        <body className="min-h-full flex flex-col h-full bg-background" suppressHydrationWarning>
        <SettingsProvider>
            <StatsProvider>
                <TimerProvider>
                    <TasksProvider>
                        <ThemeProvider
                            attribute="class"
                            defaultTheme="dark"
                            enableSystem={true}
                        >
                            <div className={"mx-8 my-4"}>
                                <Navbar/>
                            </div>
                            {children}
                        </ThemeProvider>
                    </TasksProvider>
                </TimerProvider>
            </StatsProvider>
        </SettingsProvider>
        </body>
        </html>
    );
}
