import { DataTablePage, type IDataTableColumn, StatusPill } from "@/components/common"
import {
  getBgcGroupLabel,
  getBgcStatusLabel,
  getBgcStatusVariant,
} from "@/config/entities/recruitment.config"
import { useLocale } from "@/hooks/use-locale"
import type { IKanbanApplication } from "@/types/recruitment.types"

import { useMemo } from "react"

interface IRequisitionBackgroundCheckRow {
  application: IKanbanApplication
  check: Exclude<
    NonNullable<IKanbanApplication["offers"]>[number]["backgroundCheck"],
    null | undefined
  >
}

interface IRequisitionBackgroundChecksTabProps {
  applications: IKanbanApplication[]
}

/**
 * Tab listing background check verifications across candidate offers
 * within a requisition, powered by DataTablePage.
 */
export function RequisitionBackgroundChecksTab({
  applications,
}: IRequisitionBackgroundChecksTabProps) {
  const { t } = useLocale()

  const checks = useMemo<IRequisitionBackgroundCheckRow[]>(
    () =>
      applications.flatMap((application) =>
        (application.offers ?? [])
          .filter((offer) => offer.backgroundCheck)
          .map((offer) => ({
            application,
            check: offer.backgroundCheck as IRequisitionBackgroundCheckRow["check"],
          })),
      ),
    [applications],
  )

  const columns = useMemo<IDataTableColumn<IRequisitionBackgroundCheckRow>[]>(
    () => [
      {
        id: "candidate",
        header: t("recruitment:coreDashboard.requisitionDetail.backgroundChecks.candidateCol"),
        className: "font-medium",
        cell: ({ application }) => application.candidate.fullName,
      },
      {
        id: "email",
        header: t("recruitment:coreDashboard.requisitionDetail.backgroundChecks.emailCol"),
        className: "text-muted-foreground",
        cell: ({ application }) => application.candidate.email,
      },
      {
        id: "group",
        header: t("recruitment:coreDashboard.requisitionDetail.backgroundChecks.groupCol"),
        cell: ({ check }) => getBgcGroupLabel(check.group),
      },
      {
        id: "status",
        header: t("recruitment:coreDashboard.requisitionDetail.backgroundChecks.statusCol"),
        cell: ({ check }) => (
          <StatusPill
            label={getBgcStatusLabel(check.status)}
            variant={getBgcStatusVariant(check.status)}
          />
        ),
      },
    ],
    [t],
  )

  return (
    <DataTablePage<IRequisitionBackgroundCheckRow>
      variant="card"
      title={t("recruitment:coreDashboard.requisitionDetail.backgroundChecks.title")}
      description={t("recruitment:coreDashboard.requisitionDetail.backgroundChecks.description")}
      headerActions={
        <span className="text-xs text-muted-foreground">
          {t("recruitment:coreDashboard.workspaceHeader.itemsCount", {
            count: checks.length,
          })}
        </span>
      }
      columns={columns}
      data={checks}
      keyExtractor={({ check }) => check.id}
      emptyState={{
        title: t("recruitment:coreDashboard.requisitionDetail.backgroundChecks.empty"),
      }}
    />
  )
}
