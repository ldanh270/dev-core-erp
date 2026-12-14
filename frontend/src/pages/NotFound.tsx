import { ErrorPageLayout } from "@/components/common"
import { useNotFoundPage } from "@/hooks/use-not-found-page"

import { ArrowLeft, Home, ShieldAlert } from "lucide-react"

/**
 * Standardized 404 Not Found Page.
 * Pure dumb UI powered by `ErrorPageLayout` and `useNotFoundPage`.
 */
export default function NotFound() {
  const { primaryActionLabel, handleGoHome, handleGoBack, quickLinks } = useNotFoundPage()

  return (
    <ErrorPageLayout
      code="404"
      badgeLabel="ERROR 404 • PAGE NOT FOUND"
      badgeIcon={ShieldAlert}
      title="Trang Không Tồn Tại"
      description="Đường dẫn liên kết không chính xác, trang đã bị xóa hoặc tài khoản của bạn chưa được cấp quyền truy cập."
      primaryAction={{
        label: primaryActionLabel,
        icon: Home,
        onClick: handleGoHome,
      }}
      secondaryAction={{
        label: "Quay Lại Trang Trước",
        icon: ArrowLeft,
        onClick: handleGoBack,
      }}
      quickLinks={quickLinks}
    />
  )
}
