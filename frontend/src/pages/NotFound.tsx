import { ErrorPageLayout } from "@/components/common"
import { useNotFoundPage } from "@/hooks/use-not-found-page"

import { ArrowLeft, Home, ShieldAlert } from "lucide-react"

/**
 * Standardized 404 Not Found Page.
 * Pure dumb UI powered by `ErrorPageLayout` and `useNotFoundPage`.
 */
export default function NotFound() {
  const {
    badgeLabel,
    title,
    description,
    primaryActionLabel,
    secondaryActionLabel,
    handleGoHome,
    handleGoBack,
    quickLinks,
  } = useNotFoundPage()

  return (
    <ErrorPageLayout
      code="404"
      badgeLabel={badgeLabel}
      badgeIcon={ShieldAlert}
      title={title}
      description={description}
      primaryAction={{
        label: primaryActionLabel,
        icon: Home,
        onClick: handleGoHome,
      }}
      secondaryAction={{
        label: secondaryActionLabel,
        icon: ArrowLeft,
        onClick: handleGoBack,
      }}
      quickLinks={quickLinks}
    />
  )
}
