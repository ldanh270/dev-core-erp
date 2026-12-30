/**
 * UI constants for PT Spent Time screens (labels, toasts, filters).
 * Business rules live in backend configs/rules/project.config.ts.
 */
import {
  SPENT_TIME_STATUS,
  SPENT_TIME_STATUSES,
  getSpentTimeStatusLabel,
} from "@/config/entities/project.config"
import { i18n } from "@/i18n"
import type { SpentTimeStatus } from "@/types/spent-time.types"

/** UI filter value for showing all spent-time statuses in project tab. */
export const SPENT_TIME_FILTER = {
  ALL: "all",
} as const

export type SpentTimeFilterValue = SpentTimeStatus | typeof SPENT_TIME_FILTER.ALL

export const SPENT_TIME_STATUS_PILL_VARIANT = {
  APPROVED: "success",
  REJECTED: "danger",
  PENDING: "warning",
} as const

export type SpentTimeStatusPillVariant =
  (typeof SPENT_TIME_STATUS_PILL_VARIANT)[keyof typeof SPENT_TIME_STATUS_PILL_VARIANT]

export const SPENT_TIME_UI = {
  get FILTER_ALL_LABEL(): string {
    return i18n.t("project:coreDashboard.spentTimeUi.filterAll")
  },
  get TAB_TITLE(): string {
    return i18n.t("project:coreDashboard.spentTimeUi.tabTitle")
  },
  get BULK_APPROVE_PREFIX(): string {
    return i18n.t("project:coreDashboard.spentTimeUi.bulkApprovePrefix")
  },
  get EMPTY_PROJECT_LIST(): string {
    return i18n.t("project:coreDashboard.spentTimeUi.emptyProjectList")
  },
  get APPROVE_ACTION_TITLE(): string {
    return i18n.t("project:coreDashboard.spentTimeUi.approveAction")
  },
  get REJECT_ACTION_TITLE(): string {
    return i18n.t("project:coreDashboard.spentTimeUi.rejectAction")
  },
  get REJECT_REASON_PROMPT(): string {
    return i18n.t("project:coreDashboard.spentTimeUi.rejectReasonPrompt")
  },
  get TOAST_APPROVED(): string {
    return i18n.t("project:coreDashboard.spentTimeUi.toastApproved")
  },
  get TOAST_REJECTED(): string {
    return i18n.t("project:coreDashboard.spentTimeUi.toastRejected")
  },
  get TOAST_BULK_APPROVED(): string {
    return i18n.t("project:coreDashboard.spentTimeUi.toastBulkApproved")
  },
  get TABLE_EMPLOYEE(): string {
    return i18n.t("project:coreDashboard.spentTimeUi.tableEmployee")
  },
  get TABLE_TASK(): string {
    return i18n.t("project:coreDashboard.spentTimeUi.tableTask")
  },
  get TABLE_DATE(): string {
    return i18n.t("project:coreDashboard.spentTimeUi.tableDate")
  },
  get TABLE_HOURS(): string {
    return i18n.t("project:coreDashboard.spentTimeUi.tableHours")
  },
  get TABLE_STATUS(): string {
    return i18n.t("project:coreDashboard.spentTimeUi.tableStatus")
  },
  get TABLE_ACTIONS(): string {
    return i18n.t("project:coreDashboard.spentTimeUi.tableActions")
  },
  EMPTY_CELL: "—",
  get TASK_SECTION_TITLE(): string {
    return i18n.t("project:coreDashboard.spentTimeUi.taskSectionTitle")
  },
  get TASK_HOURS_SUFFIX(): string {
    return i18n.t("project:coreDashboard.spentTimeUi.taskHoursSuffix")
  },
  get TASK_EMPTY_LIST(): string {
    return i18n.t("project:coreDashboard.spentTimeUi.taskEmptyList")
  },
  get TASK_TOAST_APPROVED(): string {
    return i18n.t("project:coreDashboard.spentTimeUi.taskToastApproved")
  },
  get TASK_TOAST_REJECTED(): string {
    return i18n.t("project:coreDashboard.spentTimeUi.taskToastRejected")
  },
  get TASK_DELETE_CONFIRM(): string {
    return i18n.t("project:coreDashboard.spentTimeUi.taskDeleteConfirm")
  },
  TASK_HOURS_BADGE_SUFFIX: "h",
} as const

/** Maps a spent-time approval status to its semantic `StatusPill` visual variant. */
export function getSpentTimeStatusPillVariant(status: SpentTimeStatus): SpentTimeStatusPillVariant {
  switch (status) {
    case SPENT_TIME_STATUS.APPROVED:
      return SPENT_TIME_STATUS_PILL_VARIANT.APPROVED
    case SPENT_TIME_STATUS.REJECTED:
      return SPENT_TIME_STATUS_PILL_VARIANT.REJECTED
    default:
      return SPENT_TIME_STATUS_PILL_VARIANT.PENDING
  }
}

/** Builds localized dropdown filter options for spent-time activity and approval statuses. */
export function buildSpentTimeFilterOptions(
  _lng?: string,
): { value: SpentTimeFilterValue; label: string }[] {
  const opts = _lng ? { lng: _lng } : {}
  return [
    {
      value: SPENT_TIME_FILTER.ALL,
      label: i18n.t("project:coreDashboard.spentTimeUi.filterAll", opts),
    },
    ...SPENT_TIME_STATUSES.map((status) => ({
      value: status,
      label: getSpentTimeStatusLabel(status),
    })),
  ]
}

/** Formats the localized bulk-approve button label including the selected entry count. */
export function formatBulkApproveLabel(count: number): string {
  return `${SPENT_TIME_UI.BULK_APPROVE_PREFIX} (${count})`
}
