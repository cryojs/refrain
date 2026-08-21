import {LoaderCircle as LoadingIcon} from "lucide-react"

export function Loading() {
    return (
        <div className="flex justify-center items-center min-w-full min-h-screen">
            <LoadingIcon className="mb-18 size-8 text-muted-foreground"/>
        </div>
    )
}