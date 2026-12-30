import {
  type IRequisitionInterviewRow,
  buildRequisitionInterviewColumns,
} from "@/components/features/recruitment/requisition-workspace/requisition-interviews-columns"
import { useLocale } from "@/hooks/use-locale"
import type { IKanbanApplication } from "@/types/recruitment.types"

import { useMemo, useState } from "react"

/**
 * Flattens requisition applications into interview rows, memoizes localized
 * table columns, and controls the schedule-interview dialog state.
 *
 * @param applications - Candidate applications belonging to the active requisition.
 * @returns Translation helper, flattened rows, table columns, and dialog visibility controls.
 */
export function useRequisitionInterviewsTab(applications: IKanbanApplication[]) {
  const { t } = useLocale()
  const [isScheduleOpen, setIsScheduleOpen] = useState(false)

  const interviews = useMemo<IRequisitionInterviewRow[]>(
    () =>
      applications.flatMap((application) =>
        (application.interviewRounds ?? []).map((interview) => ({ application, interview })),
      ),
    [applications],
  )

  const columns = useMemo(() => buildRequisitionInterviewColumns(t), [t])

  return {
    t,
    interviews,
    columns,
    isScheduleOpen,
    setIsScheduleOpen,
  }
}
