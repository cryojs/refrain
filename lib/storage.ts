export async function checkLocalStorage() {
    const estimate = await navigator.storage.estimate()
    if (!estimate.usage || !estimate.quota) return

    const total = estimate.usage + estimate.quota;

    const formatBytes = (bytes: number = 0) => {
        if (bytes < 1024) return `${bytes} B`
        if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(2)} KB`
        if (bytes < 1024 ** 3) return `${(bytes / 1024 ** 2).toFixed(2)} MB`
        return `${(bytes / 1024 ** 3).toFixed(2)} GB`
    }

    console.log("%c━━━━ Storage ━━━━", "font-weight: bold; color: #3b82f6;")
    console.log("%cUsed: " + formatBytes(estimate.usage), "color: #3b82f6;")
    console.log("%cQuota: " + formatBytes(estimate.quota), "color: #3b82f6;")
    if (total > 0) console.log("%cUsage: " + (estimate.usage / total).toFixed(2) + "%", "color: #3b82f6;")
}