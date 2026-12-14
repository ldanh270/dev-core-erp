import type { IQuickLinkItem } from "@/components/common"
import { ROUTES } from "@/config/routes.config"
import { useLocale } from "@/hooks/use-locale"
import { useAuthStore } from "@/store/auth-store"

import { useCallback, useMemo } from "react"

import { Calendar, CreditCard, FileText, FolderKanban, Home, Users } from "lucide-react"
import { useNavigate } from "react-router-dom"

/**
 * Manages navigation actions, localized copy, and role-aware quick links for the 404 NotFound page.
 *
 * @returns Auth state, localized copy, navigation callbacks, and quick link entries.
 */
export function useNotFoundPage() {
  const navigate = useNavigate()
  const { t } = useLocale()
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
          label: t("errors:notFound.quickLinks.login"),
          icon: Home,
          onClick: () => navigate(ROUTES.AUTH.LOGIN),
        },
      ]
    }

    return [
      {
        label: t("errors:notFound.quickLinks.employees"),
        icon: Users,
        onClick: () => navigate(ROUTES.HRM.EMPLOYEES),
      },
      {
        label: t("errors:notFound.quickLinks.attendance"),
        icon: Calendar,
        onClick: () => navigate(ROUTES.ATTENDANCE.SUMMARY),
      },
      {
        label: t("errors:notFound.quickLinks.payroll"),
        icon: CreditCard,
        onClick: () => navigate(ROUTES.PAYROLL.LIST),
      },
      {
        label: t("errors:notFound.quickLinks.projects"),
        icon: FolderKanban,
        onClick: () => navigate(ROUTES.PROJECT.LIST),
      },
      {
        label: t("errors:notFound.quickLinks.applications"),
        icon: FileText,
        onClick: () => navigate(ROUTES.APPLICATION.MANAGE),
      },
    ]
  }, [isAuthenticated, navigate, t])

  return {
    isAuthenticated,
    badgeLabel: t("errors:notFound.badge"),
    title: t("errors:notFound.title"),
    description: t("errors:notFound.description"),
    primaryActionLabel: isAuthenticated
      ? t("errors:notFound.goDashboard")
      : t("errors:notFound.goLogin"),
    secondaryActionLabel: t("errors:notFound.goBack"),
    handleGoHome,
    handleGoBack,
    quickLinks,
  }
}
