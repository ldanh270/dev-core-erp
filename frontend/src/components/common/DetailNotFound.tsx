import { EmptyState, PageContainer } from "@/components/common"
import { Button } from "@/components/ui/button"
import { useLocale } from "@/hooks/use-locale"

import { AlertCircle, type LucideIcon } from "lucide-react"

export interface IDetailNotFoundProps {
  /** Leading icon for empty state. Defaults to AlertCircle. */
  icon?: LucideIcon
  /** Main headline title */
  title?: string
  /** Explanatory description */
  description?: string
  /** Callback fired when user clicks the back button */
  onBack: () => void
  /** Label for back action button */
  backLabel?: string
}

/**
 * Standardized detail page not found / missing record presenter.
 * Wraps DevCore ERP EmptyState inside PageContainer with a standardized back button.
 */
export function DetailNotFound({
  icon = AlertCircle,
  title,
  description,
  onBack,
  backLabel,
}: IDetailNotFoundProps) {
  const { t } = useLocale()
  const resolvedTitle = title ?? t("detailNotFound.title")
  const resolvedDescription = description ?? t("detailNotFound.description")
  const resolvedBackLabel = backLabel ?? t("actions.back")

  return (
    <PageContainer variant="default">
      <EmptyState
        icon={icon}
        title={resolvedTitle}
        description={resolvedDescription}
        action={
          <Button onClick={onBack} variant="outline" className="rounded-full">
            {resolvedBackLabel}
          </Button>
        }
      />
    </PageContainer>
  )
}
