import {
  formatDateToIso,
  formatDisplayDate,
  parseDate,
} from "@/components/common/date-picker.utils"
import { useLocale } from "@/hooks/use-locale"

import { type MouseEvent, useCallback, useEffect, useMemo, useState } from "react"

/** Options accepted by `useDatePicker`. */
export interface IUseDatePickerOptions {
  /** Controlled ISO date string (`YYYY-MM-DD`) or `null` when empty. */
  value?: string | null
  /** Callback invoked with the selected ISO date string or `null` on clear. */
  onChange?: (date: string | null) => void
  /** Custom placeholder displayed when `value` is empty. */
  placeholder?: string
}

/**
 * Manages popover visibility, visible calendar month/year navigation, and ISO date
 * formatting for `DatePicker`.
 *
 * @param options - Controlled date value, change callback, and optional placeholder.
 * @returns Calendar navigation state, formatted trigger label, and date selection handlers.
 */
export function useDatePicker({ value, onChange, placeholder }: IUseDatePickerOptions) {
  const { t } = useLocale()
  const resolvedPlaceholder = placeholder ?? t("datePicker.selectDate")
  const [open, setOpen] = useState(false)

  const selectedDate = useMemo(() => parseDate(value), [value])

  const [currentYear, setCurrentYear] = useState<number>(() =>
    selectedDate ? selectedDate.getFullYear() : new Date().getFullYear(),
  )
  const [currentMonth, setCurrentMonth] = useState<number>(() =>
    selectedDate ? selectedDate.getMonth() : new Date().getMonth(),
  )

  // Keep the visible calendar page aligned when the controlled value changes externally.
  useEffect(() => {
    if (selectedDate) {
      setCurrentYear(selectedDate.getFullYear())
      setCurrentMonth(selectedDate.getMonth())
    }
  }, [selectedDate])

  const prevMonth = useCallback(() => {
    if (currentMonth === 0) {
      setCurrentMonth(11)
      setCurrentYear((year) => year - 1)
    } else {
      setCurrentMonth((month) => month - 1)
    }
  }, [currentMonth])

  const nextMonth = useCallback(() => {
    if (currentMonth === 11) {
      setCurrentMonth(0)
      setCurrentYear((year) => year + 1)
    } else {
      setCurrentMonth((month) => month + 1)
    }
  }, [currentMonth])

  const prevYear = useCallback(() => {
    setCurrentYear((year) => year - 1)
  }, [])

  const nextYear = useCallback(() => {
    setCurrentYear((year) => year + 1)
  }, [])

  const handleSelectDay = useCallback(
    (day: number) => {
      const selected = new Date(currentYear, currentMonth, day)
      onChange?.(formatDateToIso(selected))
      setOpen(false)
    },
    [currentMonth, currentYear, onChange],
  )

  const handleClear = useCallback(
    (e: MouseEvent) => {
      e.stopPropagation()
      onChange?.(null)
    },
    [onChange],
  )

  const handleGoToday = useCallback(() => {
    const now = new Date()
    setCurrentYear(now.getFullYear())
    setCurrentMonth(now.getMonth())
    onChange?.(formatDateToIso(now))
    setOpen(false)
  }, [onChange])

  const handleReset = useCallback(() => {
    onChange?.(null)
    setOpen(false)
  }, [onChange])

  const displayLabel = value ? formatDisplayDate(value) : resolvedPlaceholder

  return {
    open,
    setOpen,
    selectedDate,
    currentYear,
    currentMonth,
    displayLabel,
    prevMonth,
    nextMonth,
    prevYear,
    nextYear,
    handleSelectDay,
    handleClear,
    handleGoToday,
    handleReset,
  }
}
