import {
  type IRequisitionBackgroundCheckRow,
  buildRequisitionBackgroundCheckColumns,
} from "@/components/features/recruitment/requisition-workspace/requisition-background-checks-columns"
import { useLocale } from "@/hooks/use-locale"
import type { IKanbanApplication } from "@/types/recruitment.types"

import { useMemo } from "react"

/**
 * Flattens requisition candidate offers into background-check rows and memoizes
 * localized table columns for `RequisitionBackgroundChecksTab`.
 *
 * @param applications - Candidate applications belonging to the active requisition.
 * @returns Translation helper, flattened verification rows, and table column definitions.
 */
export function useRequisitionBackgroundChecksTab(applications: IKanbanApplication[]) {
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

  const columns = useMemo(() => buildRequisitionBackgroundCheckColumns(t), [t])

  return {
    t,
    checks,
    columns,
  }
}
