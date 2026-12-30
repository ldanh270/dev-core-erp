import { getAttendanceMatrixColumns } from "@/components/features/attendance/attendance-matrix-columns"
import {
  ATTENDANCE_MATRIX_VIEW,
  type IAttendanceMatrixView,
} from "@/config/entities/attendance.config"
import { useAttendanceMatrix } from "@/hooks/attendance/use-attendance"
import { useLocale } from "@/hooks/use-locale"
import { useTableUrlState } from "@/hooks/use-table-url-state"
import { getMatrixDates } from "@/utils/attendance/attendance-matrix.util"

import { useCallback, useMemo } from "react"

import { addMonths, addWeeks, format, parseISO } from "date-fns"

/**
 * Encapsulates URL-synced view/anchor navigation, employee keyword search, matrix data
 * fetching, and dynamic date column construction for `AttendanceMatrix`.
 *
 * @returns View controls, formatted period label, columns, employee rows, and loading flags.
 */
export function useAttendanceMatrixView() {
  const { t } = useLocale()
  const { search, setSearch, getParam, setParam } = useTableUrlState()
  const rawView = getParam("view", ATTENDANCE_MATRIX_VIEW.WEEK)
  const view: IAttendanceMatrixView =
    rawView === ATTENDANCE_MATRIX_VIEW.MONTH
      ? ATTENDANCE_MATRIX_VIEW.MONTH
      : ATTENDANCE_MATRIX_VIEW.WEEK
  const defaultAnchor = useMemo(() => format(new Date(), "yyyy-MM-dd"), [])
  const anchor = getParam("anchor", defaultAnchor)

  const setView = useCallback(
    (nextView: IAttendanceMatrixView) => {
      setParam("view", nextView, ATTENDANCE_MATRIX_VIEW.WEEK)
    },
    [setParam],
  )

  const setAnchor = useCallback(
    (nextAnchor: string) => {
      setParam("anchor", nextAnchor, defaultAnchor)
    },
    [defaultAnchor, setParam],
  )

  const handleClearSearch = useCallback(() => {
    setSearch("")
  }, [setSearch])

  const query = useMemo(
    () => ({ view, anchor, search: search.trim() || undefined }),
    [view, anchor, search],
  )
  const { data, isLoading, isFetching } = useAttendanceMatrix(query)
  const dates = useMemo(() => (data ? getMatrixDates(data.rangeStart, data.rangeEnd) : []), [data])

  const periodLabel = data
    ? view === ATTENDANCE_MATRIX_VIEW.MONTH
      ? t("attendance:recordsSummary.matrix.monthPeriod", {
          period: format(parseISO(data.rangeStart), "MM/yyyy"),
        })
      : `${format(parseISO(data.rangeStart), "dd/MM/yyyy")} – ${format(parseISO(data.rangeEnd), "dd/MM/yyyy")}`
    : t("attendance:recordsSummary.matrix.loading")

  const movePeriod = useCallback(
    (direction: number) => {
      const base = parseISO(anchor)
      const next =
        view === ATTENDANCE_MATRIX_VIEW.MONTH
          ? addMonths(base, direction)
          : addWeeks(base, direction)
      setAnchor(format(next, "yyyy-MM-dd"))
    },
    [anchor, setAnchor, view],
  )

  const handlePeriodChange = useCallback(
    (value: string | null) => {
      if (!value) return
      setAnchor(value)
    },
    [setAnchor],
  )

  const columns = useMemo(() => getAttendanceMatrixColumns({ dates, view, t }), [dates, view, t])

  return {
    search,
    setSearch,
    handleClearSearch,
    view,
    setView,
    anchor,
    periodLabel,
    movePeriod,
    handlePeriodChange,
    columns,
    employees: data?.employees ?? [],
    isLoading,
    isFetching,
  }
}
