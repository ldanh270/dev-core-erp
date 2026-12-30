import { Button } from "@/components/ui/button"
import { WORK_WEEK_DISPLAY_DAY_ORDER } from "@/config/entities/attendance.config"
import { usePartTimeSuggestionMatrix } from "@/hooks/attendance/use-part-time-suggestion-matrix"
import { useLocale } from "@/hooks/use-locale"
import type {
  IPartTimeUnassignedGap,
  ISuggestPartTimeCoverage,
  ISuggestPartTimeEmployeeSuggestion,
} from "@/types/part-time-availability.types"

/** Props for the reviewable part-time shift suggestion matrix and coverage badges. */
export interface IPartTimeSuggestionMatrixProps {
  weekStartKey: string
  suggestions: ISuggestPartTimeEmployeeSuggestion[]
  coverage: ISuggestPartTimeCoverage[]
  gaps: IPartTimeUnassignedGap[]
}

/**
 * Renders the selectable part-time shift suggestion table along with shift coverage
 * summaries and uncovered demand badges.
 * Presentation only; selection and bulk-assign mutations live in `usePartTimeSuggestionMatrix`.
 *
 * @param props - Target week key, suggested employee assignments, coverage metrics, and gaps (`IPartTimeSuggestionMatrixProps`).
 */
export function PartTimeSuggestionMatrix({
  weekStartKey,
  suggestions,
  coverage,
  gaps,
}: IPartTimeSuggestionMatrixProps) {
  const { t } = useLocale()
  const { selectedIds, dayLabels, assignmentsByEmployeeDay, isPending, toggle, confirmSelected } =
    usePartTimeSuggestionMatrix({ weekStartKey, suggestions })

  return (
    <section
      className="space-y-3 rounded-xl border border-border bg-card p-4"
      data-testid="pt-suggestion-matrix"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-foreground">
            {t("attendance:partTime.suggestionMatrix.title")}
          </h3>
          <p className="text-xs text-muted-foreground">
            {t("attendance:partTime.suggestionMatrix.description")}
          </p>
        </div>
        <Button
          type="button"
          className="rounded-full"
          disabled={selectedIds.size === 0 || isPending}
          onClick={() => {
            void confirmSelected()
          }}
          data-testid="confirm-selected-suggestions"
        >
          {t("attendance:partTime.suggestionMatrix.confirmButton", { count: selectedIds.size })}
        </Button>
      </div>

      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="min-w-full text-xs">
          <thead className="bg-muted/60 text-muted-foreground">
            <tr>
              <th className="px-3 py-2 text-left">
                {t("attendance:partTime.suggestionMatrix.selectColumn")}
              </th>
              <th className="px-3 py-2 text-left">
                {t("attendance:partTime.suggestionMatrix.employeeColumn")}
              </th>
              {WORK_WEEK_DISPLAY_DAY_ORDER.map((day) => (
                <th key={day} className="px-3 py-2 text-left">
                  {dayLabels.get(day)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {suggestions.map((suggestion) => (
              <tr key={suggestion.availabilityId} className="border-t border-border">
                <td className="px-3 py-2">
                  <input
                    className="size-4 rounded-full accent-primary"
                    type="checkbox"
                    checked={selectedIds.has(suggestion.availabilityId)}
                    onChange={() => {
                      toggle(suggestion.availabilityId)
                    }}
                    aria-label={t("attendance:partTime.suggestionMatrix.selectEmployeeAriaLabel", {
                      name: suggestion.employeeName,
                    })}
                  />
                </td>
                <td className="whitespace-nowrap px-3 py-2 font-medium text-foreground">
                  {suggestion.employeeName}
                  <span className="ml-2 text-muted-foreground">{suggestion.score}</span>
                </td>
                {WORK_WEEK_DISPLAY_DAY_ORDER.map((day) => (
                  <td key={day} className="whitespace-nowrap px-3 py-2 text-muted-foreground">
                    {assignmentsByEmployeeDay.get(`${suggestion.availabilityId}:${day}`) ?? "—"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap gap-2 text-xs">
        {coverage.map((item) => (
          <span
            key={`${item.shiftId}:${item.dayOfWeek}`}
            className="rounded-full bg-secondary px-3 py-1 text-secondary-foreground"
          >
            {dayLabels.get(item.dayOfWeek)} {item.shiftName}: {item.assignedCount}/
            {item.requiredCount}
          </span>
        ))}
        {gaps.map((gap) => (
          <span
            key={`${gap.shiftId}:${gap.dayOfWeek}`}
            className="rounded-full bg-destructive/10 px-3 py-1 text-destructive"
          >
            {t("attendance:partTime.suggestionMatrix.gapBadge", {
              count: gap.missingCount,
              day: dayLabels.get(gap.dayOfWeek) ?? "",
              shift: gap.shiftName,
            })}
          </span>
        ))}
      </div>
    </section>
  )
}
