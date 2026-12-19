import { i18n } from "@/i18n"

/**
 * Frontend-only display/input constants for Capacity Copilot.
 * Backend validation remains the source of truth for accepted values.
 */
export const CAPACITY_COPILOT_RULES = {
  DEFAULT_LOOKBACK_WEEKS: 3,
  DAYS_PER_WEEK: 7,
  MIN_HISTORY_WEEKS_FOR_MEDIUM_CONFIDENCE: 2,
  MIN_HISTORY_WEEKS_FOR_HIGH_CONFIDENCE: 3,
  UNKNOWN_ROLE_CODE: "unknown",
  get UNKNOWN_ROLE_NAME(): string {
    return i18n.t("project:coreDashboard.capacityCopilot.unknownRoleName")
  },
  DEAL_TARGET_PERCENT_MIN: 1,
  DEAL_TARGET_PERCENT_MAX: 100,
  get DEAL_TARGET_PERCENT_PLACEHOLDER(): string {
    return i18n.t("project:coreDashboard.capacityCopilot.dealTargetPlaceholder")
  },
} as const

/** Mirrors the confidence values returned by the backend forecast contract. */
export const CAPACITY_CONFIDENCE_LEVEL = {
  LOW: "LOW",
  MEDIUM: "MEDIUM",
  HIGH: "HIGH",
} as const

export type CapacityConfidenceLevel =
  (typeof CAPACITY_CONFIDENCE_LEVEL)[keyof typeof CAPACITY_CONFIDENCE_LEVEL]

/** Risk values returned by the backend forecast contract. */
export const CAPACITY_RISK_LEVEL = {
  LOW: "LOW",
  MEDIUM: "MEDIUM",
  HIGH: "HIGH",
} as const

export type CapacityRiskLevel = (typeof CAPACITY_RISK_LEVEL)[keyof typeof CAPACITY_RISK_LEVEL]

/** UI modes distinguish historical backtesting from current/future forecasting. */
export const CAPACITY_WEEK_MODE = {
  HISTORY: "HISTORY",
  CURRENT: "CURRENT",
  FORECAST: "FORECAST",
} as const

export type CapacityWeekMode = (typeof CAPACITY_WEEK_MODE)[keyof typeof CAPACITY_WEEK_MODE]
