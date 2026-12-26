import {
  type IDataTableColumn,
  StatusPill,
  TABLE_COL_WIDTH,
  getTableColWidthPx,
} from "@/components/common"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { TYPOGRAPHY } from "@/config/typography.config"
import { i18n } from "@/i18n"
import type { SupportedLocale } from "@/i18n/i18n.constants"
import { cn, minutesToTime } from "@/lib/utils"
import type { IWorkingShift } from "@/types/attendance.types"

import { Clock, MapPin, MoreHorizontal } from "lucide-react"

interface IShiftColumnsProps {
  currentPage: number
  pageSize: number
  onEdit: (shift: IWorkingShift) => void
  onDelete: (id: string) => void
  locale?: SupportedLocale
}

/**
 * Factory function defining data table column schema for working shift entities.
 * Configures shift timings, break periods, GPS geofencing status, and row-level actions.
 */
export function getShiftColumns({
  currentPage,
  pageSize,
  onEdit,
  onDelete,
  locale,
}: IShiftColumnsProps): IDataTableColumn<IWorkingShift>[] {
  const lngOptions: { lng?: SupportedLocale } = locale ? { lng: locale } : {}

  return [
    {
      id: "index",
      header: "#",
      width: getTableColWidthPx("INDEX"),
      minWidth: `${TABLE_COL_WIDTH.INDEX}px`,
      align: "center",
      sticky: true,
      cell: (_, idx) => (
        <span className={TYPOGRAPHY.CELL_CODE}>{(currentPage - 1) * pageSize + idx + 1}</span>
      ),
    },
    {
      id: "name",
      header: i18n.t("attendance:holidaysShifts.shifts.columns.name", lngOptions),
      width: getTableColWidthPx("TITLE"),
      minWidth: `${TABLE_COL_WIDTH.SCHEDULE}px`,
      sticky: true,
      cell: (shift) => (
        <button
          type="button"
          onClick={() => {
            onEdit(shift)
          }}
          className={cn(
            TYPOGRAPHY.CELL_PRIMARY,
            "rounded-full text-left hover:text-primary hover:underline focus:outline-none block max-w-full cursor-pointer",
          )}
        >
          {shift.name}
        </button>
      ),
    },
    {
      id: "workingHours",
      header: i18n.t("attendance:holidaysShifts.shifts.columns.workingHours", lngOptions),
      width: getTableColWidthPx("TYPE"),
      minWidth: `${TABLE_COL_WIDTH.TYPE}px`,
      cell: (shift) => (
        <span
          className={cn("inline-flex items-center gap-1.5 whitespace-nowrap", TYPOGRAPHY.CELL_TIME)}
        >
          <Clock className="size-3.5 text-muted-foreground shrink-0" />
          {minutesToTime(shift.startTime)} – {minutesToTime(shift.endTime)}
        </span>
      ),
    },
    {
      id: "breakHours",
      header: i18n.t("attendance:holidaysShifts.shifts.columns.breakHours", lngOptions),
      width: getTableColWidthPx("TYPE"),
      minWidth: `${TABLE_COL_WIDTH.TYPE}px`,
      cell: (shift) => (
        <span className={cn("whitespace-nowrap", TYPOGRAPHY.CELL_TIME)}>
          {shift.breakStartTime != null && shift.breakEndTime != null
            ? `${minutesToTime(shift.breakStartTime)} – ${minutesToTime(shift.breakEndTime)}`
            : "—"}
        </span>
      ),
    },
    {
      id: "workDayValue",
      header: i18n.t("attendance:holidaysShifts.shifts.columns.workDayValue", lngOptions),
      width: getTableColWidthPx("CODE"),
      minWidth: `${TABLE_COL_WIDTH.CODE}px`,
      align: "center",
      cell: (shift) => {
        const parsed = Number(shift.workDayValue ?? 1)
        const formatted = Number.isFinite(parsed) ? Number(parsed.toFixed(2)).toString() : "1"
        return (
          <span className={cn("whitespace-nowrap font-medium", TYPOGRAPHY.CELL_SECONDARY)}>
            {i18n.t("attendance:holidaysShifts.shifts.columns.workDayUnit", {
              ...lngOptions,
              value: formatted,
            })}
          </span>
        )
      },
    },
    {
      id: "gps",
      header: i18n.t("attendance:holidaysShifts.shifts.columns.gps", lngOptions),
      width: getTableColWidthPx("CODE"),
      minWidth: `${TABLE_COL_WIDTH.CODE}px`,
      cell: (shift) =>
        shift.requireGps === false ? (
          <span className={cn("text-muted-foreground", TYPOGRAPHY.CELL_SECONDARY)}>Không GPS</span>
        ) : shift.gpsLat != null && shift.gpsLng != null && shift.gpsRadiusMeters != null ? (
          <span
            className={cn(
              "inline-flex items-center gap-1 text-primary whitespace-nowrap font-medium",
              TYPOGRAPHY.CELL_SECONDARY,
            )}
          >
            <MapPin className="size-3 text-primary shrink-0" />
            {shift.gpsRadiusMeters}m
          </span>
        ) : (
          <span className={cn("text-destructive", TYPOGRAPHY.CELL_SECONDARY)}>Thiếu GPS</span>
        ),
    },
    {
      id: "status",
      header: i18n.t("attendance:holidaysShifts.shifts.columns.status", lngOptions),
      width: getTableColWidthPx("STATUS"),
      minWidth: `${TABLE_COL_WIDTH.STATUS}px`,
      align: "center",
      cell: (shift) => (
        <StatusPill
          label={
            shift.isActive
              ? i18n.t("attendance:holidaysShifts.shifts.columns.statusActive", lngOptions)
              : i18n.t("attendance:holidaysShifts.shifts.columns.statusInactive", lngOptions)
          }
          variant={shift.isActive ? "success" : "neutral"}
        />
      ),
    },
    {
      id: "actions",
      header: "",
      width: getTableColWidthPx("ACTIONS"),
      minWidth: `${TABLE_COL_WIDTH.ACTIONS}px`,
      align: "right",
      sticky: true,
      cell: (shift) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="size-8 rounded-full hover:bg-muted/60 transition-colors cursor-pointer"
              aria-label={i18n.t("actions.actions", lngOptions)}
            >
              <MoreHorizontal className="size-4 text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-36 rounded-xl shadow-md border-border">
            <DropdownMenuItem
              onClick={() => {
                onEdit(shift)
              }}
              className="cursor-pointer text-xs font-medium"
            >
              {i18n.t("actions.edit", lngOptions)}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => {
                onDelete(shift.id)
              }}
              className="cursor-pointer text-xs font-medium text-destructive focus:text-destructive focus:bg-destructive/10"
            >
              {i18n.t("attendance:holidaysShifts.shifts.columns.deleteShift", lngOptions)}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ]
}
