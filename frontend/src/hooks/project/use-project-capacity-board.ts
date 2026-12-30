import { CAPACITY_COPILOT_RULES } from "@/config/rules/capacity-copilot.config"
import { usePermission } from "@/hooks/use-permission"
import { capacityCopilotApi } from "@/lib/api/capacity-copilot.api"
import type { ICapacityBoardProjectSnapshot } from "@/types/capacity-copilot.types"
import { formatDate } from "@/utils/formatters"

import { useCallback, useMemo, useState } from "react"

import { useQuery } from "@tanstack/react-query"

const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000
export const CAPACITY_PERCENT_WARNING_THRESHOLD = 0

const padDatePart = (value: number) => value.toString().padStart(2, "0")

const formatDateParam = (date: Date) =>
  `${date.getFullYear()}-${padDatePart(date.getMonth() + 1)}-${padDatePart(date.getDate())}`

const parseLocalDateParam = (dateParam: string) => {
  const [year = "0", month = "1", day = "1"] = dateParam.split("-")
  return new Date(Number(year), Number(month) - 1, Number(day))
}

const getCurrentWeekStart = () => {
  const date = new Date()
  const day = date.getDay()
  const distanceFromMonday = day === 0 ? 6 : day - 1
  date.setDate(date.getDate() - distanceFromMonday)
  date.setHours(0, 0, 0, 0)
  return date
}

const getWeekRangeLabel = (weekStart: string) => {
  const start = parseLocalDateParam(weekStart)
  const end = new Date(start)
  end.setDate(start.getDate() + CAPACITY_COPILOT_RULES.DAYS_PER_WEEK - 1)
  return `${formatDate(start)} - ${formatDate(end)}`
}

const sortByGapDescending = (
  left: ICapacityBoardProjectSnapshot,
  right: ICapacityBoardProjectSnapshot,
) =>
  (right.forecast?.percentGap ?? Number.NEGATIVE_INFINITY) -
  (left.forecast?.percentGap ?? Number.NEGATIVE_INFINITY)

/**
 * Manages weekly navigation, forecast querying, and shortage/surplus bucketing
 * for `ProjectCapacityBoard`.
 *
 * @returns Permission flag, formatted week range, categorized project snapshots, and navigation handlers.
 */
export function useProjectCapacityBoard() {
  const { hasPermission } = usePermission()
  const [weekStart, setWeekStart] = useState(() => formatDateParam(getCurrentWeekStart()))
  const canForecast = hasPermission("project.update")

  const forecastQuery = useQuery({
    queryKey: ["capacity-copilot", "weekly-board", weekStart],
    queryFn: () =>
      capacityCopilotApi.forecastWeeklyBoard({
        weekStart,
        lookbackWeeks: CAPACITY_COPILOT_RULES.DEFAULT_LOOKBACK_WEEKS,
      }),
    enabled: canForecast,
  })

  const forecastItems = useMemo(
    () => forecastQuery.data?.projects ?? [],
    [forecastQuery.data?.projects],
  )

  const shortageItems = useMemo(
    () =>
      forecastItems
        .filter(
          (item) => item.forecast && item.forecast.percentGap > CAPACITY_PERCENT_WARNING_THRESHOLD,
        )
        .sort(sortByGapDescending),
    [forecastItems],
  )

  const surplusItems = useMemo(
    () =>
      forecastItems
        .filter(
          (item) => item.forecast && item.forecast.percentGap <= CAPACITY_PERCENT_WARNING_THRESHOLD,
        )
        .sort(sortByGapDescending),
    [forecastItems],
  )

  const failedItems = useMemo(() => forecastItems.filter((item) => !item.forecast), [forecastItems])

  const weekRangeLabel = useMemo(() => getWeekRangeLabel(weekStart), [weekStart])

  const handlePreviousWeek = useCallback(() => {
    const selectedDate = parseLocalDateParam(weekStart)
    const prev = new Date(
      selectedDate.getTime() - CAPACITY_COPILOT_RULES.DAYS_PER_WEEK * MILLISECONDS_PER_DAY,
    )
    setWeekStart(formatDateParam(prev))
  }, [weekStart])

  const handleNextWeek = useCallback(() => {
    const selectedDate = parseLocalDateParam(weekStart)
    const next = new Date(
      selectedDate.getTime() + CAPACITY_COPILOT_RULES.DAYS_PER_WEEK * MILLISECONDS_PER_DAY,
    )
    setWeekStart(formatDateParam(next))
  }, [weekStart])

  const handleRefetch = useCallback(() => {
    void forecastQuery.refetch()
  }, [forecastQuery])

  return {
    canForecast,
    weekRangeLabel,
    generatedAt: forecastQuery.data?.generatedAt ?? null,
    isLoading: forecastQuery.isLoading,
    isFetching: forecastQuery.isFetching,
    forecastItems,
    shortageItems,
    surplusItems,
    failedItems,
    handlePreviousWeek,
    handleNextWeek,
    handleRefetch,
  }
}
