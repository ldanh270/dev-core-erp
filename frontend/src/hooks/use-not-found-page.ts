import type { IQuickLinkItem } from "@/components/common"
import { ROUTES } from "@/config/routes.config"
import { useAuthStore } from "@/store/auth-store"

import { useCallback, useMemo } from "react"

import { Calendar, CreditCard, FileText, FolderKanban, Home, Users } from "lucide-react"
import { useNavigate } from "react-router-dom"

/**
 * Manages navigation actions and role-aware quick links for the 404 NotFound page.
 *
 * @returns Auth state, primary CTA label, navigation callbacks, and quick link entries.
 */
export function useNotFoundPage() {
  const navigate = useNavigate()
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)

  const handleGoHome = useCallback(() => {
    navigate(isAuthenticated ? ROUTES.HRM.EMPLOYEES : ROUTES.AUTH.LOGIN)
  }, [isAuthenticated, navigate])

  const handleGoBack = useCallback(() => {
    if (window.history.length > 1) {
      navigate(-1)
    } else {
      handleGoHome()
    }
  }, [handleGoHome, navigate])

  const quickLinks = useMemo<IQuickLinkItem[]>(() => {
    if (!isAuthenticated) {
      return [
        {
          label: "Đăng nhập hệ thống",
          icon: Home,
          onClick: () => navigate(ROUTES.AUTH.LOGIN),
        },
      ]
    }

    return [
      {
        label: "Nhân sự",
        icon: Users,
        onClick: () => navigate(ROUTES.HRM.EMPLOYEES),
      },
      {
        label: "Chấm công",
        icon: Calendar,
        onClick: () => navigate(ROUTES.ATTENDANCE.SUMMARY),
      },
      {
        label: "Bảng lương",
        icon: CreditCard,
        onClick: () => navigate(ROUTES.PAYROLL.LIST),
      },
      {
        label: "Dự án",
        icon: FolderKanban,
        onClick: () => navigate(ROUTES.PROJECT.LIST),
      },
      {
        label: "Đơn từ",
        icon: FileText,
        onClick: () => navigate(ROUTES.APPLICATION.MANAGE),
      },
    ]
  }, [isAuthenticated, navigate])

  return {
    isAuthenticated,
    primaryActionLabel: isAuthenticated ? "Về Bảng Điều Khiển" : "Đến Trang Đăng Nhập",
    handleGoHome,
    handleGoBack,
    quickLinks,
  }
}
