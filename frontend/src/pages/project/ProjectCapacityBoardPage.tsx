import { PageContainer, PageHeader } from "@/components/common"
import { ProjectCapacityBoard } from "@/components/features/project/ProjectCapacityBoard"
import { useLocale } from "@/hooks/use-locale"

/**
 * Project-level Capacity Copilot board page orchestrator.
 * Displays weekly capacity forecasting to assist staffing coordination.
 */
export default function ProjectCapacityBoardPage() {
  const { t } = useLocale()

  return (
    <PageContainer variant="table">
      <PageHeader
        title={t("project:coreDashboard.capacityPage.title")}
        description={t("project:coreDashboard.capacityPage.description")}
      />

      <ProjectCapacityBoard />
    </PageContainer>
  )
}
