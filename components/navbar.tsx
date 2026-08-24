import * as React from "react"
import Link from "next/link"
import {
    NavigationMenu,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuList,
    navigationMenuTriggerStyle
} from "@/components/ui/navigation-menu";
import {
    Disc3 as RefrainIcon,
    Home as HomeIcon,
    BarChart as StatsIcon,
    NotebookPen as NotesIcon,
    Settings as SettingsIcon
} from "lucide-react";

export default function Navbar() {
    return (
        <NavigationMenu>
            <NavigationMenuList className={"gap-2"}>
                <NavigationMenuItem className={"flex gap-2 mr-4 font-bold text-sidebar-primary"}>
                    <RefrainIcon />
                    Refrain
                </NavigationMenuItem>

                <NavigationMenuItem>
                    <NavigationMenuLink className={navigationMenuTriggerStyle()} render={
                        <Link href="/">
                            <HomeIcon data-icon="inline-start" />
                            <span className="hidden md:inline">Tasks</span>
                        </Link>
                    }/>
                </NavigationMenuItem>

                <NavigationMenuItem>
                    <NavigationMenuLink className={navigationMenuTriggerStyle()} render={
                        <Link href="/notes">
                            <NotesIcon data-icon="inline-start" />
                            <span className="hidden md:inline">Notes</span>
                        </Link>
                    }/>
                </NavigationMenuItem>

                <NavigationMenuItem>
                    <NavigationMenuLink className={navigationMenuTriggerStyle()} render={
                        <Link href="/stats">
                            <StatsIcon data-icon="inline-start" />
                            <span className="hidden md:inline">Stats</span>
                        </Link>
                    }/>
                </NavigationMenuItem>

                <NavigationMenuItem>
                    <NavigationMenuLink className={navigationMenuTriggerStyle()} render={
                        <Link href="/settings">
                            <SettingsIcon data-icon="inline-start" />
                            <span className="hidden md:inline">Settings</span>
                        </Link>
                    }/>
                </NavigationMenuItem>
            </NavigationMenuList>
        </NavigationMenu>
    )
}