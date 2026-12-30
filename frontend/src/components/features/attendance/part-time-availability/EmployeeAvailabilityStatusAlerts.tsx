import { PART_TIME_AVAILABILITY_STATUS } from "@/config/entities/part-time-availability.config"
import { useLocale } from "@/hooks/use-locale"
import type { IPartTimeWeeklyAvailability } from "@/types/part-time-availability.types"

import { AlertCircle, Info } from "lucide-react"

/** Props for the submitted and rejection status alerts shown above the availability form. */
export interface IEmployeeAvailabilityStatusAlertsProps {
  availability: IPartTimeWeeklyAvailability | null | undefined
}

/**
 * Renders informational and rejection banners reflecting the current submission status
 * of an employee's weekly part-time availability.
 *
 * @param props - Current weekly availability record (`IEmployeeAvailabilityStatusAlertsProps`).
 */
export function EmployeeAvailabilityStatusAlerts({
  availability,
}: IEmployeeAvailabilityStatusAlertsProps) {
  const { t } = useLocale()

  return (
    <>
      {availability?.status === PART_TIME_AVAILABILITY_STATUS.SUBMITTED ? (
        <div className="flex items-start gap-3 rounded-xl border border-border/70 bg-muted/30 px-4 py-3">
          <Info className="mt-0.5 size-4 shrink-0 text-primary" />
          <div>
            <p className="text-sm font-medium text-foreground">
              {t("attendance:partTime.employeeForm.submittedTitle")}
            </p>
            <p className="text-xs text-muted-foreground">
              {t("attendance:partTime.employeeForm.submittedDescription")}
            </p>
          </div>
        </div>
      ) : null}

      {availability?.rejectReason ? (
        <div className="flex items-start gap-3 rounded-xl border border-destructive/25 bg-destructive/5 px-4 py-3">
          <AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" />
          <div>
            <p className="text-sm font-medium text-destructive">
              {t("attendance:partTime.employeeForm.rejectedTitle")}
            </p>
            <p className="text-xs text-destructive/90">{availability.rejectReason}</p>
          </div>
        </div>
      ) : null}
    </>
  )
}
