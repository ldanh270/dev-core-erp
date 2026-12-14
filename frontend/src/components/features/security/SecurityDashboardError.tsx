import { Button } from "@/components/ui/button"

import { AlertTriangle } from "lucide-react"

/** Props for `SecurityDashboardError`. */
export interface ISecurityDashboardErrorProps {
  onRetry: () => void
}

/** Presenter component showing error feedback and a retry action for the Security Dashboard. */
export function SecurityDashboardError({ onRetry }: ISecurityDashboardErrorProps) {
  return (
    <div className="rounded-xl border border-destructive/20 bg-destructive/10 p-6 text-center">
      <AlertTriangle className="mx-auto mb-4 h-10 w-10 text-destructive" />
      <h2 className="text-lg font-bold text-destructive">Lỗi tải dữ liệu</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Không thể tải thông tin bảo mật. Vui lòng thử lại sau.
      </p>
      <Button variant="outline" className="mt-4 rounded-full" onClick={onRetry}>
        Thử lại
      </Button>
    </div>
  )
}
