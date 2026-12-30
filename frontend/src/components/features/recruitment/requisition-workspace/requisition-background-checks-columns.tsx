import { type IDataTableColumn, StatusPill } from "@/components/common"
import {
  getBgcGroupLabel,
  getBgcStatusLabel,
  getBgcStatusVariant,
} from "@/config/entities/recruitment.config"
import type { useLocale } from "@/hooks/use-locale"
import type { IKanbanApplication } from "@/types/recruitment.types"

/** Flattened table row pairing a candidate application with its linked offer background check. */
export interface IRequisitionBackgroundCheckRow {
  application: IKanbanApplication
  check: Exclude<
    NonNullable<IKanbanApplication["offers"]>[number]["backgroundCheck"],
    null | undefined
  >
}

/**
 * Builds localized `DataTablePage` column definitions for requisition background checks.
 *
 * @param t - Translation helper from `useLocale`.
 * @returns Ordered column array rendering candidate name, email, verification group, and status pill.
 */
export function buildRequisitionBackgroundCheckColumns(
  t: ReturnType<typeof useLocale>["t"],
): IDataTableColumn<IRequisitionBackgroundCheckRow>[] {
  return [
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
  ]
}
