import {LoaderCircle as LoadingIcon} from "lucide-react"

export function Loading() {
    return (
        <div className="flex justify-center items-center min-w-full">
            <LoadingIcon className="my-10 text-muted-foreground"/>
        </div>
    )
}