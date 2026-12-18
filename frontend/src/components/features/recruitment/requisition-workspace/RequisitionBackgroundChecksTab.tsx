import { PageCard } from "@/components/common"
import { StatusPill } from "@/components/common/StatusPill"
import {
  getBgcGroupLabel,
  getBgcStatusLabel,
  getBgcStatusVariant,
} from "@/config/entities/recruitment.config"
import { useLocale } from "@/hooks/use-locale"
import type { IKanbanApplication } from "@/types/recruitment.types"

import { EmptyRow } from "./EmptyRow"
import { WorkspaceHeader } from "./WorkspaceHeader"

interface IRequisitionBackgroundChecksTabProps {
  applications: IKanbanApplication[]
}

/**
 * Pure presentational tab listing background check verifications
 * across candidate offers within a requisition.
 */
export function RequisitionBackgroundChecksTab({
  applications,
}: IRequisitionBackgroundChecksTabProps) {
  const { t } = useLocale()
  const checks = applications.flatMap((application) =>
    (application.offers ?? [])
      .filter((offer) => offer.backgroundCheck)
      .map((offer) => ({
        application,
        check: offer.backgroundCheck as Exclude<typeof offer.backgroundCheck, null | undefined>,
      })),
  )

  return (
    <PageCard padding="sm">
      <WorkspaceHeader
        title={t("recruitment:coreDashboard.requisitionDetail.backgroundChecks.title")}
        description={t("recruitment:coreDashboard.requisitionDetail.backgroundChecks.description")}
        count={checks.length}
      />
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b text-left text-muted-foreground">
            <tr>
              <th className="p-3">
                {t("recruitment:coreDashboard.requisitionDetail.backgroundChecks.candidateCol")}
              </th>
              <th className="p-3">
                {t("recruitment:coreDashboard.requisitionDetail.backgroundChecks.emailCol")}
              </th>
              <th className="p-3">
                {t("recruitment:coreDashboard.requisitionDetail.backgroundChecks.groupCol")}
              </th>
              <th className="p-3">
                {t("recruitment:coreDashboard.requisitionDetail.backgroundChecks.statusCol")}
              </th>
            </tr>
          </thead>
          <tbody>
            {checks.map(({ application, check }) => (
              <tr key={check.id} className="border-b last:border-0">
                <td className="p-3 font-medium">{application.candidate.fullName}</td>
                <td className="p-3 text-muted-foreground">{application.candidate.email}</td>
                <td className="p-3">{getBgcGroupLabel(check.group)}</td>
                <td className="p-3">
                  <StatusPill
                    label={getBgcStatusLabel(check.status)}
                    variant={getBgcStatusVariant(check.status)}
                  />
                </td>
              </tr>
            ))}
            <EmptyRow
              visible={checks.length === 0}
              message={t("recruitment:coreDashboard.requisitionDetail.backgroundChecks.empty")}
            />
          </tbody>
        </table>
      </div>
    </PageCard>
  )
}
