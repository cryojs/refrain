import {PageSidebar} from "@/app/notes/page-sidebar";
import {NoteEditor} from "@/app/notes/note-editor";
import {NotesProvider} from "@/contexts/notes/notes-context";
import React from "react";

export default function Home() {
    return (
        <NotesProvider>
            <div className="flex h-dvh w-full overflow-hidden">
                <PageSidebar/>
                <NoteEditor/>
            </div>
        </NotesProvider>
    );
}