import { Button } from "@/components/ui/button"
import { useLocale } from "@/hooks/use-locale"
import { cn } from "@/lib/utils"
import type { IPartTimeAvailabilityDay } from "@/types/part-time-availability.types"
import { validatePartTimeAssignmentSlot } from "@/utils/attendance/part-time-availability.util"

import { Minus } from "lucide-react"

interface IPartTimeAssignmentSlotItemProps {
  slot: { startTime: string | null; endTime: string | null }
  index: number
  disabled?: boolean
  availabilityDay?: IPartTimeAvailabilityDay
  onUpdateSlot: (
    index: number,
    patch: Partial<{ startTime: string | null; endTime: string | null }>,
  ) => void
  onNotifyValidation: (slot: { startTime: string | null; endTime: string | null }) => void
  onRemoveSlot: (index: number) => void
  onSwitchToOff: () => void
}

/**
 * Presentational row for selecting or removing one assigned working shift slot on a given weekday.
 */
export function PartTimeAssignmentSlotItem({
  slot,
  index,
  disabled,
  availabilityDay,
  onUpdateSlot,
  onNotifyValidation,
  onRemoveSlot,
  onSwitchToOff,
}: IPartTimeAssignmentSlotItemProps) {
  const { t } = useLocale()
  const error = validatePartTimeAssignmentSlot(slot.startTime, slot.endTime, availabilityDay)

  return (
    <div
      className={cn(
        "relative rounded-lg border p-2.5 space-y-2 bg-muted/5 transition-all",
        error
          ? "border-destructive/30 bg-destructive/5"
          : "border-border/70 hover:border-primary/40",
      )}
    >
      <div className="flex items-center justify-between">
        <span className="text-[9px] font-semibold text-muted-foreground/80 uppercase tracking-wider">
          {t("attendance:partTime.slot.label", { index: index + 1 })}
        </span>
        {index === 0 ? (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-5  rounded-full hover:text-destructive hover:bg-destructive/10 transition-colors"
            disabled={disabled}
            onClick={onSwitchToOff}
            aria-label={t("attendance:partTime.slot.offDayAriaLabel")}
          >
            <Minus className="size-3 " />
          </Button>
        ) : (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-5  rounded-full hover:text-destructive hover:bg-destructive/10 transition-colors"
            disabled={disabled}
            onClick={() => {
              onRemoveSlot(index)
            }}
            aria-label={t("attendance:partTime.slot.removeAriaLabel")}
          >
            <Minus className="size-3 " />
          </Button>
        )}
      </div>

      <div className="space-y-1.5">
        <label className="flex items-center gap-1.5">
          <span className="min-w-7 shrink-0 text-[10px] font-medium text-muted-foreground">
            {t("attendance:partTime.slot.from")}
          </span>
          <input
            type="time"
            value={slot.startTime ?? ""}
            disabled={disabled}
            className="availability-time-input flex h-8 w-full rounded-full border border-input/60 bg-background px-3 py-1 text-xs font-mono focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary/40 disabled:cursor-not-allowed disabled:opacity-50 scheme-light dark:scheme-dark"
            onChange={(event) => {
              onUpdateSlot(index, { startTime: event.target.value || null })
            }}
            onBlur={() => {
              onNotifyValidation(slot)
            }}
          />
        </label>
        <label className="flex items-center gap-1.5">
          <span className="min-w-7 shrink-0 text-[10px] font-medium text-muted-foreground">
            {t("attendance:partTime.slot.to")}
          </span>
          <input
            type="time"
            value={slot.endTime ?? ""}
            disabled={disabled}
            className="availability-time-input flex h-8 w-full rounded-full border border-input/60 bg-background px-3 py-1 text-xs font-mono focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary/40 disabled:cursor-not-allowed disabled:opacity-50 scheme-light dark:scheme-dark"
            onChange={(event) => {
              onUpdateSlot(index, { endTime: event.target.value || null })
            }}
            onBlur={() => {
              onNotifyValidation(slot)
            }}
          />
        </label>
      </div>

      {error ? (
        <p className="text-[9px] font-medium text-destructive leading-tight">{error}</p>
      ) : (
        <p className="text-[9px] text-muted-foreground/60 leading-tight">
          {t("attendance:partTime.slot.adjustWithinFreeRange")}
        </p>
      )}
    </div>
  )
}
