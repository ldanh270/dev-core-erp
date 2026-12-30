import { formatDisplayDate } from "@/components/common/date-picker.utils"
import { useLocale } from "@/hooks/use-locale"

import { type MouseEvent, useCallback, useEffect, useMemo, useState } from "react"

/** Options accepted by `useDateRangePicker`. */
export interface IUseDateRangePickerOptions {
  /** Committed range start date in ISO `YYYY-MM-DD` format. */
  startDate?: string | null
  /** Committed range end date in ISO `YYYY-MM-DD` format. */
  endDate?: string | null
  /** Callback invoked when the user applies or clears the selected date interval. */
  onChange?: (range: { startDate: string | null; endDate: string | null }) => void
  /** Custom placeholder displayed when both range boundaries are empty. */
  placeholder?: string
}

/**
 * Manages draft start/end range state, localized display formatting, and apply/reset
 * transitions for `DateRangePicker`.
 *
 * @param options - Committed range boundaries, change callback, and optional placeholder.
 * @returns Popover state, draft boundaries, formatted trigger label, and action handlers.
 */
export function useDateRangePicker({
  startDate,
  endDate,
  onChange,
  placeholder,
}: IUseDateRangePickerOptions) {
  const { t } = useLocale()
  const resolvedPlaceholder = placeholder ?? t("datePicker.selectRange")
  const [open, setOpen] = useState(false)
  const [tempStart, setTempStart] = useState<string | null>(startDate || null)
  const [tempEnd, setTempEnd] = useState<string | null>(endDate || null)

  useEffect(() => {
    setTempStart(startDate || null)
    setTempEnd(endDate || null)
  }, [startDate, endDate])

  const displayText = useMemo(() => {
    if (startDate && endDate) {
      return `${formatDisplayDate(startDate)} - ${formatDisplayDate(endDate)}`
    }
    if (startDate) {
      return t("datePicker.fromDate", { date: formatDisplayDate(startDate) })
    }
    if (endDate) {
      return t("datePicker.toDate", { date: formatDisplayDate(endDate) })
    }
    return resolvedPlaceholder
  }, [startDate, endDate, resolvedPlaceholder, t])

  const handleApply = useCallback(() => {
    onChange?.({ startDate: tempStart, endDate: tempEnd })
    setOpen(false)
  }, [onChange, tempEnd, tempStart])

  const handleClear = useCallback(
    (e?: MouseEvent) => {
      e?.stopPropagation()
      setTempStart(null)
      setTempEnd(null)
      onChange?.({ startDate: null, endDate: null })
    },
    [onChange],
  )

  const handleCancel = useCallback(() => {
    setOpen(false)
  }, [])

  return {
    open,
    setOpen,
    tempStart,
    setTempStart,
    tempEnd,
    setTempEnd,
    displayText,
    handleApply,
    handleClear,
    handleCancel,
  }
}
