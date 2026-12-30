import {
  type IRequisitionOfferRow,
  buildRequisitionOfferColumns,
} from "@/components/features/recruitment/requisition-workspace/requisition-offers-columns"
import { useLocale } from "@/hooks/use-locale"
import type { IKanbanApplication } from "@/types/recruitment.types"

import { useMemo, useState } from "react"

/**
 * Flattens requisition applications into offer rows, memoizes localized
 * table columns, and controls the create-offer dialog visibility state.
 *
 * @param applications - Candidate applications belonging to the active requisition.
 * @returns Translation helper, flattened offer rows, table columns, and dialog controls.
 */
export function useRequisitionOffersTab(applications: IKanbanApplication[]) {
  const { t, locale } = useLocale()
  const [isCreateOpen, setIsCreateOpen] = useState(false)

  const offers = useMemo<IRequisitionOfferRow[]>(
    () =>
      applications.flatMap((application) =>
        (application.offers ?? []).map((offer) => ({ application, offer })),
      ),
    [applications],
  )

  const columns = useMemo(() => buildRequisitionOfferColumns(t, locale), [locale, t])

  return {
    t,
    offers,
    columns,
    isCreateOpen,
    setIsCreateOpen,
  }
}
