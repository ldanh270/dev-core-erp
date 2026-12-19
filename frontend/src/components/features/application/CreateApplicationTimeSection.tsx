import { CommonDateFields } from "@/components/features/application/time-section/CommonDateFields"
import { ForgotCardApplicationFields } from "@/components/features/application/time-section/ForgotCardApplicationFields"
import { LeaveApplicationFields } from "@/components/features/application/time-section/LeaveApplicationFields"
import { OvertimeAndLateEarlyFields } from "@/components/features/application/time-section/OvertimeAndLateEarlyFields"
import { RegimeApplicationFields } from "@/components/features/application/time-section/RegimeApplicationFields"
import { ShiftSelectionField } from "@/components/features/application/time-section/ShiftSelectionField"
import { ShiftSwapApplicationFields } from "@/components/features/application/time-section/ShiftSwapApplicationFields"
import { TimeSectionHeader } from "@/components/features/application/time-section/TimeSectionHeader"
import { APPLICATION_TYPES } from "@/config/entities/attendance.config"
import { useApplicationShifts } from "@/hooks/application/use-application-shifts"
import type { IApplicationFormState } from "@/hooks/application/use-create-application-form"
import { useLocale } from "@/hooks/use-locale"
import type { IEmployee } from "@/types/employee.types"

/** Props accepted by `CreateApplicationTimeSection`. */
export interface ICreateApplicationTimeSectionProps {
  type: string
  form: IApplicationFormState
  set: <K extends keyof IApplicationFormState>(k: K, v: IApplicationFormState[K]) => void
  employees: IEmployee[]
  formIndex?: number
  onRemove?: () => void
}

/**
 * Orchestrates type-specific scheduling, shift, and evidence sub-sections for an application form.
 * Delegates shift fetching to `useApplicationShifts` and field groups to focused subcomponents.
 *
 * @param props - Form state, mutation setter, and employee options (`ICreateApplicationTimeSectionProps`).
 */
export function CreateApplicationTimeSection({
  type,
  form,
  set,
  employees,
  formIndex,
  onRemove,
}: ICreateApplicationTimeSectionProps) {
  const { t } = useLocale()
  const { shifts, partnerShifts } = useApplicationShifts({
    type,
    startDate: form.startDate,
    swapWithEmployeeId: form.swapWithEmployeeId,
    swapWithDate: form.swapWithDate,
  })

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const startDateObj = form.startDate ? new Date(form.startDate) : null
  const endDateObj = form.endDate ? new Date(form.endDate) : null

  const isStartDatePast = startDateObj ? startDateObj < today : false
  const isStartDateFuture = startDateObj ? startDateObj > today : false
  const isEndDateBeforeStart = startDateObj && endDateObj ? endDateObj < startDateObj : false

  const isForgotCard = type === APPLICATION_TYPES.FORGOT_CARD.LABEL
  const showDatePastError = !isForgotCard && isStartDatePast
  const showDateFutureError = isForgotCard && isStartDateFuture

  return (
    <div className="relative flex shrink-0 flex-col overflow-visible rounded-xl border border-border bg-background shadow-sm">
      <TimeSectionHeader type={type} formIndex={formIndex} onRemove={onRemove} />

      <div className="p-5">
        {type === APPLICATION_TYPES.LEAVE.LABEL ? (
          <LeaveApplicationFields
            form={form}
            set={set}
            isStartDatePast={isStartDatePast}
            isEndDateBeforeStart={isEndDateBeforeStart}
          />
        ) : (
          <div className="grid grid-cols-2 gap-6">
            <CommonDateFields
              type={type}
              form={form}
              set={set}
              showDatePastError={showDatePastError}
              showDateFutureError={showDateFutureError}
              isEndDateBeforeStart={isEndDateBeforeStart}
            />

            <ShiftSelectionField type={type} form={form} set={set} shifts={shifts} />

            <OvertimeAndLateEarlyFields type={type} form={form} set={set} />

            <RegimeApplicationFields type={type} form={form} set={set} />

            <ForgotCardApplicationFields type={type} form={form} set={set} />

            <ShiftSwapApplicationFields
              type={type}
              form={form}
              set={set}
              partnerShifts={partnerShifts}
              employees={employees}
            />

            <div className="col-span-2 space-y-1.5">
              <label className="text-xs font-medium text-foreground">
                {t("application:createPage.timeSection.reasonNoteLabel")}
              </label>
              <textarea
                rows={2}
                placeholder={t("application:createPage.timeSection.reasonNotePlaceholder")}
                value={form.reason}
                onChange={(e) => {
                  set("reason", e.target.value)
                }}
                className="w-full rounded-xl border border-input bg-background p-3 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
