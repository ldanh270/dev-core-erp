import { useAdminPartTimeAvailabilityAssignPanel } from "@/hooks/attendance/use-admin-part-time-availability-assign-panel"
import { useLocale } from "@/hooks/use-locale"
import type {
  IPartTimeWeeklyAvailability,
  ISuggestPartTimeEmployeeSuggestion,
} from "@/types/part-time-availability.types"

import { AdminPartTimeAvailabilityAssignPanelForm } from "./AdminPartTimeAvailabilityAssignPanelForm"

/** Props for the admin employee header and shift assignment drawer panel. */
export interface IAdminPartTimeAvailabilityAssignPanelProps {
  availability: IPartTimeWeeklyAvailability
  weekStart: Date
  weekStartKey: string
  onAssigned?: () => void
  suggestion?: ISuggestPartTimeEmployeeSuggestion
}

/**
 * Renders the employee summary header and mounts `AdminPartTimeAvailabilityAssignPanelForm`
 * keyed by availability ID. Presentation only; derived lookups live in `useAdminPartTimeAvailabilityAssignPanel`.
 *
 * @param props - Availability record, week range, optional suggestion, and completion callback (`IAdminPartTimeAvailabilityAssignPanelProps`).
 */
export function AdminPartTimeAvailabilityAssignPanel({
  availability,
  weekStart,
  weekStartKey,
  onAssigned,
  suggestion,
}: IAdminPartTimeAvailabilityAssignPanelProps) {
  const { t } = useLocale()
  const { weekDates, canAssign, dayMap, employeeName, avatarInitials } =
    useAdminPartTimeAvailabilityAssignPanel({
      availability,
      weekStart,
    })

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-border/60 px-6 pb-5 pt-14 flex items-start gap-4">
        <div className="size-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg uppercase shrink-0">
          {avatarInitials}
        </div>
        <div className="space-y-1 flex-1">
          <p className="text-lg font-bold text-foreground">{employeeName}</p>
          <p className="text-sm text-muted-foreground">{availability.employee?.email}</p>
          {suggestion ? (
            <p className="text-xs text-muted-foreground">
              {t("attendance:partTime.assign.scoreLabel")}: {suggestion.score}
              {suggestion.reasons[0] ? ` — ${suggestion.reasons[0]}` : ""}
            </p>
          ) : null}
          {availability.note ? (
            <div className="mt-2.5 rounded-lg border border-warning/20 bg-warning/10 px-3 py-2 text-xs text-warning">
              <span className="font-semibold">
                {t("attendance:partTime.assignPanel.noteLabel")}
              </span>{" "}
              {availability.note}
            </div>
          ) : null}
        </div>
      </div>

      <AdminPartTimeAvailabilityAssignPanelForm
        key={availability.id}
        availability={availability}
        weekStartKey={weekStartKey}
        onAssigned={onAssigned}
        canAssign={canAssign}
        weekDates={weekDates}
        dayMap={dayMap}
        suggestionAssignments={suggestion?.assignments}
      />
    </div>
  )
}
