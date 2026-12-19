/**
 * Frontend view contracts for the Capacity Copilot API.
 * Field names intentionally mirror backend results so the UI does not reinterpret forecast math.
 */
import type {
  CapacityConfidenceLevel,
  CapacityRiskLevel,
} from "@/config/rules/capacity-copilot.config"

export interface IForecastProjectCapacityDto {
  weekStart: string
  lookbackWeeks?: number
}

export interface ICapacityMemberForecast {
  employeeId: string
  fullName: string
  roleCode: string
  roleName: string
  availableHours: number
  velocity: number
  skillMatchFactor: number
  effectiveHours: number
}

export interface ICapacityRoleForecast {
  roleCode: string
  roleName: string
  effectiveHours: number
}

export interface ICapacityForecastResult {
  targetPercent: number
  predictedPercent: number
  percentGap: number
  confidenceLevel: CapacityConfidenceLevel
  confidenceReasons: string[]
  productivityRate: number
  requiredEffectiveHours: number
  totalEffectiveHours: number
  neededEffectiveHours: number
  riskLevel: CapacityRiskLevel
  members: ICapacityMemberForecast[]
  roles: ICapacityRoleForecast[]
  history: Array<{
    weekStart: string
    spentHours: number
    completedPercent: number
  }>
  recommendations: string[]
}

export interface ICapacityBoardProjectSnapshot {
  projectId: string
  projectName: string
  forecast: ICapacityForecastResult | null
  generatedAt: string
  errorMessage: string | null
}

export interface ICapacityBoardForecastResult {
  weekStart: string
  generatedAt: string
  projects: ICapacityBoardProjectSnapshot[]
}
