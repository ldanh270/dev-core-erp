import { StatusPill } from "@/components/common/StatusPill"
import {
  PART_TIME_AVAILABILITY_ASSIGN_LABELS,
  getPartTimeAvailabilityStatusLabel,
  getPartTimeAvailabilityStatusVariant,
} from "@/config/entities/part-time-availability.config"
import { TYPOGRAPHY } from "@/config/typography.config"
import { useAdminPartTimeAvailabilityCard } from "@/hooks/attendance/use-admin-part-time-availability-card"
import { useLocale } from "@/hooks/use-locale"
import { cn } from "@/lib/utils"
import type {
  IPartTimeWeeklyAvailability,
  ISuggestPartTimeEmployeeSuggestion,
} from "@/types/part-time-availability.types"

import { ChevronRight } from "lucide-react"

import { AdminPartTimeAvailabilityAssignDrawer } from "./AdminPartTimeAvailabilityAssignDrawer"

/** Props for an employee availability summary card in the admin roster. */
export interface IAdminPartTimeAvailabilityCardProps {
  availability: IPartTimeWeeklyAvailability
  weekStart: Date
  weekStartKey: string
  suggestion?: ISuggestPartTimeEmployeeSuggestion
}

/**
 * Renders a compact roster card showing an employee's weekly availability summaries,
 * assignment status pill, optional suggestion score, and trigger for the assign drawer.
 * Presentation only; derived cells and drawer state live in `useAdminPartTimeAvailabilityCard`.
 *
 * @param props - Availability record, week range metadata, and optional suggestion (`IAdminPartTimeAvailabilityCardProps`).
 */
export function AdminPartTimeAvailabilityCard({
  availability,
  weekStart,
  weekStartKey,
  suggestion,
}: IAdminPartTimeAvailabilityCardProps) {
  const { t } = useLocale()
  const { drawerOpen, openDrawer, closeDrawer, dayCells, employeeName, topReason } =
    useAdminPartTimeAvailabilityCard({
      availability,
      weekStart,
      suggestion,
    })

  return (
    <>
      <div className="flex w-full items-start justify-between gap-4 rounded-xl border border-border bg-card p-5 shadow-xs transition-colors hover:border-border/80">
        <div className="min-w-0 flex-1 space-y-3">
          <div>
            <button
              type="button"
              className="text-sm font-semibold text-primary underline-offset-4 hover:underline"
              onClick={openDrawer}
            >
              {employeeName}
            </button>
            <p className={TYPOGRAPHY.CELL_SECONDARY}>{availability.employee?.email}</p>
            {topReason ? (
              <p className={cn("mt-1", TYPOGRAPHY.CELL_SECONDARY)}>{topReason}</p>
            ) : null}
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 xl:grid-cols-7">
            {dayCells.map((cell) => (
              <div
                key={cell.dayOfWeek}
                className="rounded-lg border border-border/60 bg-muted/30 px-2.5 py-2"
              >
                <p className="text-xs font-semibold text-foreground">{cell.shortDate}</p>
                <p className={cn("mt-0.5", TYPOGRAPHY.CELL_SECONDARY)}>{cell.summary}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="flex shrink-0 flex-col items-end gap-2">
          <StatusPill
            label={getPartTimeAvailabilityStatusLabel(availability.status)}
            variant={getPartTimeAvailabilityStatusVariant(availability.status)}
          />
          {suggestion ? (
            <p className="text-xs font-semibold text-primary">
              {PART_TIME_AVAILABILITY_ASSIGN_LABELS.SCORE_LABEL}: {suggestion.score}
            </p>
          ) : null}
          {availability.hasAssignedShifts ? (
            <p className="text-xs font-semibold text-primary">
              {t("attendance:partTime.card.assignedBadge")}
            </p>
          ) : null}
          <button
            type="button"
            className="rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            onClick={openDrawer}
            aria-label={t("attendance:partTime.card.assignAriaLabel", { name: employeeName })}
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>

      <AdminPartTimeAvailabilityAssignDrawer
        availability={availability}
        weekStart={weekStart}
        weekStartKey={weekStartKey}
        isOpen={drawerOpen}
        onClose={closeDrawer}
        suggestion={suggestion}
      />
    </>
  )
}
