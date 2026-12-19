import { EmptyState, PageContainer } from "@/components/common"
import { Button } from "@/components/ui/button"
import { useLocale } from "@/hooks/use-locale"

import React from "react"

import { AlertCircle } from "lucide-react"
import { useNavigate } from "react-router-dom"

export interface IProjectDetailErrorStateProps {
  title?: string
  description?: string
  backUrl?: string
  backLabel?: string
}

/**
 * Presenter component that displays error and not found state for the Project Detail page.
 */
export const ProjectDetailErrorState: React.FC<IProjectDetailErrorStateProps> = ({
  title,
  description,
  backUrl = "/project/list",
  backLabel,
}) => {
  const { t } = useLocale()
  const navigate = useNavigate()
  const resolvedTitle = title ?? t("project:coreDashboard.detailError.title")
  const resolvedDescription = description ?? t("project:coreDashboard.detailError.description")
  const resolvedBackLabel = backLabel ?? t("project:coreDashboard.detailError.backLabel")

  return (
    <PageContainer variant="default">
      <EmptyState
        icon={AlertCircle}
        title={resolvedTitle}
        description={resolvedDescription}
        action={
          <Button
            onClick={() => {
              navigate(backUrl)
            }}
            className="rounded-full"
          >
            {resolvedBackLabel}
          </Button>
        }
      />
    </PageContainer>
  )
}
