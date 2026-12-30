import { PageCard, PageHeader } from "@/components/common"
import { WeekPickerActions } from "@/components/features/attendance/calendar/WeekPickerActions"
import { AvailabilityWeekGrid } from "@/components/features/attendance/part-time-availability/AvailabilityWeekGrid"
import { EmployeeAvailabilityStatusAlerts } from "@/components/features/attendance/part-time-availability/EmployeeAvailabilityStatusAlerts"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { useEmployeePartTimeAvailabilityForm } from "@/hooks/attendance/use-employee-part-time-availability-form"
import { useLocale } from "@/hooks/use-locale"
import type { IPartTimeWeeklyAvailability } from "@/types/part-time-availability.types"

import { ChevronLeft, ChevronRight, Save, Send } from "lucide-react"

/** Props for the employee weekly part-time availability self-service form. */
export interface IEmployeePartTimeAvailabilityFormProps {
  availability: IPartTimeWeeklyAvailability | null | undefined
  weekStart: Date
  weekStartKey: string
  weekRangeLabel: string
  earliestWeekStart: Date
  earliestWeekStartKey: string
  canGoToPreviousWeek: boolean
  onWeekStartChange: (nextWeekStart: Date) => void
  onShiftWeek: (offset: number) => void
}

/**
 * Renders the employee self-service part-time availability form with week picker,
 * per-day availability grid, and free-form note field.
 * Presentation only; validation and mutations live in `useEmployeePartTimeAvailabilityForm`.
 *
 * @param props - Active week context, existing availability, and navigation handlers (`IEmployeePartTimeAvailabilityFormProps`).
 */
export function EmployeePartTimeAvailabilityForm({
  availability,
  weekStart,
  weekStartKey,
  weekRangeLabel,
  earliestWeekStart,
  earliestWeekStartKey,
  canGoToPreviousWeek,
  onWeekStartChange,
  onShiftWeek,
}: IEmployeePartTimeAvailabilityFormProps) {
  const { t } = useLocale()
  const { days, note, setNote, isUpdate, submitLabel, handleDayChange, handleSubmit, isPending } =
    useEmployeePartTimeAvailabilityForm({ availability, weekStartKey })

  const SubmitIcon = isUpdate ? Save : Send

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("attendance:partTime.employeeForm.title")}
        description={t("attendance:partTime.employeeForm.description")}
        actions={
          <Button
            type="button"
            size="lg"
            className="rounded-full px-6"
            disabled={isPending}
            onClick={() => {
              void handleSubmit()
            }}
          >
            <SubmitIcon className="mr-2 size-4" />
            {submitLabel}
          </Button>
        }
      />

      <EmployeeAvailabilityStatusAlerts availability={availability} />

      <PageCard
        padding="lg"
        title={t("attendance:partTime.employeeForm.scheduleTitle")}
        headerAction={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="size-8 rounded-full"
              disabled={!canGoToPreviousWeek}
              onClick={() => {
                onShiftWeek(-1)
              }}
              aria-label={t("attendance:partTime.weekNav.previousWeek")}
            >
              <ChevronLeft className="size-4" />
            </Button>
            <WeekPickerActions
              weekStartIso={weekStartKey}
              weekRangeLabel={weekRangeLabel}
              minWeekStartIso={earliestWeekStartKey}
              defaultWeekStart={earliestWeekStart}
              defaultWeekLabel={t("attendance:partTime.weekNav.nextUpcomingWeek")}
              onWeekStartChange={onWeekStartChange}
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="size-8 rounded-full"
              onClick={() => {
                onShiftWeek(1)
              }}
              aria-label={t("attendance:partTime.weekNav.nextWeek")}
            >
              <ChevronRight className="size-4" />
            </Button>
          </div>
        }
        bodyClassName="space-y-5"
      >
        <AvailabilityWeekGrid
          weekStart={weekStart}
          days={days}
          disabled={isPending}
          onDayChange={handleDayChange}
        />

        <div className="space-y-2 pt-2 border-t border-border/50">
          <label
            htmlFor="employee-part-time-note"
            className="text-xs font-semibold text-foreground uppercase tracking-wider block"
          >
            {t("attendance:partTime.employeeForm.noteLabel")}
          </label>
          <Textarea
            id="employee-part-time-note"
            value={note}
            onChange={(event) => {
              setNote(event.target.value)
            }}
            placeholder={t("attendance:partTime.employeeForm.notePlaceholder")}
            className="min-h-24 resize-none rounded-xl bg-background border-border"
          />
        </div>
      </PageCard>
    </div>
  )
}
