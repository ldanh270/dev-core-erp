import {
  CAPACITY_COPILOT_RULES,
  CAPACITY_WEEK_MODE,
  type CapacityWeekMode,
} from "@/config/rules/capacity-copilot.config"
import { useLocale } from "@/hooks/use-locale"
import { usePermission } from "@/hooks/use-permission"
import { capacityCopilotApi } from "@/lib/api/capacity-copilot.api"
import type { IProjectMember } from "@/types/project.types"
import { formatDateParam } from "@/utils/attendance/format-date-param"
import { extractErrorMessage } from "@/utils/error-helper"

import { useCallback, useMemo, useState } from "react"

import { useQuery } from "@tanstack/react-query"

const getWeekStartDateKey = (value: Date): string => {
  const date = new Date(value)
  const day = date.getDay()
  const diff = day === 0 ? -CAPACITY_COPILOT_RULES.DAYS_PER_WEEK + 1 : 1 - day
  date.setDate(date.getDate() + diff)
  date.setHours(0, 0, 0, 0)
  return formatDateParam(date)
}

const getCurrentWeekStart = (): string => getWeekStartDateKey(new Date())

const getNextWeekStart = (): string => {
  const currentWeekStart = new Date(`${getCurrentWeekStart()}T00:00:00`)
  currentWeekStart.setDate(currentWeekStart.getDate() + CAPACITY_COPILOT_RULES.DAYS_PER_WEEK)
  return formatDateParam(currentWeekStart)
}

const formatDisplayDate = (value: Date): string =>
  formatDateParam(value).split("-").reverse().join("/")

const getForecastWeekLabel = (weekStart: string): string => {
  const start = new Date(`${weekStart}T00:00:00`)
  const end = new Date(start)
  end.setDate(start.getDate() + CAPACITY_COPILOT_RULES.DAYS_PER_WEEK - 1)
  return `${formatDisplayDate(start)} – ${formatDisplayDate(end)}`
}

const getWeekMode = (weekStart: string): CapacityWeekMode => {
  const currentWeekStart = getCurrentWeekStart()
  if (weekStart < currentWeekStart) return CAPACITY_WEEK_MODE.HISTORY
  if (weekStart === currentWeekStart) return CAPACITY_WEEK_MODE.CURRENT
  return CAPACITY_WEEK_MODE.FORECAST
}

/** Options for the project capacity copilot forecast hook. */
export interface IUseProjectCapacityCopilotOptions {
  projectId: string
  members: IProjectMember[]
  dealTargetPercent: number | null
}

/**
 * Manages week selection, role extraction, mode labels, and forecast querying for `ProjectCapacityCopilotCard`.
 *
 * @param options - Project ID, assigned members, and optional deal target percentage.
 * @returns Permission flag, week state, derived labels, forecast data, and loading/error states.
 */
export function useProjectCapacityCopilot({
  projectId,
  members,
  dealTargetPercent,
}: IUseProjectCapacityCopilotOptions) {
  const { t } = useLocale()
  const { hasPermission } = usePermission()
  const canForecastCapacity = hasPermission("project.update")
  const hasDealTargetPercent = dealTargetPercent != null

  const roleOptions = useMemo(() => {
    const roleByCode = new Map<string, string>()
    for (const member of members) {
      const code = member.role?.code || CAPACITY_COPILOT_RULES.UNKNOWN_ROLE_CODE
      const name = member.role?.name || t("project:coreDashboard.capacityCopilot.unknownRoleName")
      roleByCode.set(code, name)
    }
    return Array.from(roleByCode.entries()).map(([roleCode, roleName]) => ({ roleCode, roleName }))
  }, [members, t])

  const [weekStart, setWeekStart] = useState(getNextWeekStart)
  const forecastWeekLabel = useMemo(() => getForecastWeekLabel(weekStart), [weekStart])
  const weekMode = useMemo(() => getWeekMode(weekStart), [weekStart])

  const weekModeTitle =
    weekMode === CAPACITY_WEEK_MODE.HISTORY
      ? t("project:hooks.capacityCopilot.backtestTitle")
      : weekMode === CAPACITY_WEEK_MODE.CURRENT
        ? t("project:hooks.capacityCopilot.currentTitle")
        : t("project:hooks.capacityCopilot.forecastTitle")

  const weekModeDescription =
    weekMode === CAPACITY_WEEK_MODE.HISTORY
      ? t("project:hooks.capacityCopilot.backtestDescription")
      : weekMode === CAPACITY_WEEK_MODE.CURRENT
        ? t("project:hooks.capacityCopilot.currentDescription")
        : t("project:hooks.capacityCopilot.forecastDescription")

  const forecastQuery = useQuery({
    queryKey: ["capacity-copilot", "project", projectId, weekStart],
    queryFn: () =>
      capacityCopilotApi.forecastProject(projectId, {
        weekStart,
        lookbackWeeks: CAPACITY_COPILOT_RULES.DEFAULT_LOOKBACK_WEEKS,
      }),
    enabled: canForecastCapacity && roleOptions.length > 0 && hasDealTargetPercent,
  })

  const handleWeekChange = useCallback((value: string | null) => {
    if (value) {
      setWeekStart(getWeekStartDateKey(new Date(`${value}T00:00:00`)))
    }
  }, [])

  return {
    canForecastCapacity,
    hasDealTargetPercent,
    weekStart,
    forecastWeekLabel,
    weekModeTitle,
    weekModeDescription,
    forecast: forecastQuery.data ?? null,
    isLoading: forecastQuery.isLoading,
    isFetching: forecastQuery.isFetching,
    errorMessage: forecastQuery.error ? extractErrorMessage(forecastQuery.error) : null,
    handleWeekChange,
  }
}
