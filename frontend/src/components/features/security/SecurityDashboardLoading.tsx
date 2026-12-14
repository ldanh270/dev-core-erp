import { RefreshCw } from "lucide-react"

/** Presenter component showing a loading spinner state for the Security Dashboard. */
export function SecurityDashboardLoading() {
  return (
    <div className="flex min-h-[300px] flex-col items-center justify-center">
      <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
      <p className="mt-4 text-sm text-muted-foreground">Đang tải dữ liệu bảo mật...</p>
    </div>
  )
}
