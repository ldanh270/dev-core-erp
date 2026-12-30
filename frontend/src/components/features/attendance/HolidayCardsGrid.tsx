import { EmptyState, QueryState, StatusPill } from "@/components/common"
import { Button } from "@/components/ui/button"
import {
  HOLIDAY_SCOPE,
  HOLIDAY_TYPE,
  type IHolidayScope,
  type IHolidayType,
} from "@/config/entities/attendance.config"
import { TYPOGRAPHY } from "@/config/typography.config"
import { useLocale } from "@/hooks/use-locale"
import { cn, formatDate } from "@/lib/utils"
import type { IHoliday } from "@/types/attendance.types"

import { Inbox, Loader2, Pencil, Plus, Trash2 } from "lucide-react"

/** Props for the holiday cards grid presenter. */
export interface IHolidayCardsGridProps {
  holidays?: IHoliday[]
  isLoading: boolean
  isAdmin: boolean
  year: number
  onEdit: (holiday: IHoliday) => void
  onDelete: (holiday: IHoliday) => void
  onOpenCreate: () => void
}

/**
 * Presenter grid rendering holiday items as responsive cards with standardized `QueryState`.
 */
export function HolidayCardsGrid({
  holidays,
  isLoading,
  isAdmin,
  year,
  onEdit,
  onDelete,
  onOpenCreate,
}: IHolidayCardsGridProps) {
  const { t } = useLocale()

  const getHolidayTypeText = (type: IHolidayType): string => {
    switch (type) {
      case HOLIDAY_TYPE.NATIONAL:
        return t("attendance:holidaysShifts.holidays.type.national")
      case HOLIDAY_TYPE.COMPANY:
        return t("attendance:holidaysShifts.holidays.type.company")
      default:
        return t("attendance:holidaysShifts.holidays.type.unknown")
    }
  }

  const getHolidayScopeText = (holiday: IHoliday): string => {
    const scope = (holiday.scope as IHolidayScope) || HOLIDAY_SCOPE.ALL
    switch (scope) {
      case HOLIDAY_SCOPE.POSITION:
        return holiday.position?.name
          ? t("attendance:holidaysShifts.holidays.scope.positionNamed", {
              name: holiday.position.name,
            })
          : t("attendance:holidaysShifts.holidays.scope.position")
      case HOLIDAY_SCOPE.EMPLOYEES: {
        const count = holiday.assignees?.length ?? 0
        return t(
          count === 1
            ? "attendance:holidaysShifts.holidays.scope.employeesCountOne"
            : "attendance:holidaysShifts.holidays.scope.employeesCountOther",
          { count },
        )
      }
      case HOLIDAY_SCOPE.ALL:
      default:
        return t("attendance:holidaysShifts.holidays.scope.all")
    }
  }

  return (
    <QueryState
      data={holidays}
      isLoading={isLoading}
      loadingFallback={
        <div className="flex justify-center py-12">
          <Loader2 className="size-6 animate-spin text-primary" />
        </div>
      }
      emptyFallback={
        <EmptyState
          icon={Inbox}
          title={t("attendance:holidaysShifts.holidays.cards.emptyTitle", { year })}
          description={
            isAdmin
              ? t("attendance:holidaysShifts.holidays.cards.emptyDescriptionAdmin")
              : t("attendance:holidaysShifts.holidays.cards.emptyDescriptionEmployee")
          }
          action={
            isAdmin ? (
              <Button
                className="rounded-full shadow-xs gap-1.5 font-semibold cursor-pointer"
                onClick={onOpenCreate}
              >
                <Plus className="size-4" />
                {t("attendance:holidaysShifts.holidays.cards.addFirstHoliday")}
              </Button>
            ) : null
          }
        />
      }
    >
      {(items) => (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((holiday) => {
            const scopeLabel = getHolidayScopeText(holiday)
            return (
              <div
                key={holiday.id}
                className="rounded-xl border border-border bg-card p-4 space-y-3 shadow-xs hover:border-primary/20 transition-all flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-0.5">
                      <span className={cn(TYPOGRAPHY.CELL_PRIMARY, "font-semibold")}>
                        {holiday.name}
                      </span>
                      <div className="flex items-center gap-2">
                        <StatusPill
                          label={getHolidayTypeText(holiday.type)}
                          variant={holiday.type === HOLIDAY_TYPE.NATIONAL ? "info" : "neutral"}
                        />
                        <StatusPill label={scopeLabel} variant="neutral" />
                      </div>
                    </div>
                    {isAdmin ? (
                      <div className="flex items-center gap-1 shrink-0">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-7 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
                          onClick={() => onEdit(holiday)}
                          aria-label={t("attendance:holidaysShifts.holidays.cards.editAria", {
                            name: holiday.name,
                          })}
                        >
                          <Pencil className="size-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-7 rounded-full text-muted-foreground hover:text-destructive hover:bg-destructive/10 cursor-pointer"
                          onClick={() => onDelete(holiday)}
                          aria-label={t("attendance:holidaysShifts.holidays.cards.deleteAria", {
                            name: holiday.name,
                          })}
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    ) : null}
                  </div>
                </div>

                <div className="pt-2 border-t border-border/40 flex items-center justify-between text-xs text-muted-foreground">
                  <span className="font-medium text-foreground">{formatDate(holiday.date)}</span>
                  <span>
                    {t("attendance:holidaysShifts.holidays.cards.createdAt", {
                      date: formatDate(holiday.createdAt),
                    })}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </QueryState>
  )
}
